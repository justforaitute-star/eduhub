import React, { useState } from "react";
import { useApp } from "../AppContext";
import { 
  Brain, 
  Send, 
  HelpCircle, 
  Sparkles, 
  Lock, 
  Unlock, 
  CheckCircle, 
  RefreshCw, 
  BookOpen, 
  Trophy, 
  Flame,
  User,
  Lightbulb,
  GraduationCap
} from "lucide-react";
import { motion } from "motion/react";

export const SocratesTutor: React.FC = () => {
  const { 
    currentUser, 
    subjects, 
    tutorAttempts, 
    addTutorAttempt,
    triggerPushSimulation 
  } = useApp();

  const [subjectId, setSubjectId] = useState(subjects[0]?.id || "subj-phys");
  const [chatInput, setChatInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  // Socratic state
  const [messages, setMessages] = useState<Array<{ sender: "tutor" | "student"; text: string }>>([
    {
      sender: "tutor",
      text: "Greetings, scholar! I am ARK Socrates, your AI learning tutor. Unlike normal bots, I am NOT an answer engine—I am a thinking trainer. I teach by asking questions to help you understand topics deeply. What problem, concept, or homework topic are we solving step-by-step today?"
    }
  ]);

  // Hint Ladder state tracker
  const [activeStep, setActiveStep] = useState<1 | 2 | 3 | 4>(1);
  const [attemptsCount, setAttemptsCount] = useState(0);
  const [lastQuestionPosed, setLastQuestionPosed] = useState("");
  const [hasAttempted, setHasAttempted] = useState(false);
  const [hintsRequested, setHintsRequested] = useState(0);

  const activeSubject = subjects.find(s => s.id === subjectId) || subjects[0];

  // Call server API for Socratic interaction
  const requestSocrates = async (actionType: "chat" | "hint" | "verify" | "explain", currentPrompt: string, customHistory?: typeof messages) => {
    setLoading(true);
    setErrorText(null);

    const historyForPayload = customHistory || messages;

    try {
      // Craft specialized instructions for each Socratic action
      let customInstructionModifier = "";
      if (actionType === "hint") {
        customInstructionModifier = "The student requested a hint. Do NOT give the direct answer. Provide a helpful conceptual hint or a simplified sub-step to lead them towards figuring it out.";
        setHintsRequested(prev => prev + 1);
      } else if (actionType === "verify") {
        customInstructionModifier = "The student provided a thinking attempt/solution. Evaluate their effort constructively. Highlight logical strengths. If they are incorrect, guide them with further questions. If they are correct, congratulate them and confirm.";
        setHasAttempted(true);
      } else if (actionType === "explain") {
        customInstructionModifier = "The student requested the full step-by-step master evaluation. Provide a highly clean, structured concept map and resolution with formulas, proofs or textual reasoning now that they have tried.";
      } else {
        customInstructionModifier = "Always guide utilizing the Socratic method. Give clues, ask questions, and step-by-step checks. NEVER give the direct answer first.";
      }

      const response = await fetch("/api/ai/study", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: "socratic_chat",
          payload: {
            topic: `${activeSubject.name} (${activeSubject.code})`,
            mode: "socratic",
            messages: [
              ...historyForPayload.map(m => ({
                sender: m.sender === "tutor" ? "tutor" : "student",
                text: m.text
              })),
              {
                sender: "student",
                text: `[SYSTEM REQUEST TYPE: ${actionType.toUpperCase()}] Instruction: ${customInstructionModifier} Student text: ${currentPrompt}`
              }
            ]
          }
        })
      });

      if (!response.ok) {
        throw new Error("Unable to contact Socrates Socratic core.");
      }

      const data = await response.json();
      
      const reply = data.result || "I am reflecting on this. Tell me, what do you assume is the critical starting factor?";
      
      const updatedMessages = [
        ...historyForPayload,
        { sender: "student" as const, text: currentPrompt },
        { sender: "tutor" as const, text: reply }
      ];

      setMessages(updatedMessages);

      // Track thinking attempt globally in context database
      if (actionType === "verify") {
        setAttemptsCount(prev => prev + 1);
        addTutorAttempt({
          studentId: currentUser?.id || "student-1",
          studentName: currentUser?.name || "Scholar Student",
          subjectId: activeSubject.id,
          subjectName: activeSubject.name,
          questionAsked: lastQuestionPosed || currentPrompt,
          studentAttempt: currentPrompt,
          hintsRequested: hintsRequested
        });
        setActiveStep(3);
        triggerPushSimulation("🧠 Student Attempt Evaluated", "Your thinking attempt has been logged!");
      } else if (actionType === "hint") {
        setActiveStep(2);
      } else if (actionType === "explain") {
        setActiveStep(4);
      }

    } catch (err: any) {
      setErrorText("Gemini core offline or returned response errors.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || loading) return;

    const userText = chatInput.trim();
    setLastQuestionPosed(userText);
    setChatInput("");
    
    // Check if they are just replying or posing a question
    const actionType = activeStep === 2 ? "verify" : "chat";
    requestSocrates(actionType, userText);
  };

  const handleRequestHint = () => {
    if (loading) return;
    const currentQuestion = lastQuestionPosed || "the current problem";
    requestSocrates("hint", `Please give me a step-by-step hint for: "${currentQuestion}"`);
  };

  const handleRequestExplanation = () => {
    if (loading) return;
    if (!hasAttempted) {
      triggerPushSimulation("⚠️ Student Attempt Required", "You must write down your attempt/answer first before Socrates reveals the master explanation!");
      return;
    }
    const currentQuestion = lastQuestionPosed || "the current problem";
    requestSocrates("explain", `Give me the comprehensive, master step-by-step explanation for: "${currentQuestion}"`);
  };

  const handleResetSession = () => {
    setMessages([
      {
        sender: "tutor",
        text: "Greetings, scholar! I am ARK Socrates, your AI learning tutor. Unlike normal bots, I am NOT an answer engine—I am a thinking trainer. I teach by asking questions to help you understand topics deeply. What problem, concept, or homework topic are we solving step-by-step today?"
      }
    ]);
    setActiveStep(1);
    setHasAttempted(false);
    setHintsRequested(0);
    setLastQuestionPosed("");
    setErrorText(null);
  };

  // Filter historic attempts by current student
  const myAttempts = tutorAttempts.filter(att => att.studentId === currentUser?.id);

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 space-y-6 text-left shadow-xs">
      {/* Socrates Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800/80 pb-4">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-2xl bg-indigo-50 dark:bg-slate-950 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
            <Brain className="h-6 w-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-tight">
                ARK Socrates Tutor
              </h3>
              <span className="px-2 py-0.5 bg-indigo-100 dark:bg-indigo-950 font-mono text-[9px] font-bold text-indigo-705 dark:text-indigo-350 rounded-full uppercase tracking-wider">
                Socratic Method
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Active Subject Area: <strong>{activeSubject?.name}</strong>
            </p>
          </div>
        </div>

        {/* Subject Drawer Picker + Reset */}
        <div className="flex items-center gap-2">
          <select
            value={subjectId}
            onChange={(e) => {
              setSubjectId(e.target.value);
              handleResetSession();
            }}
            className="p-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-705 dark:text-slate-300 font-bold focus:outline-hidden"
          >
            {subjects.map(s => (
              <option key={s.id} value={s.id}>
                {s.code} • {s.name}
              </option>
            ))}
          </select>

          <button
            onClick={handleResetSession}
            title="Reload Socratic session"
            className="p-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-950 dark:hover:bg-slate-855 text-slate-500 rounded-xl text-xs font-bold cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Socratic Ladder Workflow Panel */}
      <div className="bg-slate-50/50 dark:bg-slate-950/20 rounded-2xl p-4 border border-slate-150 border-dotted grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-sans">
        
        {/* Step 1 */}
        <div className="flex items-center gap-2 min-w-0">
          <div className={`h-6 w-6 rounded-full flex items-center justify-center shrink-0 font-bold text-xs ${
            lastQuestionPosed ? "bg-emerald-505 bg-emerald-500 text-white" : "bg-indigo-105 bg-indigo-50 text-indigo-700"
          }`}>
            {lastQuestionPosed ? <CheckCircle className="h-4 w-4 text-white fill-emerald-500" /> : "1"}
          </div>
          <div className="min-w-0">
            <p className="font-bold text-slate-750 dark:text-slate-205 leading-none">Question</p>
            <p className="text-[10px] text-slate-400 mt-0.5 truncate">{lastQuestionPosed ? "Posed" : "Awaiting"}</p>
          </div>
        </div>

        {/* Step 2 */}
        <div className="flex items-center gap-2 min-w-0">
          <div className={`h-6 w-6 rounded-full flex items-center justify-center shrink-0 font-bold text-xs ${
            activeStep >= 2 ? "bg-emerald-500 text-white" : "bg-slate-100 dark:bg-slate-900 text-slate-400"
          }`}>
            {hintsRequested > 0 ? "✓" : "2"}
          </div>
          <div className="min-w-0">
            <p className="font-bold text-slate-700 dark:text-slate-300 leading-none">Conceptual Hint</p>
            <p className="text-[10px] text-slate-400 mt-0.5 truncate">{hintsRequested > 0 ? `${hintsRequested} Claimed` : "Locked"}</p>
          </div>
        </div>

        {/* Step 3 */}
        <div className="flex items-center gap-2 min-w-0">
          <div className={`h-6 w-6 rounded-full flex items-center justify-center shrink-0 font-bold text-xs ${
            hasAttempted ? "bg-emerald-500 text-white" : "bg-slate-100 dark:bg-slate-900 text-slate-400"
          }`}>
            {hasAttempted ? "✓" : "3"}
          </div>
          <div className="min-w-0">
            <p className="font-bold text-slate-700 dark:text-slate-300 leading-none">Student Attempt</p>
            <p className="text-[10px] text-slate-400 mt-0.5 truncate">{hasAttempted ? "Verified" : "Required"}</p>
          </div>
        </div>

        {/* Step 4 */}
        <div className="flex items-center gap-2 min-w-0">
          <div className={`h-6 w-6 rounded-full flex items-center justify-center shrink-0 font-bold text-xs ${
            activeStep === 4 ? "bg-emerald-500 text-white animate-pulse" : "bg-slate-100 dark:bg-slate-900 text-slate-400"
          }`}>
            {activeStep === 4 ? "✓" : <Lock className="h-3 w-3 text-slate-400" />}
          </div>
          <div className="min-w-0">
            <p className="font-bold text-slate-700 dark:text-slate-300 leading-none">Master Solution</p>
            <p className="text-[10px] text-slate-400 mt-0.5 truncate">{activeStep === 4 ? "Unlocked" : "Try first"}</p>
          </div>
        </div>

      </div>

      {/* Socratic Chat Scroll Workspace */}
      <div className="h-80 overflow-y-auto space-y-4 pr-1 bg-slate-50/50 dark:bg-slate-950/20 border border-slate-150 dark:border-slate-810 p-4 rounded-2xl">
        {messages.map((msg, index) => (
          <div key={index} className={`flex ${msg.sender === "tutor" ? "justify-start" : "justify-end"} items-start gap-2.5`}>
            {msg.sender === "tutor" && (
              <div className="h-8 w-8 rounded-full bg-indigo-50 dark:bg-slate-950 flex items-center justify-center font-bold text-xs text-indigo-700 shrink-0 mt-0.5">
                🎓
              </div>
            )}
            <div className={`p-3 rounded-2xl max-w-[85%] text-xs sm:text-sm text-left leading-relaxed ${
              msg.sender === "tutor"
                ? "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-805 dark:text-slate-200"
                : "bg-indigo-600 text-white font-medium shadow-2xs"
            }`}>
              <span className="text-[9px] font-mono block opacity-50 uppercase tracking-wide mb-1 font-bold">
                {msg.sender === "tutor" ? "ARK Socrates" : "Scholar student"}
              </span>
              <p className="whitespace-pre-wrap">{msg.text}</p>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start items-start gap-2.5 animate-pulse">
            <div className="h-8 w-8 rounded-full bg-indigo-55 bg-indigo-50 flex items-center justify-center text-xs text-indigo-750">
              🎓
            </div>
            <div className="p-3 bg-white dark:bg-slate-905 border border-slate-200 dark:border-slate-810 rounded-2xl max-w-[80%] flex items-center gap-2">
              <RefreshCw className="h-3.5 w-3.5 text-indigo-650 animate-spin" />
              <span className="text-xs font-mono text-slate-400 font-medium">Socrates is formulating a guiding question...</span>
            </div>
          </div>
        )}

        {errorText && (
          <div className="p-3.5 bg-rose-50 border border-rose-150 rounded-xl text-xs text-rose-700 font-medium">
            ⚠️ {errorText}
          </div>
        )}
      </div>

      {/* Ladder Helpers Buttons & Send Form */}
      <div className="space-y-3">
        {/* Quick Socratic Aids */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleRequestHint}
            disabled={loading || !lastQuestionPosed}
            className="px-3.5 py-2 bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/20 dark:hover:bg-amber-900/40 text-amber-805 dark:text-amber-400 border border-amber-250 border-opacity-40 rounded-xl text-xs font-bold cursor-pointer transition-all flex items-center gap-1.5 disabled:opacity-50"
          >
            <Lightbulb className="h-3.5 w-3.5 text-amber-500" /> Request Step-by-Step Hint
          </button>

          <button
            onClick={handleRequestExplanation}
            disabled={loading || !lastQuestionPosed}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all flex items-center gap-1.5 disabled:opacity-50 ${
              hasAttempted
                ? "bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950 text-indigo-705 border border-indigo-200"
                : "bg-slate-100 dark:bg-slate-950 text-slate-400 cursor-not-allowed border border-dashed border-slate-200 dark:border-slate-800"
            }`}
          >
            {hasAttempted ? <Unlock className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />} Master Explanation
          </button>
        </div>

        {/* User prompt form */}
        <form onSubmit={handleSendMessage} className="flex items-center gap-2 pt-1">
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            disabled={loading}
            placeholder={
              !lastQuestionPosed 
                ? "Enter your question, mathematical expression, or topic..." 
                : activeStep === 2 
                ? "Socrates is waiting for your attempt... Write your answer here!"
                : "Type your query or answer attempt..."
            }
            className="flex-grow p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl text-xs focus:outline-hidden text-slate-805 dark:text-slate-100 placeholder-slate-400"
          />

          <button
            type="submit"
            disabled={loading || !chatInput.trim()}
            className="p-3 bg-indigo-650 hover:bg-indigo-750 disabled:bg-slate-100 dark:disabled:bg-slate-800 text-white rounded-xl transition-all cursor-pointer font-bold shrink-0"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>

        <p className="text-[10px] text-slate-400 leading-tight">
          💡 <strong>Style Guide:</strong> Double-click text inputs to formulate equation steps. Under Socratic mode, your response is captured in your <strong>attempts scorecard</strong>.
        </p>
      </div>

      {/* Socratic Attempts Tracker Dashboard (Scorecard) */}
      <div className="border-t border-slate-100 dark:border-slate-800/80 pt-5 space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-black uppercase text-slate-800 dark:text-slate-202 flex items-center gap-1.5">
            <Trophy className="h-4 w-4 text-emerald-500" /> Scholar Thinking Logbook
          </h4>
          <span className="text-[10px] font-mono text-slate-400">
            Attempts Logged: <strong>{myAttempts.length} times</strong>
          </span>
        </div>

        {myAttempts.length === 0 ? (
          <div className="py-4 text-center bg-slate-50/55 dark:bg-slate-950/20 border border-dashed rounded-xl border-slate-200 text-[11px] text-slate-400">
            Submit your first attempt to solve Socrates' prompts to see statistics here!
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {myAttempts.slice(0, 4).map((att) => (
              <div 
                key={att.id}
                className="p-3 bg-slate-50/50 dark:bg-slate-950/30 border border-slate-100 dark:border-slate-850 rounded-xl text-left font-sans flex items-start gap-2"
              >
                <div className="h-4 w-4 rounded-full bg-emerald-500 flex items-center justify-center text-[8px] text-white font-black shrink-0 mt-0.5">
                  ✓
                </div>
                <div className="min-w-0">
                  <span className="text-[9px] font-mono font-bold uppercase text-slate-400 bg-slate-100 dark:bg-slate-850 px-1.5 py-0.5 rounded">
                    {(att.subjectName || "").split(" ")[0]}
                  </span>
                  <p className="text-[11px] font-bold text-slate-700 dark:text-slate-250 truncate mt-1">
                    "{att.questionAsked}"
                  </p>
                  <p className="text-[10px] text-slate-500 mt-0.5 truncate italic">
                    My Try: "{att.studentAttempt}"
                  </p>
                  <div className="flex items-center gap-2 text-[9px] text-slate-400 mt-1 font-mono">
                    <span>💡 Hints: {att.hintsRequested}</span>
                    <span>•</span>
                    <span>Clock: {new Date(att.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
