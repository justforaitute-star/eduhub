import React, { useState } from "react";
import { useApp } from "../AppContext";
import { GeminiLiveVoice } from "./GeminiLiveVoice";
import { 
  Sparkles, 
  BookOpen, 
  Sliders, 
  HelpCircle, 
  Cpu, 
  RefreshCw, 
  Check, 
  AlertCircle, 
  Terminal, 
  Brain, 
  Bookmark, 
  ArrowRight,
  TrendingUp,
  Download,
  Award,
  ChevronRight,
  Calendar,
  Send,
  MessageSquare,
  Radio
} from "lucide-react";

// Portable lightweight Markdown parser
const SimpleMarkdown: React.FC<{ text: string }> = ({ text }) => {
  if (!text) return null;
  const lines = text.split("\n");
  return (
    <div className="space-y-3 font-sans text-xs sm:text-sm text-slate-800 dark:text-slate-205 leading-relaxed text-left">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        // Headers
        if (trimmed.startsWith("###")) {
          return <h4 key={idx} className="text-sm font-extrabold text-slate-900 dark:text-white pt-2 leading-tight flex items-center gap-1.5"><Brain className="h-4 w-4 text-indigo-505" /> {trimmed.replace(/^###\s*/, "")}</h4>;
        }
        if (trimmed.startsWith("##")) {
          return <h3 key={idx} className="text-base font-black text-indigo-650 dark:text-indigo-400 pt-3 border-b border-indigo-50 dark:border-slate-800/80 pb-1 leading-tight">{trimmed.replace(/^##\s*/, "")}</h3>;
        }
        if (trimmed.startsWith("#")) {
          return <h2 key={idx} className="text-lg font-black text-slate-905 dark:text-white pt-4 pb-1 leading-none">{trimmed.replace(/^#\s*/, "")}</h2>;
        }
        // Bold markup
        let formattedText: React.ReactNode = line;
        if (line.includes("**")) {
          const parts = line.split("**");
          formattedText = parts.map((part, pIdx) => pIdx % 2 === 1 ? <strong key={pIdx} className="text-slate-950 dark:text-white font-heavy font-sans">{part}</strong> : part);
        }
        // Bullet list points
        if (trimmed.startsWith("-") || trimmed.startsWith("*")) {
          return <p key={idx} className="pl-4 relative flex items-start gap-1"><span className="text-indigo-500 fill-indigo-505 shrink-0 mt-1.5 text-[8px]">•</span> <span>{line.replace(/^[-*]\s*/, "")}</span></p>;
        }
        if (!trimmed) {
          return <div key={idx} className="h-2"></div>;
        }
        return <p key={idx}>{formattedText}</p>;
      })}
    </div>
  );
};

export const AIAssistant: React.FC = () => {
  const { 
    notes, 
    subjects, 
    addFlashcard, 
    triggerPushSimulation 
  } = useApp();

  // Active AI Tool tab - default to Gemini Live Voice
  const [activeTab, setActiveTab] = useState<"live" | "socrates" | "explain" | "summary" | "flashcard" | "quiz" | "scheduler">("live");
  const [loading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  // Results screen storage
  const [rawTextResult, setRawTextResult] = useState("");
  const [aiFlashcardsList, setAiFlashcardsList] = useState<{ question: string; answer: string }[]>([]);
  const [aiQuizzesList, setAiQuizzesList] = useState<{ question: string; choices: string[]; correctAnswer: string; explanation: string }[]>([]);

  // Socratic Chat states
  const [socraticMessages, setSocraticMessages] = useState<{ sender: "student" | "socrates"; text: string }[]>([
    {
      sender: "socrates",
      text: "Greetings, scholar! I am your **ARK Study AI Assistant**, a friendly and powerful academic learning buddy. I am here to answer your questions, explain concepts, solve homework equations step-by-step, or analyze your draft responses directly. What topic or study question should we explore today?"
    }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [chatMode, setChatMode] = useState<"explain" | "socratic" | "review">("explain");
  const [chatTopic, setChatTopic] = useState("AP Physics: Mechanics");

  // Interactive Quiz assessment game states
  const [userSelectedAnswers, setUserSelectedAnswers] = useState<Record<number, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState(0);

  // Explainer Form parameters
  const [explainConcept, setExplainConcept] = useState("");
  const [explainSubjectName, setExplainSubjectName] = useState("AP Physics: Mechanics");

  // Summarizer parameter: select existing noteId
  const [selectedNoteId, setSelectedNoteId] = useState("");

  // Card Generator parameter
  const [cardSubjectId, setCardSubjectId] = useState("");
  const [cardTopicText, setCardTopicText] = useState("");

  // Plan Generator parameters
  const [planSubjectName, setPlanSubjectName] = useState("AP Calculus BC");
  const [planTimeline, setPlanTimeline] = useState("7 Days Intensive Review");
  const [planGoal, setPlanGoal] = useState("Score a solid 5 on the ultimate AP Exam");

  const handleSendSocraticMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!chatInput.trim() || loading) return;

    const userMsgText = chatInput;
    const updatedMessages = [
      ...socraticMessages,
      { sender: "student" as const, text: userMsgText }
    ];
    setSocraticMessages(updatedMessages);
    setChatInput("");
    setLoading(true);
    setErrorText(null);

    try {
      const response = await fetch("/api/ai/study", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "socratic_chat",
          payload: {
            messages: updatedMessages,
            mode: chatMode,
            topic: chatTopic
          }
        }),
      });

      if (!response.ok) {
        const errJson = await response.json();
        throw new Error(errJson.error || `HTTP error server code: ${response.status}`);
      }

      const res = await response.json();
      setSocraticMessages([
        ...updatedMessages,
        { sender: "socrates" as const, text: res.result }
      ]);
      triggerPushSimulation("✨ Chat AI Replied", "Tutor formulated a new academic learning response.");
    } catch (err: any) {
      console.error(err);
      setErrorText(err.message || "An error occurred with the ARK Study AI tutor model.");
    } finally {
      setLoading(false);
    }
  };

  const handleClearSocratesChat = () => {
    setSocraticMessages([
      {
        sender: "socrates",
        text: "Understood! The slate is clean. I am your **ARK Study AI Assistant**, ready to clear any cognitive blockages. What homework problem, academic subject, or topic shall we tackle together now?"
      }
    ]);
    setErrorText(null);
  };

  // Call the server.ts Express /api/ai/study endpoint
  const queryStudyAPI = async (action: string, payload: any) => {
    setLoading(true);
    setErrorText(null);
    setRawTextResult("");
    setAiFlashcardsList([]);
    setAiQuizzesList([]);
    setUserSelectedAnswers({});
    setQuizSubmitted(false);
    setQuizScore(0);

    try {
      const response = await fetch("/api/ai/study", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ action, payload }),
      });

      if (!response.ok) {
        const errJson = await response.json();
        throw new Error(errJson.error || `HTTP error returned state: ${response.status}`);
      }

      const res = await response.json();
      
      if (action === "generate_flashcards") {
        const arrayParsed = JSON.parse(res.result);
        setAiFlashcardsList(arrayParsed);
      } else if (action === "generate_quizzes") {
        const arrayParsed = JSON.parse(res.result);
        setAiQuizzesList(arrayParsed);
      } else {
        setRawTextResult(res.result);
      }

      triggerPushSimulation("🧠 AI Agent Completed", "Generated study materials retrieved successfully.");
    } catch (err: any) {
      console.error(err);
      setErrorText(err.message || "An error occurred compiling options.");
    } finally {
      setLoading(false);
    }
  };

  // Import high academic cards to the persistent student deck folder
  const handleImportFC = (q: string, a: string) => {
    if (!cardSubjectId) {
      triggerPushSimulation("⚠️ Subject Necessary", "Please choose a Course target under Spaced Card Generator before importing.");
      return;
    }
    addFlashcard({
      question: q,
      answer: a,
      subjectId: cardSubjectId
    });
    triggerPushSimulation("🗂️ Cue Card Imported!", "Card compiled and synchronized to student deck piles.");
  };

  // Grade user selected choices on interactive AI Quizzers
  const handleGradeQuiz = () => {
    let score = 0;
    aiQuizzesList.forEach((q, idx) => {
      if (userSelectedAnswers[idx] === q.correctAnswer) {
        score++;
      }
    });
    setQuizScore(score);
    setQuizSubmitted(true);
    triggerPushSimulation("🏆 Practice Quiz Evaluated", `Resolved score: ${score} / ${aiQuizzesList.length}!`);
  };

  return (
    <div className="space-y-6" id="ai-assistant-component">
      
      {/* 1. HERO DESK BAR BANNER */}
      <div className="bg-gradient-to-tr from-indigo-900 via-indigo-950 to-slate-950 text-white rounded-[2.5rem] p-6 text-left shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 h-40 w-40 bg-indigo-500 bg-opacity-10 rounded-full blur-3xl"></div>
        <div className="z-10 relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 bg-indigo-500 bg-opacity-25 text-indigo-250 border border-indigo-400 border-opacity-30 rounded-full text-[10px] font-mono font-bold uppercase tracking-widest">
              <Cpu className="h-3.5 w-3.5 animate-spin" /> Gemini AI Cognitive Core Pro
            </div>
            <h1 className="text-3xl font-black tracking-tight mt-2 leading-none">
              AI Study Assistant Playground
            </h1>
            <p className="text-xs text-indigo-200 mt-1">
              Leverage Ivy-League level explanation generators, summarize pre-uploaded note sheets, extract review questions, and create interactive MCQs.
            </p>
          </div>
        </div>
      </div>

      {/* 2. TAB CONTROLS NAVIGATION */}
      <div className="flex bg-slate-100/80 dark:bg-slate-950 p-1.5 rounded-2xl border border-slate-205 dark:border-slate-900 shrink-0 font-sans text-xs font-bold leading-none select-none max-w-5xl mx-auto flex-wrap gap-1 md:gap-0 justify-center">
        <button
          onClick={() => { setActiveTab("live"); setErrorText(null); }}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl cursor-pointer transition-all ${
            activeTab === "live" 
              ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/20" 
              : "text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-white"
          }`}
        >
          <Radio className="h-3.5 w-3.5 text-emerald-400 animate-pulse" /> 
          <span>Gemini 3.8 Live Voice</span>
          <span className="px-1.5 py-0.5 text-[9px] rounded-full bg-white/20 text-white font-extrabold uppercase">
            Live
          </span>
        </button>

        <button
          onClick={() => { setActiveTab("socrates"); setErrorText(null); }}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl cursor-pointer transition-all ${
            activeTab === "socrates" 
              ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs" 
              : "text-slate-450 hover:text-slate-700"
          }`}
        >
          <MessageSquare className="h-3.5 w-3.5 text-indigo-505" /> Chat with Study AI
        </button>

        <button
          onClick={() => { setActiveTab("explain"); setErrorText(null); }}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl cursor-pointer transition-all ${
            activeTab === "explain" 
              ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs" 
              : "text-slate-450 hover:text-slate-700"
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" /> Concept Explainer
        </button>

        <button
          onClick={() => { setActiveTab("summary"); setErrorText(null); }}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl cursor-pointer transition-all ${
            activeTab === "summary" 
              ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs" 
              : "text-slate-450 hover:text-slate-700"
          }`}
        >
          <BookOpen className="h-3.5 w-3.5" /> Note Summarizer
        </button>

        <button
          onClick={() => { setActiveTab("flashcard"); setErrorText(null); }}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl cursor-pointer transition-all ${
            activeTab === "flashcard" 
              ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs" 
              : "text-slate-450 hover:text-slate-700"
          }`}
        >
          <Brain className="h-3.5 w-3.5" /> Spaced Cards Generator
        </button>

        <button
          onClick={() => { setActiveTab("quiz"); setErrorText(null); }}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl cursor-pointer transition-all ${
            activeTab === "quiz" 
              ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs" 
              : "text-slate-450 hover:text-slate-700"
          }`}
        >
          <Sliders className="h-3.5 w-3.5" /> Practice MCQ Quizzes
        </button>

        <button
          onClick={() => { setActiveTab("scheduler"); setErrorText(null); }}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl cursor-pointer transition-all ${
            activeTab === "scheduler" 
              ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs" 
              : "text-slate-450 hover:text-slate-700"
          }`}
        >
          <Calendar className="h-3.5 w-3.5" /> Study Scheduler
        </button>
      </div>

      {activeTab === "live" ? (
        <div className="w-full">
          <GeminiLiveVoice />
        </div>
      ) : (
        /* 3. SPLIT MAIN AREA: FORMS CONTROLS + RESULT DISPLAY */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* LEFT COLUMN: ACTIVE CONTROL FORM (COL 4) */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 p-6 rounded-[2.5rem] shadow-3xs flex flex-col justify-between text-left">
          
          {/* TAB 0: SOCRATES INTERACTIVE TUTOR */}
          {activeTab === "socrates" && (
            <div className="space-y-4 font-sans">
              <div>
                <h3 className="text-sm font-black text-indigo-650 dark:text-indigo-400 uppercase font-mono tracking-widest flex items-center gap-1"><Brain className="h-4 w-4" /> ARK Study AI</h3>
                <p className="text-xs text-slate-500 mt-1">Get immediate explanations, answers, step-by-step guidance, or check drafts in real-time.</p>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-slate-500 font-bold mb-1">Explore Topic Area</label>
                  <input
                    type="text"
                    value={chatTopic}
                    onChange={(e) => setChatTopic(e.target.value)}
                    placeholder="e.g. AP World History, Newton's Laws"
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-hidden text-xs"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 font-bold mb-1">Select Study Style</label>
                  <div className="grid grid-cols-1 gap-1.5 mt-1">
                    <button
                      type="button"
                      onClick={() => setChatMode("explain")}
                      className={`p-2 rounded-xl text-left border transition-all ${
                        chatMode === "explain"
                          ? "bg-indigo-50 dark:bg-indigo-950/40 border-indigo-400 text-indigo-700 dark:text-indigo-300 font-bold"
                          : "bg-white dark:bg-slate-950 border-slate-150 text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      <p className="text-[10px] font-extrabold uppercase tracking-wide leading-none">DIRECT ANSWER (Default)</p>
                      <p className="text-[9px] font-normal leading-tight mt-1 text-slate-400 dark:text-slate-500">The assistant explains your topic and delivers direct formulas or comprehensive study answers immediately.</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setChatMode("socratic")}
                      className={`p-2 rounded-xl text-left border transition-all ${
                        chatMode === "socratic"
                          ? "bg-indigo-50 dark:bg-indigo-950/40 border-indigo-400 text-indigo-700 dark:text-indigo-300 font-bold"
                          : "bg-white dark:bg-slate-950 border-slate-150 text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      <p className="text-[10px] font-extrabold uppercase tracking-wide leading-none">SOCRATIC GUIDE</p>
                      <p className="text-[9px] font-normal leading-tight mt-1 text-slate-400 dark:text-slate-500">Tutors you by asking step-by-step thinking questions to prompt deep logical understanding.</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setChatMode("review")}
                      className={`p-2 rounded-xl text-left border transition-all ${
                        chatMode === "review"
                          ? "bg-indigo-50 dark:bg-indigo-950/40 border-indigo-400 text-indigo-700 dark:text-indigo-300 font-bold"
                          : "bg-white dark:bg-slate-950 border-slate-150 text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      <p className="text-[10px] font-extrabold uppercase tracking-wide leading-none">CONSTRUCTIVE REVIEW</p>
                      <p className="text-[9px] font-normal leading-tight mt-1 text-slate-400 dark:text-slate-500">Provide an essay, draft answer, or calculations. The AI points out mistakes or improvements.</p>
                    </button>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    onClick={handleClearSocratesChat}
                    className="w-full py-2 bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-905 border border-slate-200 dark:border-slate-800 text-slate-650 dark:text-slate-300 rounded-xl transition-all font-semibold flex items-center justify-center gap-1"
                  >
                    Reset Chat Assistant
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 1: CONCEPT EXPLAINER */}
          {activeTab === "explain" && (
            <div className="space-y-4 font-sans">
              <div>
                <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase font-mono tracking-widest text-slate-450">Explain Concept</h3>
                <p className="text-xs text-slate-500 mt-1">Acquire step-by-step derivations, analogies and memory hints regarding any topic.</p>
              </div>

              <div className="space-y-3.5 text-xs">
                <div>
                  <label className="block text-slate-500 font-bold mb-1">Target Subject Category</label>
                  <select 
                    value={explainSubjectName}
                    onChange={(e) => setExplainSubjectName(e.target.value)}
                    className="w-full p-2.5 bg-slate-5 w bg-slate-50 dark:bg-slate-950 border border-slate-200 rounded-xl focus:outline-hidden"
                  >
                    <option value="AP Physics: Mechanics">AP Physics: Mechanics</option>
                    <option value="Organic Chemistry">Organic Chemistry</option>
                    <option value="Advanced Calculus BC">Advanced Calculus BC</option>
                    <option value="AP World History">AP World History</option>
                    <option value="World Literature Honors">World Literature Honors</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-500 font-bold mb-1">Academic Concept to Define *</label>
                  <input 
                    type="text" 
                    value={explainConcept}
                    onChange={(e) => setExplainConcept(e.target.value)}
                    placeholder="e.g. Heisenbergs Uncertainty Principle, Integration by Parts"
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 rounded-xl focus:outline-hidden"
                    required
                  />
                </div>

                <button 
                  onClick={() => queryStudyAPI("explain_concepts", { concept: explainConcept, subjectName: explainSubjectName })}
                  disabled={loading || !explainConcept.trim()}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-750 text-white rounded-xl font-bold transition-all shadow-xs cursor-pointer flex items-center justify-center gap-1.5 text-xs"
                >
                  {loading && <RefreshCw className="h-3 w-3 animate-spin" />} Learn Conceptual Details
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: NOTE SUMMARIZER */}
          {activeTab === "summary" && (
            <div className="space-y-4 font-sans">
              <div>
                <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase font-mono tracking-widest text-slate-450 font-sans">Lecture Summarizer</h3>
                <p className="text-xs text-slate-500 mt-1">Select any lesson sheet or note from pre-uploaded school lists to extract insights.</p>
              </div>

              <div className="space-y-3.5 text-xs">
                <div>
                  <label className="block text-slate-500 font-bold mb-1">Choose School Note Document *</label>
                  <select 
                    value={selectedNoteId}
                    onChange={(e) => setSelectedNoteId(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 rounded-xl focus:outline-hidden"
                  >
                    <option value="">Choose Note file...</option>
                    {notes.map(n => (
                      <option key={n.id} value={n.id}>{n.title} (Grade {n.grade})</option>
                    ))}
                  </select>
                </div>

                <button 
                  onClick={() => {
                    const found = notes.find(n => n.id === selectedNoteId);
                    if (found) {
                      queryStudyAPI("summarize_notes", { title: found.title, content: found.content });
                    }
                  }}
                  disabled={loading || !selectedNoteId}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-750 text-white rounded-xl font-bold transition-all shadow-xs cursor-pointer flex items-center justify-center gap-1.5 text-xs"
                >
                  {loading && <RefreshCw className="h-3 w-3 animate-spin" />} Compile Notes Summary
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: FLASHCARDS GENERATOR */}
          {activeTab === "flashcard" && (
            <div className="space-y-4 font-sans">
              <div>
                <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase font-mono tracking-widest text-slate-450 font-sans">Card Generator</h3>
                <p className="text-xs text-slate-500 mt-1">AI generates 5 optimized high-retention cue cards to import directly.</p>
              </div>

              <div className="space-y-3.5 text-xs">
                <div>
                  <label className="block text-slate-500 font-bold mb-1">Target Subject link Course *</label>
                  <select 
                    value={cardSubjectId}
                    onChange={(e) => setCardSubjectId(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 rounded-xl focus:outline-hidden"
                    required
                  >
                    <option value="">Link Subject...</option>
                    {subjects.map(sub => (
                      <option key={sub.id} value={sub.id}>{sub.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-500 font-bold mb-1">Provide Core Topic Context *</label>
                  <textarea 
                    value={cardTopicText}
                    onChange={(e) => setCardTopicText(e.target.value)}
                    placeholder="e.g. Krebs cycle metabolic intermediates, World War 1 causes"
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 rounded-xl focus:outline-hidden h-24 resize-none"
                    required
                  />
                </div>

                <button 
                  onClick={() => queryStudyAPI("generate_flashcards", { topic: cardTopicText })}
                  disabled={loading || !cardTopicText.trim()}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-750 text-white rounded-xl font-bold transition-all shadow-xs cursor-pointer flex items-center justify-center gap-1.5 text-xs"
                >
                  {loading && <RefreshCw className="h-3 w-3 animate-spin" />} Generate Active Recall Cards
                </button>
              </div>
            </div>
          )}

          {/* TAB 4: PRACTICE MCQ QUIZ */}
          {activeTab === "quiz" && (
            <div className="space-y-4 font-sans">
              <div>
                <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase font-mono tracking-widest text-slate-450 font-sans">Practice MCQs</h3>
                <p className="text-xs text-slate-500 mt-1">Generates an interactive graded practice exam representing any topic.</p>
              </div>

              <div className="space-y-3.5 text-xs">
                <div>
                  <label className="block text-slate-500 font-bold mb-1">Choose Topic Context *</label>
                  <textarea 
                    value={cardTopicText} // share field
                    onChange={(e) => setCardTopicText(e.target.value)}
                    placeholder="e.g. Organic nomenclature and alkanes functional groups"
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 rounded-xl focus:outline-hidden h-24 resize-none"
                    required
                  />
                </div>

                <button 
                  onClick={() => queryStudyAPI("generate_quizzes", { content: cardTopicText })}
                  disabled={loading || !cardTopicText.trim()}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-750 text-white rounded-xl font-bold transition-all shadow-xs cursor-pointer flex items-center justify-center gap-1.5 text-xs"
                >
                  {loading && <RefreshCw className="h-3 w-3 animate-spin" />} Generate Interactive Quiz
                </button>
              </div>
            </div>
          )}

          {/* TAB 5: STUDY SCHEDULER PLANNER */}
          {activeTab === "scheduler" && (
            <div className="space-y-4 font-sans">
              <div>
                <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase font-mono tracking-widest text-slate-450 font-sans">Personal Scheduler</h3>
                <p className="text-xs text-slate-500 mt-1">AI designs a custom step-by-step review timeline for exams.</p>
              </div>

              <div className="space-y-3.5 text-xs">
                <div>
                  <label className="block text-slate-500 font-bold mb-1">Linking Course Course</label>
                  <select 
                    value={planSubjectName}
                    onChange={(e) => setPlanSubjectName(e.target.value)}
                    className="w-full p-2.5 bg-slate-55 bg-slate-50 dark:bg-slate-950 border border-slate-200 rounded-xl"
                  >
                    {subjects.map(s => (
                      <option key={s.id} value={s.name}>{s.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-500 font-bold mb-1">Available Period (Timeline) *</label>
                  <input 
                    type="text" 
                    value={planTimeline}
                    onChange={(e) => setPlanTimeline(e.target.value)}
                    placeholder="e.g. 7 Days intensive, 2 weeks calendar slot"
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 rounded-xl focus:outline-hidden"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-500 font-bold mb-1">Target Score Goal / Objective *</label>
                  <input 
                    type="text" 
                    value={planGoal}
                    onChange={(e) => setPlanGoal(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 rounded-xl focus:outline-hidden"
                    required
                  />
                </div>

                <button 
                  onClick={() => queryStudyAPI("create_study_plans", { subjectName: planSubjectName, timeline: planTimeline, goal: planGoal })}
                  disabled={loading || !planTimeline.trim()}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-750 text-white rounded-xl font-bold transition-all shadow-xs cursor-pointer flex items-center justify-center gap-1.5 text-xs"
                >
                  {loading && <RefreshCw className="h-3 w-3 animate-spin" />} Map Revision Schedule
                </button>
              </div>
            </div>
          )}

          {/* Prompt tip indicator */}
          <div className="bg-slate-50 dark:bg-slate-950/20 px-4 py-3 rounded-2xl border border-slate-150 border-dotted mt-4">
            <span className="text-[10px] uppercase font-mono text-indigo-505 font-bold flex items-center gap-1"><Brain className="h-3.5 w-3.5" /> Study Tip:</span>
            <p className="text-[10px] text-slate-450 mt-1">Generate MCQ questions and answer them immediately under Quiz mode to review for upcoming exams!</p>
          </div>

        </div>

        {/* RIGHT COLUMN: ACTIVE RESULTS WORKSPACE (COL 8) */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 p-6 sm:p-8 rounded-[2.5rem] shadow-3xs flex flex-col justify-between text-left min-h-96 relative overflow-hidden">
          
          {activeTab === "socrates" ? (
            <div className="flex flex-col h-full justify-between min-h-[500px] font-sans">
              {/* Chat Session Header */}
              <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-805 pb-3.5 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-slate-950 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                    <MessageSquare className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-slate-950 dark:text-white leading-none">Interactive Academic AI Session</h4>
                    <span className="text-[10px] text-slate-450 uppercase font-mono tracking-wider mt-1 block">
                      Companion: ARK Study AI • Style: {chatMode.toUpperCase()} • Topic: {chatTopic}
                    </span>
                  </div>
                </div>
                <div className="inline-flex items-center gap-1.5 px-2 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 border-opacity-30 rounded-full text-[9px] font-mono text-emerald-600 dark:text-emerald-450 font-bold uppercase py-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  Active Assistant
                </div>
              </div>

              {/* Chat Scroller Area */}
              <div className="flex-grow space-y-4 overflow-y-auto pr-1 max-h-[380px] mb-4 text-xs sm:text-sm">
                {socraticMessages.map((msg, idx) => {
                  const isSocrates = msg.sender === "socrates";
                  return (
                    <div 
                      key={idx} 
                      className={`flex ${isSocrates ? "justify-start" : "justify-end"} w-full items-start gap-2.5`}
                    >
                      {isSocrates && (
                        <div className="w-7 h-7 bg-indigo-50 dark:bg-indigo-955 rounded-full flex items-center justify-center font-bold text-[10px] text-indigo-650 shrink-0 mt-1 shadow-3xs">
                          ✨
                        </div>
                      )}
                      
                      <div className={`p-3.5 sm:p-4 rounded-2xl max-w-[85%] text-left select-text leading-relaxed ${
                        isSocrates 
                          ? "bg-slate-50 dark:bg-slate-950 border border-slate-150-10 dark:border-slate-805/40 text-slate-800 dark:text-slate-200" 
                          : "bg-indigo-600 text-white font-medium shadow-2xs"
                      }`}>
                        <div className="text-[9px] font-mono font-bold mb-1 opacity-60 uppercase">
                          {isSocrates ? "ARK Study AI" : "Student / Scholar"}
                        </div>
                        {isSocrates ? (
                          <SimpleMarkdown text={msg.text} />
                        ) : (
                          <p className="whitespace-pre-wrap">{msg.text}</p>
                        )}
                      </div>
                    </div>
                  );
                })}

                {loading && (
                  <div className="flex justify-start w-full items-start gap-2.5">
                    <div className="w-7 h-7 bg-indigo-50 dark:bg-indigo-955 rounded-full flex items-center justify-center text-[10px] shrink-0 mt-1 animate-bounce">
                      ✨
                    </div>
                    <div className="p-3 bg-slate-50 dark:bg-slate-950 border border-indigo-50 dark:border-slate-850 rounded-2xl max-w-[80%] text-left flex items-center gap-2">
                      <RefreshCw className="h-3 w-3 text-indigo-650 dark:text-indigo-400 animate-spin" />
                      <span className="text-[10px] font-mono font-medium text-slate-400">Study AI is formulating a premium academic reply...</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Chat Send Input Box */}
              <form onSubmit={handleSendSocraticMessage} className="border-t border-slate-100 dark:border-slate-800 pt-3.5 flex items-center gap-2 mt-auto">
                <div className="relative flex-grow">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    disabled={loading}
                    placeholder={`Type your academic question, prompt, or response here...`}
                    className="w-full pl-4 pr-24 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-hidden text-slate-850 dark:text-slate-150 focus:ring-1 focus:ring-indigo-400"
                  />
                  <div className="absolute right-3 top-2.5 inline-flex items-center gap-1.5 px-2 py-0.5 bg-indigo-50 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-900 rounded-md text-[8px] font-mono uppercase font-black">
                    {chatMode}
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading || !chatInput.trim()}
                  className="p-3 bg-indigo-600 hover:bg-indigo-750 disabled:bg-slate-100 disabled:bg-slate-900 disabled:text-slate-400 text-white rounded-xl font-bold transition-all shadow-sm shrink-0 cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </div>
          ) : loading ? (
            /* ACTIVE LOADING SKELETON WITH COOL GLOWS */
            <div className="flex flex-col items-center justify-center h-full py-24 space-y-4">
              <div className="h-14 w-14 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-505 animate-spin">
                <RefreshCw className="h-8 w-8 text-indigo-505" />
              </div>
              <div className="text-center space-y-1">
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white">Synthesizing Course Materials...</h4>
                <p className="text-[10px] font-mono text-slate-450">Gemini is structuring high-performance cognitive checklists.</p>
              </div>
            </div>
          ) : errorText ? (
            /* ERROR MESSAGE DISPLAY */
            <div className="p-6 border border-rose-150 bg-rose-50/40 rounded-3xl flex flex-col items-center justify-center text-center my-auto space-y-3 font-sans">
              <AlertCircle className="h-10 w-10 text-rose-500 stroke-1" />
              <h4 className="text-sm font-bold text-rose-800">API Connection Inactive</h4>
              <p className="text-xs text-rose-600 max-w-sm">
                {errorText}. Make sure a valid `GEMINI_API_KEY` is added to your server configurations.
              </p>
            </div>
          ) : aiFlashcardsList.length > 0 ? (
            /* RENDER OPTIMIZED LIST OF GENERATED CARDS (TAB 3) */
            <div className="space-y-4">
              <div className="flex justify-between items-center bg-indigo-50/70 p-4 rounded-2xl border text-slate-700">
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase block text-indigo-700">AI Cue Cards Generated</span>
                  <span className="text-xs font-sans">Directly import these five active-recall elements to your memorization desk.</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {aiFlashcardsList.map((fc, index) => (
                  <div 
                    key={index}
                    className="p-4 border border-slate-150-10 bg-slate-50/45 rounded-3xl text-left block space-y-3 relative group"
                  >
                    <div className="space-y-1">
                      <p className="text-xs font-black text-slate-900">Q: {fc.question}</p>
                      <p className="text-xs text-slate-500 font-medium">A: {fc.answer}</p>
                    </div>

                    <button
                      onClick={() => handleImportFC(fc.question, fc.answer)}
                      className="w-full py-1.5 bg-white text-slate-750 hover:bg-slate-100 text-[10px] font-bold border border-slate-200 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1"
                    >
                      <Download className="h-3 w-3" /> Save to Decks
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : aiQuizzesList.length > 0 ? (
            /* RENDER INTERACTIVE MCQS PRACTICE SYSTEM (TAB 4) */
            <div className="space-y-5">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <span className="text-sm font-black uppercase text-slate-850 flex items-center gap-1">
                  <Award className="h-5 w-5 text-indigo-500" /> Interactive AI Exam Practice
                </span>
                
                {quizSubmitted ? (
                  <span className="text-sm font-mono font-bold bg-indigo-100 text-indigo-805 px-3 py-1 rounded-xl">
                    Graded Score: {quizScore} / {aiQuizzesList.length} ({Math.round((quizScore/aiQuizzesList.length)*100)}%)
                  </span>
                ) : (
                  <span className="text-xs font-bold text-slate-400">4 Graded MCQ questions loaded</span>
                )}
              </div>

              <div className="space-y-6">
                {aiQuizzesList.map((q, qIdx) => {
                  const selectedAnswer = userSelectedAnswers[qIdx];
                  const hasAnswered = selectedAnswer !== undefined;

                  return (
                    <div 
                      key={qIdx}
                      className="p-5 border border-slate-150 bg-slate-50/50 rounded-3xl text-left block space-y-3"
                    >
                      <span className="text-[10px] font-mono font-bold text-slate-400">MCQ QUESTION {qIdx + 1}</span>
                      <h4 className="text-xs font-black text-slate-900">{q.question}</h4>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1">
                        {q.choices.map((choice, cIdx) => {
                          const isOptionSelected = selectedAnswer === choice;
                          const showCorrectOnSubmit = quizSubmitted && choice === q.correctAnswer;
                          const showIncorrectOnSubmit = quizSubmitted && isOptionSelected && choice !== q.correctAnswer;

                          return (
                            <button
                              key={cIdx}
                              type="button"
                              onClick={() => {
                                if (quizSubmitted) return;
                                setUserSelectedAnswers((prev) => ({ ...prev, [qIdx]: choice }));
                              }}
                              disabled={quizSubmitted}
                              className={`p-2.5 rounded-xl border text-left font-bold transition-all cursor-pointer ${
                                showCorrectOnSubmit 
                                  ? "bg-emerald-50 border-emerald-400 text-emerald-700"
                                  : showIncorrectOnSubmit
                                  ? "bg-rose-50 border-rose-350 text-rose-700"
                                  : isOptionSelected
                                  ? "bg-indigo-50 border-indigo-400 text-indigo-700"
                                  : "bg-white border-slate-200 hover:border-slate-350 text-slate-500"
                              }`}
                            >
                              <span className="font-mono text-[10px] font-bold text-slate-400 mr-1.5">
                                {String.fromCharCode(65 + cIdx)}.
                              </span>
                              {choice}
                            </button>
                          );
                        })}
                      </div>

                      {/* Display explanation once graded */}
                      {quizSubmitted && (
                        <div className="p-3 bg-indigo-50/30 border border-indigo-100 rounded-xl mt-3 text-[10px] text-slate-400 font-sans">
                          <strong>Rationale Analysis:</strong> {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Grading Buttons */}
              {!quizSubmitted ? (
                <button
                  onClick={handleGradeQuiz}
                  disabled={Object.keys(userSelectedAnswers).length < aiQuizzesList.length}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-750 disabled:bg-slate-100 disabled:text-slate-400 text-white rounded-2xl font-black text-sm transition-all shadow-xs cursor-pointer"
                >
                  Grade Practice Exam Response
                </button>
              ) : (
                <button
                  onClick={() => {
                    setUserSelectedAnswers({});
                    setQuizSubmitted(false);
                    setQuizScore(0);
                  }}
                  className="w-full py-3 bg-slate-105 bg-slate-100 hover:bg-slate-200 text-slate-750 rounded-2xl font-black text-sm transition-all cursor-pointer"
                >
                  Resolve New practice cycle
                </button>
              )}
            </div>
          ) : rawTextResult ? (
            /* RENDER MARKDOWN SIMPLE TEXT SUMMARY (TAB 1, 2, 5) */
            <div className="space-y-3.5">
              <SimpleMarkdown text={rawTextResult} />
            </div>
          ) : (
            /* BLANK STATE EMPTY PREVIEW SCREEN */
            <div className="flex flex-col items-center justify-center h-full py-24 text-slate-405 dark:text-slate-600">
              <Brain className="h-12 w-12 opacity-30 animate-pulse text-indigo-500 stroke-1" />
              <h3 className="text-sm font-semibold mt-4">AI Academic Copilot Awaiting Slotted Parameters</h3>
              <p className="text-xs font-mono font-light mt-1 max-w-sm text-center">
                Configure your requested tab, link subject parameters, click study learnings inputs, and view Ivy League assistance summaries here.
              </p>
            </div>
          )}

        </div>
      </div>
      )}

    </div>
  );
};
