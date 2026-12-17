import React, { useState } from "react";
import { useApp } from "../AppContext";
import { 
  BookOpen, 
  Plus, 
  RotateCw, 
  ChevronLeft, 
  ChevronRight, 
  Trash2,
  Sparkles,
  HelpCircle,
  ThumbsUp,
  Award,
  Calendar,
  Layers,
  ThumbsDown,
  Activity
} from "lucide-react";
import { Flashcard } from "../types";

export const FlashcardDeck: React.FC = () => {
  const { 
    flashcards, 
    addFlashcard, 
    reviewFlashcard, 
    deleteFlashcard, 
    subjects,
    currentUser,
    triggerPushSimulation 
  } = useApp();

  // Active review states
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>("all");
  const [activeCardIdx, setActiveCardIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [viewMode, setViewMode] = useState<"review" | "browse">("review");

  // Custom flashcard creator state
  const [showAddFC, setShowAddFC] = useState(false);
  const [newFCQuestion, setNewFCQuestion] = useState("");
  const [newFCAnswer, setNewFCAnswer] = useState("");
  const [newFCSubjectId, setNewFCSubjectId] = useState("");

  const handleCreateFlashcard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFCQuestion.trim() || !newFCAnswer.trim() || !newFCSubjectId) {
      triggerPushSimulation("⚠️ Missing Details", "Please provide a question, an answer, and assign a subject course.");
      return;
    }
    addFlashcard({
      question: newFCQuestion,
      answer: newFCAnswer,
      subjectId: newFCSubjectId
    });
    setNewFCQuestion("");
    setNewFCAnswer("");
    setShowAddFC(false);
  };

  // Filter cards based on subject
  const currentUTCDay = new Date(2026, 5, 14).toISOString().split("T")[0]; // School environment context (June 14, 2026)
  
  const filteredCards = flashcards.filter((fc) => {
    const subjMatch = selectedSubjectId === "all" || fc.subjectId === selectedSubjectId;
    return subjMatch;
  });

  // Highlight cards due for review (nextReviewDate <= June 14, 2026)
  const dueCards = filteredCards.filter((fc) => fc.nextReviewDate <= currentUTCDay);
  
  // Decide which file stack to rehearse
  const deckSource = dueCards.length > 0 ? dueCards : filteredCards;
  const activeFC: Flashcard | undefined = deckSource[activeCardIdx];

  const handleNextFC = () => {
    setIsFlipped(false);
    if (activeCardIdx < deckSource.length - 1) {
      setActiveCardIdx((idx) => idx + 1);
    } else {
      setActiveCardIdx(0); // circular loop
    }
  };

  const handlePrevFC = () => {
    setIsFlipped(false);
    if (activeCardIdx > 0) {
      setActiveCardIdx((idx) => idx - 1);
    } else {
      setActiveCardIdx(deckSource.length - 1);
    }
  };

  // Handle active SM-2 recall rating submit
  const handleRateRecall = (score: number) => {
    if (!activeFC) return;
    reviewFlashcard(activeFC.id, score);
    setIsFlipped(false);
    
    // Automatically advance next
    if (deckSource.length > 1) {
      handleNextFC();
    }
    triggerPushSimulation("📋 Recall Synced", "Calculated next Spaced Repetition intervals via SM-2.");
  };

  return (
    <div className="space-y-6" id="flashcard-deck-component">
      
      {/* 1. HERO DESK BAR BANNER */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[2.5rem] p-6 text-left shadow-2xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="text-[10px] font-mono font-black uppercase text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 px-2.5 py-1 rounded inline-block">
              Spaced Repetition Cue Cards
            </div>
            <h1 className="text-3xl font-black text-slate-900 dark:text-white mt-2 leading-none">
              Cognitive Active-Recall Deck
            </h1>
            <p className="text-xs text-slate-450 dark:text-slate-400">
              Flip through card piles, test conceptual memorization, and rate difficulty. Cards will schedule dynamically using the standard SM-2 algorithm.
            </p>
          </div>

          <div className="flex gap-2.5 self-start md:self-center">
            {/* View switcher browsable cards list vs interactive quiz deck swiper */}
            <div className="flex bg-slate-100 dark:bg-slate-950 p-1 rounded-xl shrink-0 font-sans">
              <button
                onClick={() => { setViewMode("review"); setIsFlipped(false); setActiveCardIdx(0); }}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold leading-none capitalize transition-all cursor-pointer ${
                  viewMode === "review" 
                    ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs" 
                    : "text-slate-450 dark:text-slate-450 hover:text-slate-700"
                }`}
              >
                Rehearse Review
              </button>
              <button
                onClick={() => setViewMode("browse")}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold leading-none capitalize transition-all cursor-pointer ${
                  viewMode === "browse" 
                    ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs" 
                    : "text-slate-450 dark:text-slate-450 hover:text-slate-700"
                }`}
              >
                Catalog list
              </button>
            </div>

            <button 
              onClick={() => setShowAddFC(true)}
              className="flex items-center gap-1 px-4 py-2 bg-indigo-600 hover:bg-indigo-750 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Add Card
            </button>
          </div>
        </div>

        {/* Sync Filters board */}
        <div className="flex flex-wrap items-center gap-4 bg-slate-50 dark:bg-slate-950/40 p-3.5 border border-slate-150 dark:border-slate-800 rounded-2xl text-xs mt-6 text-left">
          <span className="font-mono text-[10px] text-slate-400 font-bold uppercase tracking-widest flex items-center gap-1">
            <Layers className="h-3 w-3 text-indigo-505" /> Choose Deck Subject:
          </span>
          <select 
            value={selectedSubjectId}
            onChange={(e) => { setSelectedSubjectId(e.target.value); setActiveCardIdx(0); setIsFlipped(false); }}
            className="p-1.5 rounded-xl border border-slate-20 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:outline-hidden"
          >
            <option value="all">Display All Folders ({flashcards.length})</option>
            {subjects.map(s => (
              <option key={s.id} value={s.id}>{s.name} ({flashcards.filter(f => f.subjectId === s.id).length})</option>
            ))}
          </select>

          {/* Counts Due tag */}
          <div className="sm:ml-auto flex items-center gap-2">
            <span className="text-[10px] bg-amber-50 dark:bg-amber-950/30 border border-amber-200 text-amber-700 dark:text-amber-400 px-2 py-0.5 rounded-full font-mono font-bold">
              ⚡ {flashcards.filter(f => f.nextReviewDate <= currentUTCDay).length} Spaced Repetition Due Today
            </span>
          </div>
        </div>
      </div>

      {/* 2. ADD FLASHCARD DIALOG MODAL */}
      {showAddFC && (
        <div className="fixed inset-0 bg-slate-950/40 z-50 flex items-center justify-center p-4 backdrop-blur-xs font-sans">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl w-full max-w-md shadow-2xl text-left scale-100 animate-in fade-in zoom-in-95 duration-200">
            <h2 className="text-lg font-black text-slate-905 dark:text-white tracking-tight">Draft New Rehearsal Card</h2>
            <p className="text-xs text-slate-400 mb-4">Introduce a question and answer card to reinforce conceptual memorization.</p>
            
            <form onSubmit={handleCreateFlashcard} className="space-y-4 text-xs font-sans">
              <div>
                <label className="block text-slate-500 font-bold mb-1">Link Subject Course Link *</label>
                <select 
                  value={newFCSubjectId}
                  onChange={(e) => setNewFCSubjectId(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl"
                  required
                >
                  <option value="">Link Subject...</option>
                  {subjects.map(s => (
                    <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-500 font-bold mb-1">Front: Question/Cue Prompt *</label>
                <textarea 
                  value={newFCQuestion}
                  onChange={(e) => setNewFCQuestion(e.target.value)}
                  placeholder="e.g. What are the inputs and outputs of glycolysis?"
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl h-20 resize-none font-sans"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-500 font-bold mb-1">Back: Answer Key explanation *</label>
                <textarea 
                  value={newFCAnswer}
                  onChange={(e) => setNewFCAnswer(e.target.value)}
                  placeholder="e.g. Glycolysis inputs 1 Glucose, outputs 2 Pyruvates, 2 NADH and 2 net ATPs."
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl h-24 resize-none font-sans"
                  required
                />
              </div>

              <div className="flex gap-3 justify-end pt-2">
                <button 
                  type="button" 
                  onClick={() => setShowAddFC(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-650 dark:text-slate-350 rounded-xl font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-750 text-white rounded-xl font-bold cursor-pointer"
                >
                  Attach Cue Card
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. INTERACTIVE REVIEW MODE SWIPER ENGINE */}
      {viewMode === "review" ? (
        <div className="max-w-xl mx-auto space-y-6">
          
          {deckSource.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 py-20 p-8 rounded-[2.5rem] shadow-3xs text-center font-sans space-y-3">
              <Sparkles className="h-10 w-10 text-emerald-500 mx-auto animate-bounce" />
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Active Recall Complete!</h3>
              <p className="text-xs text-slate-450">
                Incredible study! No flashcards are due for review in this deck folder today. Create additional cards to test.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              
              {/* Floating review count metadata */}
              <div className="flex justify-between items-center text-xs font-sans font-bold px-2">
                <span className="text-slate-450">
                  {dueCards.length > 0 ? "⚠️ REVIEWING DUE CUE CARDS" : "🔍 DISPLAYING ALL CARDS IN ROTATION"}
                </span>

                <span className="text-indigo-600 dark:text-indigo-400 font-mono">
                  Card {activeCardIdx + 1} of {deckSource.length}
                </span>
              </div>

              {/* 3D ROTATABLE CARD CONTAINER */}
              <div 
                onClick={() => setIsFlipped(!isFlipped)}
                style={{ perspective: "1000px" }}
                className="w-full h-80 rounded-[2.5rem] cursor-pointer relative group transition-all"
              >
                <div 
                  style={{ 
                    transformStyle: "preserve-3d",
                    transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)"
                  }}
                  className="w-full h-full duration-700 relative shadow-md rounded-[2.5rem] border border-slate-205 dark:border-slate-800/80"
                >
                  
                  {/* CARD FRONT PANEL */}
                  <div 
                    style={{ backfaceVisibility: "hidden" }}
                    className="absolute inset-0 bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] flex flex-col justify-between text-center select-none"
                  >
                    <div className="flex justify-between items-center text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest">
                      <span>Question Core</span>
                      <span>Click to flip</span>
                    </div>

                    <div className="my-auto space-y-3">
                      <p className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white leading-snug px-3 font-sans">
                        {activeFC?.question}
                      </p>
                    </div>

                    {/* Meta stats banner */}
                    <div className="flex justify-center items-center gap-4 text-[9px] font-mono text-slate-400 pt-3 border-t border-slate-50 dark:border-slate-850">
                      <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> Due: {activeFC?.nextReviewDate}</span>
                      <span>Ease Factor: {activeFC?.easeFactor.toFixed(2)}</span>
                    </div>
                  </div>

                  {/* CARD BACK PANEL (FLIPPED) */}
                  <div 
                    style={{ 
                      backfaceVisibility: "hidden",
                      transform: "rotateY(180deg)" 
                    }}
                    className="absolute inset-0 bg-slate-950 dark:bg-slate-9000 text-white p-8 rounded-[2.5rem] flex flex-col justify-between text-center select-none border border-slate-800"
                  >
                    <div className="flex justify-between items-center text-[9px] font-mono font-bold text-slate-450 uppercase tracking-widest">
                      <span>ANSWER SHEET REVEALED</span>
                      <span>Subject checklist</span>
                    </div>

                    <div className="my-auto space-y-3 px-3">
                      <p className="text-sm font-semibold leading-relaxed text-slate-100 font-sans">
                        {activeFC?.answer}
                      </p>
                    </div>

                    <div className="text-[10px] text-indigo-400 font-mono pt-3 border-t border-slate-900">
                      Click anywhere to restore Front View
                    </div>
                  </div>

                </div>
              </div>

              {/* CARD FLIP CONTROLLERS AND RATINGS */}
              <div className="space-y-4">
                
                {/* 3D Rotate help tip */}
                <div className="flex items-center justify-between gap-4 font-sans text-xs">
                  <button 
                    onClick={handlePrevFC}
                    className="flex items-center gap-1 text-slate-450 hover:text-slate-850 font-bold"
                  >
                    <ChevronLeft className="h-4 w-4" /> Previous
                  </button>

                  <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1 animate-pulse"><RotateCw className="h-3.5 w-3.5" /> Tap Card to Reveal Answer Key</span>

                  <button 
                    onClick={handleNextFC}
                    className="flex items-center gap-1 text-slate-450 hover:text-slate-850 font-bold"
                  >
                    Next <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                {/* SM-2 RECALL MULTI-SCORE ACTION RATINGS (ONLY ACCESSED ON FLIPPED) */}
                {isFlipped && (
                  <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 p-4 rounded-3xl text-left space-y-3 animate-in fade-in zoom-in-95 duration-300 font-sans shadow-xs">
                    <span className="text-[10px] font-mono uppercase bg-slate-50 dark:bg-slate-950 px-2 py-0.5 rounded font-bold text-slate-450 block text-center">
                      Rate your active retrieval performance (SM-2 Algorithm scheduler)
                    </span>
                    
                    <div className="grid grid-cols-5 gap-2 text-center text-xs font-bold leading-tight">
                      <button 
                        onClick={() => handleRateRecall(1)}
                        className="p-2 py-3 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 rounded-xl transition-all cursor-pointer"
                      >
                        🔴 Forgot
                        <p className="text-[8px] font-mono opacity-75 mt-1 font-light">Repeat</p>
                      </button>

                      <button 
                        onClick={() => handleRateRecall(2)}
                        className="p-2 py-3 bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 rounded-xl transition-all cursor-pointer"
                      >
                        🟡 Hard
                        <p className="text-[8px] font-mono opacity-75 mt-1 font-light">Short cyl</p>
                      </button>

                      <button 
                        onClick={() => handleRateRecall(3)}
                        className="p-2 py-3 bg-sky-50 hover:bg-sky-100 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 rounded-xl transition-all cursor-pointer"
                      >
                        🟢 Decent
                        <p className="text-[8px] font-mono opacity-75 mt-1 font-light">Next space</p>
                      </button>

                      <button 
                        onClick={() => handleRateRecall(4)}
                        className="p-2 py-3 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 rounded-xl transition-all cursor-pointer"
                      >
                        🔵 Good
                        <p className="text-[8px] font-mono opacity-75 mt-1 font-light">Interval x1.8</p>
                      </button>

                      <button 
                        onClick={() => handleRateRecall(5)}
                        className="p-2 py-3 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 rounded-xl transition-all cursor-pointer"
                      >
                        ⭐ Perfect
                        <p className="text-[8px] font-mono opacity-75 mt-1 font-light">Interval x2.5</p>
                      </button>
                    </div>
                  </div>
                )}

              </div>

            </div>
          )}

        </div>
      ) : (
        /* FLAT CATALOG BROWSE MODE LIST */
        <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 p-6 rounded-[2.5rem] shadow-3xs text-left space-y-4">
          <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-850 pb-3">
            <h3 className="text-sm font-black uppercase tracking-wider text-slate-400 font-mono">
              Complete Flashcards Deck Catalog ({filteredCards.length} Cards)
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredCards.length === 0 ? (
              <div className="col-span-2 text-center py-12 text-slate-401">
                <p className="text-xs">No active recall cue cards in this subject stack.</p>
              </div>
            ) : (
              filteredCards.map((fc) => {
                const subRef = subjects.find(s => s.id === fc.subjectId);
                return (
                  <div 
                    key={fc.id}
                    className="p-4 border border-slate-150-10 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-950/40 rounded-3xl text-left block space-y-3 hover:shadow-xs relative"
                  >
                    <div className="flex items-center justify-between">
                      {subRef && (
                        <span className="text-[9px] font-mono uppercase bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-bold px-2 py-0.5 rounded">
                          {subRef.code}
                        </span>
                      )}
                      
                      <button 
                        onClick={() => {
                          deleteFlashcard(fc.id);
                          triggerPushSimulation("Alert Action", "Deleted cue card.");
                        }}
                        className="text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 p-1 rounded transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="space-y-1.5 font-sans">
                      <p className="text-xs font-black text-slate-900 dark:text-white">Q: {fc.question}</p>
                      <p className="text-[11px] text-slate-500 font-medium">A: {fc.answer}</p>
                    </div>

                    {/* Spacing statistics details */}
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-850 text-[9px] font-mono text-slate-400 flex justify-between items-center">
                      <span>Due: {fc.nextReviewDate}</span>
                      <span>Next Interval: {fc.intervalDays} day(s)</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

    </div>
  );
};
