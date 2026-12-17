import express from "express";
import path from "path";
import dotenv from "dotenv";
import fs from "fs";
import http from "http";
import { GoogleGenAI, LiveServerMessage, Modality, Type } from "@google/genai";
import { WebSocketServer, WebSocket } from "ws";
import { createServer as createViteServer } from "vite";
import ecosystemRoutes from "./src/routes/ecosystemRoutes.ts";

dotenv.config();

const app = express();
const PORT = 3000;

// Set up JSON payload limit to handle large state snapshots
app.use(express.json({ limit: "50mb" }));
app.use("/api/ecosystem", ecosystemRoutes);

const DB_FILE = path.join(process.cwd(), "db.json");

// Stable database load API endpoint
app.get("/api/db/load", (req, res) => {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, "utf-8");
      return res.json(JSON.parse(data));
    }
    return res.json({ empty: true });
  } catch (error: any) {
    console.error("Error loading database:", error);
    res.status(500).json({ error: "Failed to load database state" });
  }
});

// Stable database save API endpoint
app.post("/api/db/save", (req, res) => {
  try {
    const data = req.body;
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
    res.json({ success: true });
  } catch (error: any) {
    console.error("Error saving database:", error);
    res.status(500).json({ error: "Failed to save database state" });
  }
});

// Initialize GenAI safely mapping our secret environment key
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// RESTful API Endpoint for our AI Academic Assistant (gemini-3.8-flash)
app.post("/api/ai/study", async (req, res) => {
  const { action, payload } = req.body;

  if (!ai) {
    return res.status(400).json({
      error: "Gemini API option of EduHub is not active. Please attach your GEMINI_API_KEY first.",
    });
  }

  try {
    let prompt = "";
    let systemInstruction = "You are an exceptional, friendly Ivy-League academic tutor and cognitive study assistant.";

    if (action === "socratic_chat") {
      const { messages, mode, topic } = payload;

      let modeSpecificGuide = "";
      if (mode === "socratic" || mode === "hint") {
        modeSpecificGuide = `You are playing the role of a supportive Socratic learning tutor.
- Teach by asking questions, prompting the student to think step-by-step.
- Do NOT jump directly to the final answer on the first response. Give small hints, small clues, or ask what the next logical step is.
- Force student participation before completing full solutions.`;
      } else if (mode === "review") {
        modeSpecificGuide = `You are playing the role of an academic checker and review coach.
- The student will provide answers, essays, or solved formulas.
- Code or trace mistakes closely, explaining the error constructively.
- Show correct alternative calculations, grammar corrections, or logical adjustments beautifully.`;
      } else {
        modeSpecificGuide = `You are a highly capable, exceptionally friendly AI Academic Assistant.
- Answer user questions directly, clearly, and comprehensively.
- Provide step-by-step formulas, definitions, derivations, calculations, and code snippets whenever needed.
- Use simple analogies and deep insights to ensure the student gains absolute mastery of the concept.`;
      }

      systemInstruction = `You are "ARK Study AI", a premium, friendly, and expert AI academic learning assistant inside the ARK education app.

COHESIVE ATTRIBUTES:
- Supportive, clear, high-retention teaching format.
- Answer in structured, beautiful Markdown (under 130 words).
- Use lists, bold terms, and neat paragraphs to enhance readability.
- Write like a top-tier, empathetic university and high-school tutor.

CURRENT OPERATION INSTRUCTION:
${modeSpecificGuide}

Your response must be concise, crisp, highly readable, and interactive, ending on a natural inviting question to continue the discussion.`;

      let historyText = "";
      messages.forEach((m: any) => {
        const speaker = m.sender === "student" ? "Student" : "ARK Study AI";
        historyText += `${speaker}: ${m.text}\n\n`;
      });

      prompt = `Follow the system instructions to act as the study assistant.
Selected Mode: ${mode === "socratic" || mode === "hint" ? "SOCRATIC GUIDE MODE" : mode === "review" ? "CONSTRUCTIVE REVIEW MODE" : "DIRECT ANSWER MODE"}
Current Subject/Topic: ${topic || "General Studies"}

Conversation History:
${historyText}
ARK Study AI:`;

    } else if (action === "summarize_notes") {
      prompt = `Please provide a high-quality academic summary of the following notes. Use neat markdown headers, concise bullet points, clarify challenging terms, and list 3 core concepts students must memorize:
      Note Title: ${payload.title}
      Note Content:
      ${payload.content}`;
    } else if (action === "generate_flashcards") {
      prompt = `Generate 5 subject-based flashcards as a JSON array. Each element must contain "question" and "answer" properties. Ensure the concepts are focused on high academic retention:
      Subject/Topic: ${payload.topic}
      Context/Notes:
      ${payload.context || "No additional context supplied."}`;
    } else if (action === "generate_quizzes") {
      prompt = `Generate 4 multiple-choice quiz questions as a JSON array. Each element must feature:
      - "question" (string)
      - "choices" (array of 4 strings)
      - "correctAnswer" (string, must exactly match one of the choices)
      - "explanation" (string explaining why it is correct)
      
      Topic/Notes:
      ${payload.content}`;
    } else if (action === "explain_concepts") {
      prompt = `Explain the following academic concept with premium clarity. Use analogies, step-by-step derivation if mathematical, and contextualize why this concept matters globally:
      Concept to Explain: ${payload.concept}
      Subject area: ${payload.subjectName || "Science/General"}`;
    } else if (action === "create_study_plans") {
      prompt = `Draft a hyper-effective, step-by-step personalized academic study plan for:
      Subject: ${payload.subjectName}
      Available Timeline: ${payload.timeline || "7 days review cycle"}
      Target Goal: ${payload.goal || "Deep exam preparation"}`;
    } else {
      return res.status(400).json({ error: "Unsupported study tool action." });
    }

    const isJsonReturn = action === "generate_flashcards" || action === "generate_quizzes";
    let responseSchema: any = undefined;

    if (action === "generate_flashcards") {
      responseSchema = {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            question: { type: Type.STRING },
            answer: { type: Type.STRING },
          },
          required: ["question", "answer"],
        },
      };
    } else if (action === "generate_quizzes") {
      responseSchema = {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            question: { type: Type.STRING },
            choices: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            correctAnswer: { type: Type.STRING },
            explanation: { type: Type.STRING },
          },
          required: ["question", "choices", "correctAnswer", "explanation"],
        },
      };
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.7,
        ...(isJsonReturn ? { responseMimeType: "application/json", responseSchema } : {}),
      },
    });

    const resultText = response.text;
    res.json({ result: resultText });
  } catch (error: any) {
    console.error("Gemini server error: ", error);
    res.status(500).json({ error: error.message || "An error occurred with our GenAI agent engine." });
  }
});

