import React, { useState } from "react";
import { useApp } from "../AppContext";
import { 
  Award, 
  Calendar, 
  Clock, 
  CheckSquare, 
  Square, 
  Plus, 
  BookOpen, 
  AlertTriangle, 
  TrendingUp, 
  Compass, 
  CheckCircle, 
  PlusCircle, 
  HelpCircle,
  TrendingDown,
  Trash2
} from "lucide-react";
import { Exam } from "../types";

export const ExamTracker: React.FC = () => {
  const { 
    exams, 
    addExam, 
    toggleExamChecklistItem, 
    addExamChecklistItem, 
    deleteExam,
    subjects,
    triggerPushSimulation 
  } = useApp();

  // Active expanded exam to detail its checklist
  const [expandedExamId, setExpandedExamId] = useState<string | null>("exm-1");

  // Inline forms state
  const [newChecklistText, setNewChecklistText] = useState("");
  const [showAddExamForm, setShowAddExamForm] = useState(false);

  // New exam form fields
  const [examTitle, setExamTitle] = useState("");
  const [examSubjectId, setExamSubjectId] = useState("");
  const [examDate, setExamDate] = useState("2026-06-18");
  const [examTime, setExamTime] = useState("09:00 AM");

  // Manual strength topic ratings (self assessment checklist stored locally as simple state)
  const [strengthTopics, setStrengthTopics] = useState([
    { id: "str-1", subjectName: "AP Biology", topic: "Cellular Respiration & Krebs", level: "strong" },
    { id: "str-2", subjectName: "Advanced Calculus BC", topic: "Integration by Parts", level: "strong" },
    { id: "str-3", subjectName: "AP Physics", topic: "Rotational Inertia Formulas", level: "medium" },
    { id: "str-4", subjectName: "Organic Chemistry", topic: "Aromatic Ring Reactions", level: "weak" },
    { id: "str-5", subjectName: "AP World History", topic: "Industrial Revolution Triggers", level: "weak" }
  ]);
  const [newTopicSubj, setNewTopicSubj] = useState("AP Biology");
  const [newTopicText, setNewTopicText] = useState("");
  const [newTopicLevel, setNewTopicLevel] = useState<"strong" | "medium" | "weak">("strong");

  const handleAddTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopicText.trim()) return;
    const newTopic = {
      id: "topic-" + Date.now(),
      subjectName: newTopicSubj,
      topic: newTopicText,
      level: newTopicLevel
    };
    setStrengthTopics((prev) => [...prev, newTopic]);
    setNewTopicText("");
    triggerPushSimulation("🧠 Topic Matrix Updated", `Logged "${newTopicText}" to revision dashboard.`);
  };

  const handleDeleteTopic = (id: string) => {
    setStrengthTopics((prev) => prev.filter((t) => t.id !== id));
  };

  const handleCreateExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!examTitle.trim() || !examSubjectId) {
      triggerPushSimulation("⚠️ Missing Elements", "Please provide an Exam Title and link a Subject Course.");
      return;
    }
    addExam({
      title: examTitle,
      subjectId: examSubjectId,
      date: examDate,
      time: examTime,
      checklist: [
        { id: "chk-init-1", text: "Read master reference notes chapter summary", done: false },
        { id: "chk-init-2", text: "Practice 3 past paper question sheets", done: false },
        { id: "chk-init-3", text: "Review key terminology flashcards", done: false }
      ]
    });
    setExamTitle("");
    setShowAddExamForm(false);
  };

  const handleAddCheckItem = (e: React.FormEvent, examId: string) => {
    e.preventDefault();
    if (!newChecklistText.trim()) return;
    addExamChecklistItem(examId, newChecklistText);
    setNewChecklistText("");
    triggerPushSimulation("📌 Checkpoint Added", "New syllabus item attached to exam checklist.");
  };

  // Date calculation formula for countdowns
  const getDaysRemaining = (examDateStr: string) => {
    const target = new Date(examDateStr);
    const cursor = new Date(2026, 5, 14); // current fixed school day (June 14, 2026)
    const diffTime = target.getTime() - cursor.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <div className="space-y-6" id="exam-tracker-component">
      
      {/* 1. EXAM INTRO BANNER AND PROGRESS BAR */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[2.5rem] p-6 text-left shadow-2xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="text-[10px] font-mono font-black uppercase text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 px-2.5 py-1 rounded inline-block">
              Exam Timetable & Syllabus Index
            </div>
            <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight mt-2 leading-none">
              Exam Center & Analytics
            </h1>
            <p className="text-xs text-slate-450 dark:text-slate-400">
              Track revision progress checklists, test timetables, and monitor syllabus subject proficiency.
            </p>
          </div>

          <button 
            onClick={() => setShowAddExamForm(!showAddExamForm)}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-750 text-white font-heavy text-xs rounded-2xl cursor-pointer shadow-xs transition-colors shrink-0 self-start md:self-center"
          >
            {showAddExamForm ? "Hide Exam Form" : "Schedule New Exam"}
          </button>
        </div>

        {/* Add Exam custom slide-down form */}
        {showAddExamForm && (
          <div className="mt-6 p-5 border border-slate-200 dark:border-slate-800 rounded-3xl bg-slate-50/50 dark:bg-slate-950/40 animate-in slide-in-from-top-4 duration-200">
            <h3 className="text-sm font-bold text-slate-850 dark:text-white mb-3">Add Custom Syllabus Exam</h3>
            <form onSubmit={handleCreateExam} className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-sans">
              <div>
                <label className="block text-slate-500 font-semibold mb-1">Exam Term Topic</label>
                <input 
                  type="text" 
                  value={examTitle}
                  onChange={(e) => setExamTitle(e.target.value)}
                  placeholder="e.g. Midterm Unit 3-4"
                  className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-500 font-semibold mb-1">Link Subject Course</label>
                <select 
                  value={examSubjectId}
                  onChange={(e) => setExamSubjectId(e.target.value)}
                  className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl"
                  required
                >
                  <option value="">Choose Course...</option>
                  {subjects.map(sub => (
                    <option key={sub.id} value={sub.id}>{sub.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-500 font-semibold mb-1">Date</label>
                <input 
                  type="date" 
                  value={examDate}
                  onChange={(e) => setExamDate(e.target.value)}
                  className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-[11px]"
                  required
                />
              </div>

              <div className="flex items-end gap-2">
                <div className="flex-grow">
                  <label className="block text-slate-500 font-semibold mb-1">Time</label>
                  <input 
                    type="text" 
                    value={examTime}
                    onChange={(e) => setExamTime(e.target.value)}
                    placeholder="10:00 AM"
                    className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl"
                  />
                </div>
                <button 
                  type="submit"
                  className="p-2 py-2.5 bg-indigo-600 hover:bg-indigo-7550 text-white rounded-xl font-bold cursor-pointer"
                >
                  Register
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* 2. SPLIT LAYOUT: TIMETABLE & DETAILED CHECKLISTS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* TIMETABLE INDEX (COL 5) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex justify-between items-center text-left">
            <h3 className="text-sm font-black uppercase tracking-wider text-slate-400 font-mono">
              Exam Deadlines Timetable
            </h3>
            <span className="text-[10px] font-mono text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
              Active schedule
            </span>
          </div>

          <div className="space-y-3.5">
            {exams.map((ex) => {
              const correlatedSub = subjects.find(s => s.id === ex.subjectId);
              const remaining = getDaysRemaining(ex.date);
              const isSelected = expandedExamId === ex.id;
              
              // Calculate checklist progress percentage
              const doneCount = ex.checklist.filter(c => c.done).length;
              const progressPct = ex.checklist.length > 0 ? Math.round((doneCount / ex.checklist.length) * 100) : 0;

              return (
                <div 
                  key={ex.id}
                  onClick={() => setExpandedExamId(ex.id)}
                  className={`p-4 border text-left rounded-3xl transition-all cursor-pointer relative group ${
                    isSelected 
                      ? "bg-white dark:bg-slate-900 border-indigo-500 ring-1 ring-indigo-550/30 shadow-md" 
                      : "bg-slate-50/50 dark:bg-slate-950/40 border-slate-150-10 hover:border-slate-300 hover:bg-white"
                  }`}
                >
                  {/* Subject stripe */}
                  {correlatedSub && (
                    <span className={`text-[9px] font-mono tracking-widest font-bold uppercase text-${correlatedSub.color}-600 bg-${correlatedSub.color}-50 dark:bg-${correlatedSub.color}-950/30 px-2 py-0.5 rounded border border-${correlatedSub.color}-100 dark:border-transparent`}>
                      {correlatedSub.code} • {correlatedSub.name}
                    </span>
                  )}

                  <div className="flex justify-between items-start mt-2">
                    <h4 className="text-xs font-black text-slate-900 dark:text-white group-hover:text-indigo-650 transition-colors">
                      {ex.title}
                    </h4>

                    {/* Countdown indicator tag */}
                    <span className={`text-[10px] font-bold font-mono px-2 py-0.5 rounded-lg ${
                      remaining <= 3 
                        ? "bg-rose-50 text-rose-600 dark:bg-rose-950/30 dark:text-rose-400" 
                        : "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/30 dark:text-indigo-400"
                    }`}>
                      {remaining === 0 ? "Today" : remaining === 1 ? "Tomorrow" : `${remaining} Days Left`}
                    </span>
                  </div>

                  <div className="flex gap-4 text-[10px] text-slate-400 font-mono mt-2">
                    <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {ex.date}</span>
                    <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {ex.time}</span>
                  </div>

                  {/* Checklist progress bar mini */}
                  <div className="mt-4 space-y-1">
                    <div className="flex justify-between text-[8px] font-mono text-slate-400 font-bold">
                      <span>Preparation Checklist</span>
                      <span>{progressPct}% ({doneCount}/{ex.checklist.length})</span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-850 h-1.5 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-350 ${
                          progressPct === 100 ? "bg-emerald-500" : "bg-indigo-500"
                        }`}
                        style={{ width: `${progressPct}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Absolute Delete Button */}
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteExam(ex.id);
                      triggerPushSimulation("Alert Action", "Deleted exam block.");
                    }}
                    className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-md transition-opacity"
                    title="Remove Exam Block"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* REVISION CHECKLIST DISPLAY FOR EXPANDED EXAM (COL 7) */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-[2.5rem] space-y-4 shadow-3xs text-left">
          {(() => {
            const currentEx = exams.find(e => e.id === expandedExamId) || exams[0];
            if (!currentEx) {
              return (
                <div className="py-24 text-center text-slate-400">
                  <HelpCircle className="h-8 w-8 mx-auto opacity-30" />
                  <p className="text-xs font-semibold mt-3">No exam schedules selected</p>
                </div>
              );
            }

            const activeSub = subjects.find(s => s.id === currentEx.subjectId);

            return (
              <div className="space-y-4 font-sans">
                {/* Header detail info */}
                <div className="flex justify-between items-start border-b border-slate-100 dark:border-slate-850 pb-3">
                  <div>
                    <span className="text-[9px] font-mono uppercase bg-slate-50 dark:bg-slate-950 border text-slate-450 px-2 py-0.5 rounded">
                      Detailed Syllabus Checklist
                    </span>
                    <h3 className="text-base font-black text-slate-850 dark:text-white mt-2">
                      Checklist: {currentEx.title}
                    </h3>
                    <p className="text-xs text-slate-450">
                      Topic checkpoints for {activeSub?.name || "General study"}. Tick tasks as you master each chapter.
                    </p>
                  </div>

                  <span className="text-[10px] font-mono bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-bold px-2 py-1 rounded">
                    {currentEx.checklist.filter(c => !c.done).length} Checkpoints Left
                  </span>
                </div>

                {/* Checklist quick element adder line */}
                <form 
                  onSubmit={(e) => handleAddCheckItem(e, currentEx.id)} 
                  className="flex gap-2.5"
                >
                  <input 
                    type="text" 
                    value={newChecklistText}
                    onChange={(e) => setNewChecklistText(e.target.value)}
                    placeholder="e.g. Master stoichiometry problems, rewrite formulas summary..."
                    className="flex-grow p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs text-slate-900 dark:text-white focus:outline-hidden"
                    required
                  />
                  <button 
                    type="submit"
                    className="px-4 bg-indigo-650 hover:bg-indigo-750 text-white rounded-2xl flex items-center justify-center transition-all shadow-xs cursor-pointer font-bold text-xs"
                  >
                    Add Task
                  </button>
                </form>

                <hr className="border-slate-100 dark:border-slate-850" />

                {/* Interactive checks space */}
                <div className="space-y-2.5 max-h-64 overflow-y-auto no-scrollbar pt-1">
                  {currentEx.checklist.length === 0 ? (
                    <div className="text-center py-6 text-slate-400">
                      <p className="text-xs">No preparations checklist elements present.</p>
                    </div>
                  ) : (
                    currentEx.checklist.map((item) => (
                      <div 
                        key={item.id}
                        onClick={() => toggleExamChecklistItem(currentEx.id, item.id)}
                        className={`p-3 border rounded-2xl flex items-center gap-3 transition-all cursor-pointer ${
                          item.done 
                            ? "bg-slate-50 dark:bg-slate-950/40 border-slate-150 text-slate-400" 
                            : "bg-white dark:bg-slate-910 border-slate-200/70 hover:bg-slate-50/50 hover:border-slate-300"
                        }`}
                      >
                        <button className="text-indigo-650 hover:scale-115 transition-transform shrink-0">
                          {item.done ? (
                            <CheckSquare className="h-5 w-5 text-indigo-500 fill-indigo-50" />
                          ) : (
                            <Square className="h-5 w-5 text-slate-350" />
                          )}
                        </button>
                        <span className={`text-xs font-semibold text-left transition-all ${
                          item.done ? "line-through text-slate-400" : "text-slate-850 dark:text-slate-200"
                        }`}>
                          {item.text}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })()}
        </div>
      </div>

      {/* 3. SYLLABUS STRENGTHS MATRIX & ANALYTICS DASHBOARD */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-[2.5rem] shadow-3xs text-left" id="strengths-matrix-dashboard">
        
        <div className="border-b border-slate-100 dark:border-slate-850 pb-3">
          <h3 className="text-base font-black text-slate-905 dark:text-white flex items-center gap-2">
            <Compass className="h-5 w-5 text-indigo-550" /> Revision Dashboard & Syllabus Proficiency
          </h3>
          <p className="text-xs text-slate-450 block">Assess chapter strength ratings manually to highlight weak curriculum parts that demand study.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-4 items-stretch">
          
          {/* List/Table of self-assessed strength topics (col-8) */}
          <div className="lg:col-span-8 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              
              {/* Strong Column */}
              <div className="bg-emerald-50/30 dark:bg-emerald-950/10 border border-emerald-100 dark:border-emerald-900/10 p-4 rounded-3xl space-y-3">
                <span className="text-[10px] font-mono uppercase bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 font-bold px-2 py-0.5 rounded flex items-center gap-1">
                  <CheckCircle className="h-3.5 w-3.5" /> strong chapters
                </span>
                <div className="space-y-2">
                  {strengthTopics.filter(t => t.level === "strong").map((t) => (
                    <div key={t.id} className="p-2.5 bg-white dark:bg-slate-910 border border-slate-100 dark:border-slate-800 rounded-xl relative group text-left">
                      <p className="text-[8px] font-mono text-slate-400 uppercase font-semibold">{t.subjectName}</p>
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-0.5">{t.topic}</p>
                      <button 
                        onClick={() => handleDeleteTopic(t.id)}
                        className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 hover:text-red-500 text-slate-400 transition-opacity"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Medium Column */}
              <div className="bg-amber-50/20 dark:bg-amber-950/10 border border-amber-100 dark:border-amber-900/10 p-4 rounded-3xl space-y-3">
                <span className="text-[10px] font-mono uppercase bg-amber-50 dark:bg-amber-950 text-amber-750 dark:text-amber-400 font-bold px-2 py-0.5 rounded flex items-center gap-1">
                  <TrendingUp className="h-3.5 w-3.5" /> medium mastery
                </span>
                <div className="space-y-2">
                  {strengthTopics.filter(t => t.level === "medium").map((t) => (
                    <div key={t.id} className="p-2.5 bg-white dark:bg-slate-910 border border-slate-100 dark:border-slate-800 rounded-xl relative group text-left">
                      <p className="text-[8px] font-mono text-slate-400 uppercase font-semibold">{t.subjectName}</p>
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-0.5">{t.topic}</p>
                      <button 
                        onClick={() => handleDeleteTopic(t.id)}
                        className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 hover:text-red-500 text-slate-400 transition-opacity"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Weak / Revision Due Column */}
              <div className="bg-rose-50/30 dark:bg-rose-950/10 border border-rose-100 dark:border-rose-900/10 p-4 rounded-3xl space-y-3">
                <span className="text-[10px] font-mono uppercase bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-400 font-bold px-2 py-0.5 rounded flex items-center gap-1">
                  <AlertTriangle className="h-3.5 w-3.5" /> weak nomenclature
                </span>
                <div className="space-y-2">
                  {strengthTopics.filter(t => t.level === "weak").map((t) => (
                    <div key={t.id} className="p-2.5 bg-white dark:bg-slate-910 border border-slate-100 dark:border-slate-850 rounded-xl relative group text-left ring-1 ring-rose-350/20">
                      <p className="text-[8px] font-mono text-slate-400 uppercase font-semibold">{t.subjectName}</p>
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-0.5">{t.topic}</p>
                      <button 
                        onClick={() => handleDeleteTopic(t.id)}
                        className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 hover:text-red-500 text-slate-400 transition-opacity"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>

          {/* Form to submit a new topic rating (col-4) */}
          <div className="lg:col-span-4 bg-slate-50 dark:bg-slate-950 p-5 rounded-3xl border border-slate-200/50 dark:border-slate-800 flex flex-col justify-between">
            <h4 className="text-xs font-black uppercase text-slate-500 font-mono tracking-wider">Log Mastery Assessment</h4>
            
            <form onSubmit={handleAddTopic} className="space-y-3.5 text-xs font-sans mt-3">
              <div>
                <label className="block text-slate-500 font-semibold mb-1">Subject</label>
                <select 
                  value={newTopicSubj}
                  onChange={(e) => setNewTopicSubj(e.target.value)}
                  className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl"
                >
                  <option value="AP Biology">AP Biology</option>
                  <option value="Advanced Calculus BC">Advanced Calculus BC</option>
                  <option value="AP Physics">AP Physics</option>
                  <option value="Organic Chemistry">Organic Chemistry</option>
                  <option value="AP World History">AP World History</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-500 font-semibold mb-1">Chapter Concept Name</label>
                <input 
                  type="text" 
                  value={newTopicText}
                  onChange={(e) => setNewTopicText(e.target.value)}
                  placeholder="e.g. Krebs cycle metabolic intermediates"
                  className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-500 font-semibold mb-1">Mastery Segment</label>
                <select 
                  value={newTopicLevel}
                  onChange={(e) => setNewTopicLevel(e.target.value as any)}
                  className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 rounded-xl"
                >
                  <option value="strong">✨ I master this completely (Strong)</option>
                  <option value="medium">⚡ Intermediate practice needed (Medium)</option>
                  <option value="weak">⚠️ High Risk / Review Due (Weak)</option>
                </select>
              </div>

              <button 
                type="submit"
                className="w-full py-2 bg-indigo-650 hover:bg-indigo-750 text-white rounded-xl font-bold cursor-pointer transition-all"
              >
                Log to Strengths Matrix
              </button>
            </form>
          </div>

        </div>

      </div>

    </div>
  );
};
