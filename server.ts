import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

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

// RESTful API Endpoint for our AI Academic Assistant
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
        // "explain" / default normal mode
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

    // Set JSON schema if returning structured flashcard or quiz lists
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
      model: "gemini-3.5-flash",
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

// Configure Vite middleware in development or express static files in production
async function setupServer() {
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

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`EduHub server running on http://localhost:${PORT}`);
  });
}

setupServer().catch((err) => {
  console.error("Failed to bootstrap server suite:", err);
});
