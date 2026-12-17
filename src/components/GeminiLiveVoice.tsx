import React, { useState, useEffect, useRef } from "react";
import { useApp } from "../AppContext";
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Sparkles,
  Zap,
  Play,
  Square,
  Radio,
  RefreshCw,
  MessageSquare,
  Headphones,
  CheckCircle,
  AlertCircle,
  X,
  Send,
  HelpCircle,
} from "lucide-react";

interface LiveMessage {
  id: string;
  sender: "user" | "gemini";
  text: string;
  timestamp: string;
}

const VOICES = [
  { id: "Zephyr", name: "Zephyr (Balanced & Warm)", desc: "Friendly and engaging tutor voice" },
  { id: "Puck", name: "Puck (Energetic)", desc: "Upbeat and motivational voice" },
  { id: "Charon", name: "Charon (Deep & Calm)", desc: "Authoritative and grounding tone" },
  { id: "Kore", name: "Kore (Smooth & Clear)", desc: "Natural academic pacing" },
  { id: "Fenrir", name: "Fenrir (Crisp)", desc: "Fast-paced and focused" },
];

export const GeminiLiveVoice: React.FC<{ isOpen?: boolean; onClose?: () => void }> = ({
  isOpen = true,
  onClose,
}) => {
  const { currentUser } = useApp();

  const [activeModel, setActiveModel] = useState<"gemini-3.8-live" | "gemini-3.8-flash">("gemini-3.8-live");
  const [selectedVoice, setSelectedVoice] = useState("Zephyr");
  const [isConnected, setIsConnected] = useState(false);
  const [isMicActive, setIsMicActive] = useState(false);
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<"idle" | "connecting" | "connected" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [messages, setMessages] = useState<LiveMessage[]>([
    {
      id: "init",
      sender: "gemini",
      text: `Hello ${currentUser?.name || "Scholar"}! I'm your Gemini 3.8 Live academic tutor. Tap 'Start Voice Session' to have a real-time spoken conversation, or type your study question below.`,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [currentTranscription, setCurrentTranscription] = useState("");
  const [volumeLevel, setVolumeLevel] = useState(0);

  // Audio Context References
  const wsRef = useRef<WebSocket | null>(null);
  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const outputAudioCtxRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const nextPlayTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<AudioBufferSourceNode[]>([]);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, currentTranscription]);

  // Clean up audio & socket when component unmounts
  useEffect(() => {
    return () => {
      cleanupSession();
    };
  }, []);

  const cleanupSession = () => {
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    if (inputAudioCtxRef.current && inputAudioCtxRef.current.state !== "closed") {
      inputAudioCtxRef.current.close().catch(() => {});
      inputAudioCtxRef.current = null;
    }
    stopAllAudioPlayback();
    if (outputAudioCtxRef.current && outputAudioCtxRef.current.state !== "closed") {
      outputAudioCtxRef.current.close().catch(() => {});
      outputAudioCtxRef.current = null;
    }
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setIsConnected(false);
    setIsMicActive(false);
    setIsAiSpeaking(false);
    setConnectionStatus("idle");
  };

  const stopAllAudioPlayback = () => {
    activeSourcesRef.current.forEach((src) => {
      try {
        src.stop();
        src.disconnect();
      } catch (_) {}
    });
    activeSourcesRef.current = [];
    nextPlayTimeRef.current = 0;
    setIsAiSpeaking(false);
  };

  // Connect to Gemini 3.8 Live via WebSocket
  const startLiveSession = async () => {
    cleanupSession();
    setConnectionStatus("connecting");
    setErrorMessage(null);

    try {
      // 1. Setup Audio Output Context (24kHz as instructed by Live API guidelines)
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      outputAudioCtxRef.current = new AudioCtx({ sampleRate: 24000 });
      await outputAudioCtxRef.current.resume();

      // 2. Setup WebSocket connection to server
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}/live`;
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        setIsConnected(true);
        setConnectionStatus("connected");
      };

      ws.onmessage = async (event) => {
        try {
          const msg = JSON.parse(event.data);

          if (msg.type === "ready") {
            setConnectionStatus("connected");
          } else if (msg.type === "audio" && msg.audio) {
            playAudioChunk(msg.audio);
          } else if (msg.type === "transcript" && msg.text) {
            setCurrentTranscription((prev) => prev + " " + msg.text);
          } else if (msg.type === "interrupted") {
            stopAllAudioPlayback();
          } else if (msg.type === "turnComplete") {
            if (currentTranscription) {
              setMessages((prev) => [
                ...prev,
                {
                  id: "msg-" + Date.now(),
                  sender: "gemini",
                  text: currentTranscription.trim(),
                  timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                },
              ]);
              setCurrentTranscription("");
            }
          } else if (msg.type === "error") {
            setErrorMessage(msg.error || "Live API communication error");
          }
        } catch (err) {
          console.error("Error parsing Live WS message:", err);
        }
      };

      ws.onerror = (err) => {
        console.error("Live WebSocket error:", err);
        setErrorMessage("Could not establish connection to Live API server.");
        setConnectionStatus("error");
      };

      ws.onclose = () => {
        setIsConnected(false);
        setIsMicActive(false);
      };

      // 3. Request Microphone Access
      await startMicCapture(ws);
    } catch (err: any) {
      console.error("Failed to start Live session:", err);
      setErrorMessage(err.message || "Microphone permission required for Live voice.");
      setConnectionStatus("error");
    }
  };

  // Start Mic Audio Streaming (16kHz PCM as instructed in Live API docs)
  const startMicCapture = async (ws: WebSocket) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          sampleRate: 16000,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      mediaStreamRef.current = stream;

      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const inputCtx = new AudioCtx({ sampleRate: 16000 });
      inputAudioCtxRef.current = inputCtx;
      await inputCtx.resume();

      const source = inputCtx.createMediaStreamSource(stream);
      // Process chunks of 4096 samples
      const processor = inputCtx.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;

      source.connect(processor);
      processor.connect(inputCtx.destination);

      processor.onaudioprocess = (e) => {
        if (ws.readyState !== WebSocket.OPEN) return;
        const channelData = e.inputBuffer.getChannelData(0);

        // Calculate simple volume level for visualizer
        let sum = 0;
        for (let i = 0; i < channelData.length; i++) {
          sum += Math.abs(channelData[i]);
        }
        const avg = sum / channelData.length;
        setVolumeLevel(Math.min(100, Math.round(avg * 400)));

        // Convert Float32Array to 16-bit PCM ArrayBuffer then Base64
        const pcm16Buffer = floatTo16BitPCM(channelData);
        const base64Audio = arrayBufferToBase64(pcm16Buffer);

        ws.send(JSON.stringify({ type: "audio", audio: base64Audio }));
      };

      setIsMicActive(true);
    } catch (err: any) {
      console.warn("Mic capture could not be initiated:", err);
      setErrorMessage("Microphone access was denied or is unavailable. You can still use text chat!");
    }
  };

  // Convert Float32 audio samples to 16-bit linear PCM ArrayBuffer
  const floatTo16BitPCM = (float32Array: Float32Array): ArrayBuffer => {
    const buffer = new ArrayBuffer(float32Array.length * 2);
    const view = new DataView(buffer);
    for (let i = 0; i < float32Array.length; i++) {
      const s = Math.max(-1, Math.min(1, float32Array[i]));
      view.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    }
    return buffer;
  };

  // Convert ArrayBuffer to Base64 string
  const arrayBufferToBase64 = (buffer: ArrayBuffer): string => {
    let binary = "";
    const bytes = new Uint8Array(buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
  };

  // Decode base64 audio and play seamlessly via AudioContext queue at 24kHz
  const playAudioChunk = (base64Data: string) => {
    const ctx = outputAudioCtxRef.current;
    if (!ctx) return;

    try {
      const binaryString = window.atob(base64Data);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      // Convert 16-bit PCM bytes to Float32 AudioBuffer
      const int16 = new Int16Array(bytes.buffer);
      const audioBuffer = ctx.createBuffer(1, int16.length, 24000);
      const channelData = audioBuffer.getChannelData(0);
      for (let i = 0; i < int16.length; i++) {
        channelData[i] = int16[i] / 32768.0;
      }

      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(ctx.destination);

      const currentTime = ctx.currentTime;
      const startTime = Math.max(currentTime, nextPlayTimeRef.current);
      source.start(startTime);
      nextPlayTimeRef.current = startTime + audioBuffer.duration;

      activeSourcesRef.current.push(source);
      setIsAiSpeaking(true);

      source.onended = () => {
        activeSourcesRef.current = activeSourcesRef.current.filter((s) => s !== source);
        if (activeSourcesRef.current.length === 0) {
          setIsAiSpeaking(false);
        }
      };
    } catch (err) {
      console.error("Audio playback error:", err);
    }
  };

  // Send typed query (supports both Live session and Fallback streaming mode)
  const handleSendText = async () => {
    if (!inputText.trim()) return;
    const textToSend = inputText.trim();
    setInputText("");

    const newMsg: LiveMessage = {
      id: "msg-" + Date.now(),
      sender: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setMessages((prev) => [...prev, newMsg]);

    // If Live WebSocket is active, send directly
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "text", text: textToSend }));
      return;
    }

    // Otherwise use Real-Time Streaming SSE route (gemini-3.8-flash)
    try {
      const response = await fetch("/api/ai/live-stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, newMsg],
          userRole: currentUser?.role || "student",
          topic: "Interactive Live Study",
        }),
      });

      if (!response.body) return;
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let aiResponseText = "";

      const aiMsgId = "ai-" + Date.now();
      setMessages((prev) => [
        ...prev,
        {
          id: aiMsgId,
          sender: "gemini",
          text: "...",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n\n");
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const dataStr = line.replace("data: ", "").trim();
            if (dataStr === "[DONE]") break;
            try {
              const parsed = JSON.parse(dataStr);
              if (parsed.text) {
                aiResponseText += parsed.text;
                setMessages((prev) =>
                  prev.map((m) => (m.id === aiMsgId ? { ...m, text: aiResponseText } : m))
                );
              }
            } catch (_) {}
          }
        }
      }

      // Read aloud via TTS if configured
      if (aiResponseText) {
        try {
          const ttsRes = await fetch("/api/ai/tts", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text: aiResponseText, voiceName: selectedVoice }),
          });
          const ttsData = await ttsRes.json();
          if (ttsData.audio) {
            playAudioChunk(ttsData.audio);
          }
        } catch (_) {}
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to reach AI assistant");
    }
  };

  const samplePrompts = [
    "Explain Kepler's laws of planetary motion simply",
    "Quiz me with 3 rapid-fire questions on photosynthesis",
    "How do I balance redox equations under acidic conditions?",
    "Tips to manage exam anxiety before a calculus final",
  ];

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden flex flex-col h-[700px] max-w-4xl mx-auto transition-all duration-300">
      {/* Top Banner / Header */}
      <div className="bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-700 px-6 py-4 text-white flex items-center justify-between shrink-0 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="p-2.5 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20">
              <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" />
            </div>
            {isConnected && (
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
              </span>
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-black tracking-tight flex items-center gap-1.5">
                Gemini 3.8 Live API
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/50 border border-white/20 text-white">
                  Real-Time Voice
                </span>
              </h2>
            </div>
            <p className="text-xs text-indigo-100/90 font-medium">
              Ultra-low latency conversational tutor powered by Gemini 3.8 Live
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Model Switcher */}
          <div className="hidden sm:flex items-center bg-black/20 p-1 rounded-xl border border-white/10 text-xs">
            <button
              onClick={() => setActiveModel("gemini-3.8-live")}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all ${
                activeModel === "gemini-3.8-live"
                  ? "bg-white text-indigo-900 shadow-sm"
                  : "text-indigo-100 hover:text-white"
              }`}
            >
              gemini-3.8-live
            </button>
            <button
              onClick={() => setActiveModel("gemini-3.8-flash")}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-all ${
                activeModel === "gemini-3.8-flash"
                  ? "bg-white text-indigo-900 shadow-sm"
                  : "text-indigo-100 hover:text-white"
              }`}
            >
              gemini-3.8-flash
            </button>
          </div>

          {onClose && (
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Control Bar: Connection & Voice Selection */}
      <div className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200/80 dark:border-slate-800 px-6 py-3 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3">
          {!isConnected ? (
            <button
              onClick={startLiveSession}
              disabled={connectionStatus === "connecting"}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 active:scale-95 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-md flex items-center gap-2 transition-all cursor-pointer"
            >
              {connectionStatus === "connecting" ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Connecting to Live API...
                </>
              ) : (
                <>
                  <Radio className="w-4 h-4 text-emerald-300" />
                  Start Live Voice Session
                </>
              )}
            </button>
          ) : (
            <button
              onClick={cleanupSession}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 active:scale-95 text-white text-xs font-bold rounded-xl shadow-md flex items-center gap-2 transition-all cursor-pointer"
            >
              <Square className="w-3.5 h-3.5 fill-white" />
              End Live Session
            </button>
          )}

          {/* Status Indicator */}
          <div className="flex items-center gap-2 text-xs font-medium">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                isConnected
                  ? isAiSpeaking
                    ? "bg-amber-500 animate-ping"
                    : isMicActive
                    ? "bg-emerald-500 animate-pulse"
                    : "bg-emerald-500"
                  : "bg-slate-400"
              }`}
            />
            <span className="text-slate-600 dark:text-slate-300">
              {isConnected
                ? isAiSpeaking
                  ? "AI Speaking..."
                  : isMicActive
                  ? "Listening (Speak naturally)..."
                  : "Live Session Connected"
                : "Live Session Idle"}
            </span>
          </div>
        </div>

        {/* Voice Selector */}
        <div className="flex items-center gap-2">
          <label className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Voice:</label>
          <select
            value={selectedVoice}
            onChange={(e) => setSelectedVoice(e.target.value)}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs rounded-lg px-2.5 py-1.5 text-slate-800 dark:text-slate-200 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {VOICES.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Voice Wave Visualizer when Active */}
      {isConnected && (
        <div className="bg-gradient-to-b from-indigo-50/50 to-transparent dark:from-indigo-950/20 dark:to-transparent px-6 py-4 flex flex-col items-center justify-center border-b border-indigo-100 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-1.5 h-10 mb-1">
            {[...Array(16)].map((_, i) => {
              const activeHeight = isAiSpeaking
                ? Math.sin(Date.now() / 200 + i) * 16 + 20
                : isMicActive
                ? Math.min(36, Math.max(6, (volumeLevel / 100) * 36 * (0.5 + Math.random() * 0.5)))
                : 6;
              return (
                <div
                  key={i}
                  style={{ height: `${activeHeight}px` }}
                  className={`w-1 rounded-full transition-all duration-75 ${
                    isAiSpeaking
                      ? "bg-violet-500 dark:bg-violet-400"
                      : isMicActive
                      ? "bg-indigo-500 dark:bg-indigo-400"
                      : "bg-slate-300 dark:bg-slate-700"
                  }`}
                />
              );
            })}
          </div>
          <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
            {isAiSpeaking
              ? "⚡ Gemini Live voice responding..."
              : isMicActive
              ? "Microphone streaming @ 16kHz PCM"
              : "Ready"}
          </span>
        </div>
      )}

      {/* Error Banner */}
      {errorMessage && (
        <div className="bg-rose-50 dark:bg-rose-950/40 border-b border-rose-200 dark:border-rose-900/50 px-6 py-2.5 text-xs text-rose-700 dark:text-rose-300 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button
            onClick={() => setErrorMessage(null)}
            className="text-rose-500 hover:text-rose-700 font-bold ml-2"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Conversation History / Live Transcript stream */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"}`}
          >
            <div className="flex items-center gap-1.5 mb-1 px-1">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                {msg.sender === "user" ? currentUser?.name || "You" : "Gemini 3.8 Live"}
              </span>
              <span className="text-[10px] text-slate-400 dark:text-slate-500">{msg.timestamp}</span>
            </div>
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                msg.sender === "user"
                  ? "bg-indigo-600 text-white rounded-tr-none shadow-md"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-tl-none border border-slate-200/80 dark:border-slate-700/80"
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}

        {/* Live spoken preview transcription */}
        {currentTranscription && (
          <div className="flex flex-col items-start animate-pulse">
            <span className="text-[11px] font-bold text-indigo-500 mb-1 px-1">Gemini Speaking...</span>
            <div className="max-w-[85%] rounded-2xl rounded-tl-none px-4 py-3 text-sm leading-relaxed bg-indigo-50/80 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200 border border-indigo-200 dark:border-indigo-800">
              {currentTranscription}
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Prompts */}
      <div className="px-6 py-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0 bg-slate-50/50 dark:bg-slate-900/50">
        <span className="text-[11px] text-slate-400 font-semibold shrink-0">Try asking:</span>
        {samplePrompts.map((p, idx) => (
          <button
            key={idx}
            onClick={() => {
              setInputText(p);
            }}
            className="text-xs shrink-0 px-3 py-1 bg-white dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-full transition-colors font-medium cursor-pointer"
          >
            "{p}"
          </button>
        ))}
      </div>

      {/* Input Message Box */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendText();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={
              isConnected
                ? "Type a query or speak through your microphone..."
                : "Type your academic question or click 'Start Live Voice Session'..."
            }
            className="flex-1 bg-slate-100 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 px-4 py-3 rounded-2xl text-sm border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium placeholder-slate-400"
          />
          <button
            type="submit"
            disabled={!inputText.trim()}
            className="p-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white rounded-2xl transition-all shadow-md active:scale-95 cursor-pointer shrink-0"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
};