// Real-Time Conversational Streaming API (gemini-3.8-flash)
app.post("/api/ai/live-stream", async (req, res) => {
  const { messages, userRole, topic } = req.body;

  if (!ai) {
    return res.status(400).json({
      error: "Gemini API option of EduHub is not active. Please attach your GEMINI_API_KEY first.",
    });
  }

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  try {
    const formattedHistory = (messages || []).map((m: any) => ({
      role: m.sender === "student" || m.sender === "user" ? "user" : "model",
      parts: [{ text: m.text || "" }],
    }));

    const responseStream = await ai.models.generateContentStream({
      model: "gemini-3.8-flash",
      contents: formattedHistory.length > 0 ? formattedHistory : [{ role: "user", parts: [{ text: "Hello! Let's study." }] }],
      config: {
        systemInstruction: `You are ARK Live Academic Companion, a lightning-fast, brilliant real-time study tutor.
Current Role of user: ${userRole || "student"}.
Current Focus: ${topic || "Interactive Learning"}.
Keep your responses conversational, crisp, friendly, and under 100 words. Format key takeaways clearly.`,
        temperature: 0.8,
      },
    });

    for await (const chunk of responseStream) {
      if (chunk.text) {
        res.write(`data: ${JSON.stringify({ text: chunk.text })}\n\n`);
      }
    }
    res.write("data: [DONE]\n\n");
    res.end();
  } catch (error: any) {
    console.error("Live streaming error:", error);
    res.write(`data: ${JSON.stringify({ error: error.message || "Streaming failed" })}\n\n`);
    res.end();
  }
});

// Text-to-Speech synthesis with gemini-3.8-flash-lite-tts
app.post("/api/ai/tts", async (req, res) => {
  const { text, voiceName = "Zephyr" } = req.body;

  if (!ai) {
    return res.status(400).json({ error: "Gemini API key is not attached." });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash-lite-tts",
      contents: [
        {
          role: "user",
          parts: [{ text: text || "Welcome to EduHub ARK." }],
        },
      ],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voiceName || "Zephyr" },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      res.json({ audio: base64Audio, sampleRate: 24000 });
    } else {
      res.status(500).json({ error: "No audio generated" });
    }
  } catch (error: any) {
    console.error("TTS generation error:", error);
    res.status(500).json({ error: error.message || "TTS error" });
  }
});

// Bootstrap HTTP & WebSocket server
async function setupServer() {
  const server = http.createServer(app);

  // Setup WebSocket Server for Gemini 3.8 Live API real-time audio interaction
  const wss = new WebSocketServer({ server, path: "/live" });

  wss.on("connection", async (clientWs: WebSocket) => {
    console.log("Gemini Live WebSocket client connected.");

    if (!ai) {
      clientWs.send(JSON.stringify({ type: "error", error: "Gemini API key not configured on server" }));
      clientWs.close();
      return;
    }

    let session: any = null;

    try {
      session = await ai.live.connect({
        model: "gemini-3.8-live",
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: "Zephyr" } },
          },
          systemInstruction: "You are ARK Live Study Mentor, a supportive, ultra-clear conversational academic coach. Speak naturally, concisely, and encouragingly in real-time.",
        },
        callbacks: {
          onmessage: (message: LiveServerMessage) => {
            const audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (audio && clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(JSON.stringify({ type: "audio", audio }));
            }
            if (message.serverContent?.interrupted && clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(JSON.stringify({ type: "interrupted", interrupted: true }));
            }
            if (message.serverContent?.turnComplete && clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(JSON.stringify({ type: "turnComplete" }));
            }
          },
          onerror: (err: any) => {
            console.error("Gemini Live session callback error:", err);
            if (clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(JSON.stringify({ type: "error", error: err?.message || "Live API error" }));
            }
          },
          onclose: () => {
            if (clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(JSON.stringify({ type: "sessionClosed" }));
            }
          },
        },
      });

      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify({ type: "ready", model: "gemini-3.8-live" }));
      }
    } catch (err: any) {
      console.error("Failed to connect to Gemini Live:", err);
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify({ type: "error", error: err?.message || "Failed to initialize Gemini Live session" }));
      }
    }

    clientWs.on("message", (raw) => {
      try {
        const payload = JSON.parse(raw.toString());
        if (payload.type === "audio" && payload.audio && session) {
          session.sendRealtimeInput({
            audio: { data: payload.audio, mimeType: "audio/pcm;rate=16000" },
          });
        } else if (payload.type === "text" && payload.text && session) {
          session.sendClientContent({
            turns: [{ role: "user", parts: [{ text: payload.text }] }],
            turnComplete: true,
          });
        }
      } catch (err: any) {
        console.error("Error processing client WS message:", err);
      }
    });

    clientWs.on("close", () => {
      console.log("Client WS disconnected.");
      if (session && typeof session.close === "function") {
        try {
          session.close();
        } catch (_) {}
      }
    });
  });

  if (process.env.NODE_ENV !== "production") {
    // DEV MODE
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // PROD MODE - Serve statically
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*all", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`EduHub server running on http://localhost:${PORT}`);
  });
}

setupServer().catch((err) => {
  console.error("Failed to bootstrap server suite:", err);
});
