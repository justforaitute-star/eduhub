import React, { useState, useEffect, useRef } from "react";
import { useApp } from "../AppContext";
import { 
  Timer, 
  Play, 
  Pause, 
  RotateCcw, 
  Zap, 
  Award, 
  PlusCircle, 
  CheckCircle2, 
  Circle, 
  Trash2, 
  Smile, 
  ChevronRight, 
  Target, 
  Flame, 
  Moon, 
  Sun, 
  Maximize2, 
  Minimize2, 
  Sparkles,
  Bookmark,
  Plus
} from "lucide-react";

interface CircularProgressRingProps {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  colorClass?: string;
}

const CircularProgressRing: React.FC<CircularProgressRingProps> = ({
  percentage,
  size = 36,
  strokeWidth = 3,
  colorClass = "text-indigo-600 dark:text-indigo-400"
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg className="transform -rotate-90" width={size} height={size}>
        {/* Background track */}
        <circle
          className="text-slate-100 dark:text-slate-800"
          stroke="currentColor"
          fill="transparent"
          strokeWidth={strokeWidth}
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
        {/* Active progress */}
        <circle
          className={`${colorClass} transition-all duration-500 ease-out`}
          stroke="currentColor"
          fill="transparent"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
      </svg>
      {/* Percentage Center Text */}
      <span className="absolute text-[8px] font-black font-mono text-slate-700 dark:text-slate-300">
        {percentage}%
      </span>
    </div>
  );
};

export const StudyPlanner: React.FC = () => {
  const { 
    todos, 
    addTodo, 
    toggleTodo, 
    deleteTodo,
    studySessions, 
    addStudySession, 
    toggleStudySession, 
    deleteStudySession,
    studyStreak, 
    pomodoroTimeLeft, 
    setPomodoroTimeLeft,
    pomodoroIsRunning, 
    setPomodoroIsRunning,
    logStudyTime,
    subjects,
    triggerPushSimulation 
  } = useApp();

  // Distraction-free immersive Focus Workspace state
  const [immersiveFocus, setImmersiveFocus] = useState(false);
  
  // Custom timer minutes input
  const [customMinutes, setCustomMinutes] = useState("25");

  // Goals logged today
  const [loggedMinutes, setLoggedMinutes] = useState(45); // Starter minutes logged today
  const dailyTarget = 65; 

  const [showManualLog, setShowManualLog] = useState(false);
  const [manualLogValue, setManualLogValue] = useState("30");

  // To-Do custom form state
  const [todoTitle, setTodoTitle] = useState("");
  const [todoCategory, setTodoCategory] = useState<"homework" | "personal" | "school">("homework");
  const [todoPriority, setTodoPriority] = useState<"high" | "medium" | "low">("medium");
  const [todoSubjectId, setTodoSubjectId] = useState("");

  // Study session scheduling state
  const [sessTitle, setSessTitle] = useState("");
  const [sessSubjectId, setSessSubjectId] = useState("");
  const [sessDuration, setSessDuration] = useState("45");
  const [sessDate, setSessDate] = useState("2026-06-15");

  // Timer interval reference
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Ticking effect using strict client-side hooks
  useEffect(() => {
    if (pomodoroIsRunning) {
      timerRef.current = setInterval(() => {
        setPomodoroTimeLeft((prev: number) => {
          if (prev <= 1) {
            setPomodoroIsRunning(false);
            if (timerRef.current) clearInterval(timerRef.current);
            
            // Reached completion!
            triggerPushSimulation(
              "⏰ Pomodoro Timer Expired!",
              "Sensational job! You've successfully completed your slotted study session."
            );
            logStudyTime(Number(customMinutes) || 25);
            setLoggedMinutes((m) => m + (Number(customMinutes) || 25));
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [pomodoroIsRunning]);

  // Handle Pomodoro presets
  const applyPreset = (minutes: number, label: string) => {
    setPomodoroIsRunning(false);
    setPomodoroTimeLeft(minutes * 60);
    setCustomMinutes(String(minutes));
    triggerPushSimulation("⏳ Mode Applied", `Timer preset for ${label} (${minutes} mins) activated.`);
  };

  const startStop = () => {
    setPomodoroIsRunning(!pomodoroIsRunning);
    triggerPushSimulation(
      !pomodoroIsRunning ? "⚡ Timer Started" : "⏸️ Timer Paused",
      !pomodoroIsRunning ? "Keep focus! Deep study interval ticking down." : "Revision interval paused temporarily."
    );
  };

  const handleReset = () => {
    setPomodoroIsRunning(false);
    setPomodoroTimeLeft(25 * 60);
    setCustomMinutes("25");
  };

  const handleCustomTimeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const mins = parseInt(customMinutes);
    if (isNaN(mins) || mins <= 0 || mins > 240) {
      triggerPushSimulation("⚠️ Invalid Duration", "Please enter minutes between 1 and 240");
      return;
    }
    setPomodoroIsRunning(false);
    setPomodoroTimeLeft(mins * 60);
    triggerPushSimulation("⏳ Time Slotted", `Custom timer set to ${mins} minutes.`);
  };

  // Log additional manual hours
  const handleLogManualTime = (mins: number) => {
    if (!isNaN(mins) && mins > 0) {
      logStudyTime(mins);
      setLoggedMinutes((m) => m + mins);
      triggerPushSimulation("⏱️ Study Time Recorded", `Successfully logged ${mins} extra minutes of study.`);
    }
  };

  // Adding to-do item
  const handleCreateTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!todoTitle.trim()) return;
    addTodo({
      title: todoTitle,
      category: todoCategory,
      priority: todoPriority,
      subjectId: todoSubjectId || undefined
    });
    setTodoTitle("");
    triggerPushSimulation("🎯 Task Enlisted", `Created todo checkpoint for "${todoTitle}"`);
  };

  // Adding study session target
  const handleScheduleSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessTitle.trim()) return;
    addStudySession({
      title: sessTitle,
      subjectId: sessSubjectId || undefined,
      durationMinutes: parseInt(sessDuration) || 45,
      date: sessDate
    });
    setSessTitle("");
    setSessDuration("45");
  };

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const getPriorityBadgeColor = (priority: string) => {
    if (priority === "high") return "bg-rose-50 border-rose-200 text-rose-700 dark:bg-rose-950/40 dark:border-rose-900/50 dark:text-rose-300";
    if (priority === "medium") return "bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-950/40 dark:border-amber-900/50 dark:text-amber-300";
    return "bg-slate-50 border-slate-200 text-slate-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-350";
  };

  // Task list metric computations for circular progress widgets
  const completedTodosCount = todos.filter(t => t.done).length;
  const totalTodosCount = todos.length;
  const todoPercentage = totalTodosCount > 0 ? Math.round((completedTodosCount / totalTodosCount) * 100) : 0;

  const completedSessionsCount = studySessions.filter(s => s.completed).length;
  const totalSessionsCount = studySessions.length;
  const sessionPercentage = totalSessionsCount > 0 ? Math.round((completedSessionsCount / totalSessionsCount) * 100) : 0;

  return (
    <div className="space-y-6" id="study-planner-component">
      
      {/* ------------------------------------------------------------- */}
      {/* COGNITIVE IMMERSIVE DISTRACTION-FREE VIEW (FULLSCREEN CANVAS) */}
      {/* ------------------------------------------------------------- */}
      {immersiveFocus ? (
        <div className="fixed inset-0 bg-slate-950 text-white z-50 flex flex-col justify-between p-12 select-none animate-in fade-in duration-350 font-sans text-center">
          
          <div className="flex justify-between items-center max-w-4xl mx-auto w-full">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-indigo-505 animate-ping"></span>
              <span className="text-[10px] uppercase font-bold tracking-widest font-mono text-slate-450 dark:text-indigo-400">
                Immersive Focus Sanctum
              </span>
            </div>

            <button 
              onClick={() => setImmersiveFocus(false)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-bold transition-all"
            >
              <Minimize2 className="h-3.5 w-3.5" /> Back to Desk
            </button>
          </div>

          <div className="max-w-xl mx-auto space-y-8 my-auto">
            <h2 className="text-sm font-sans font-medium text-slate-400 max-w-md mx-auto leading-relaxed">
              "Great work requires deliberate attention. Standard notifications are silent. Immerse in the flow of learning."
            </h2>

            {/* Glowing clock timer panel */}
            <div className="space-y-4">
              <p className="text-8xl sm:text-9xl font-semibold font-mono tracking-tight text-indigo-400 filter drop-shadow-[0_0_20px_rgba(129,140,248,0.25)] select-none">
                {formatTime(pomodoroTimeLeft)}
              </p>
              
              <div className="flex justify-center gap-4">
                <button 
                  onClick={startStop}
                  className={`px-8 py-3 rounded-2xl text-sm font-extrabold flex items-center gap-2 tracking-wide cursor-pointer transition-all ${
                    pomodoroIsRunning 
                      ? "bg-slate-800 text-slate-300 hover:bg-slate-700" 
                      : "bg-indigo-600 hover:bg-indigo-750 text-white"
                  }`}
                >
                  {pomodoroIsRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  {pomodoroIsRunning ? "Pause Interval" : "Engage Study Focus"}
                </button>

                <button 
                  onClick={handleReset}
                  className="p-3 bg-white/5 hover:bg-white/10 text-slate-300 rounded-2xl transition-colors cursor-pointer"
                  title="Reset Interval"
                >
                  <RotateCcw className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="space-y-2 pt-6">
              <span className="text-[9px] uppercase font-mono text-indigo-500 font-bold tracking-widest block">Session details</span>
              <p className="text-xl font-bold font-sans text-slate-200">
                {pomodoroIsRunning ? "Deep Work Cycle Active..." : "Resting/Paused Context"}
              </p>
            </div>
          </div>

          <div className="max-w-4xl mx-auto w-full text-slate-600 text-[10px] font-mono select-none">
            EduHub Immersive Focus Suite • Distraction shielding online
          </div>
        </div>
      ) : null}

      {/* ------------------------------------------------------------- */}
      {/* STANDARD WORKSPACE: ANCILLARY CONTROLS AND SPLIT INTERFACES */}
      {/* ------------------------------------------------------------- */}
      
      {/* 1. SUITE HEADER BANNER AND ANALYTICS BAR */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
        
        {/* Progress and Streaks visual component (col-8) */}
        <div className="md:col-span-8 bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-950 text-white rounded-[2rem] p-6 shadow-xl relative overflow-hidden flex flex-col justify-between gap-6 text-left">
          <div className="z-10">
            <div className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-white/10 rounded-full text-[10px] font-mono uppercase tracking-wider font-bold">
              <Flame className="h-3 w-3 text-amber-500 animate-bounce" /> Study Streak Engine
            </div>
            
            <h1 className="text-3xl font-black tracking-tight mt-3">
              {studyStreak} Days Consecutive Flame!
            </h1>
            <p className="text-xs text-indigo-200 mt-1 max-w-sm">
              Keep completing Pomodoros and Study Goals to stretch your daily learning streak target.
            </p>
          </div>

          {/* Daily Goal Progress block */}
          <div className="border-t border-white/10 pt-4 space-y-2 z-10">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-indigo-200">Daily Study Target Progression</span>
              <span className="font-mono">{loggedMinutes} / {dailyTarget} mins ({Math.round((loggedMinutes/dailyTarget)*100)}%)</span>
            </div>
            <div className="w-full bg-white/10 h-3 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-teal-400 to-indigo-505 rounded-full transition-all duration-500"
                style={{ width: `${Math.min((loggedMinutes/dailyTarget)*100, 100)}%` }}
              ></div>
            </div>
            
            <div className="flex justify-between items-center pt-1.5">
              <p className="text-[10px] text-indigo-300 font-mono">
                At least {Math.max(0, dailyTarget - loggedMinutes)} mins remaining for today.
              </p>
              
              {showManualLog ? (
                <div className="flex gap-2 items-center">
                  <input 
                    type="number" 
                    value={manualLogValue} 
                    onChange={(e) => setManualLogValue(e.target.value)} 
                    className="p-1 text-slate-900 text-xs w-14 bg-white rounded-lg border border-slate-300 font-bold"
                  />
                  <button 
                    onClick={() => {
                      const mins = parseInt(manualLogValue);
                      if (!isNaN(mins) && mins > 0) {
                        handleLogManualTime(mins);
                      }
                      setShowManualLog(false);
                    }} 
                    className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg px-2.5 py-1 text-[11px] font-bold cursor-pointer transition-all"
                  >
                    Save
                  </button>
                  <button 
                    onClick={() => setShowManualLog(false)} 
                    className="text-slate-200 text-xs hover:underline cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button 
                  onClick={() => setShowManualLog(true)}
                  className="text-xs bg-white/10 hover:bg-white/25 border border-white/20 px-3.5 py-1 rounded-xl text-white font-bold transition-all cursor-pointer"
                >
                  Log Extra Mins
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Quick action buttons / custom widgets (col-4) */}
        <div className="md:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-[2rem] flex flex-col justify-between text-left shadow-2xs">
          <div>
            <h3 className="text-sm font-extrabold text-slate-800 dark:text-white uppercase font-mono tracking-widest text-slate-400">
              Assessor Goals
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Check off scheduled study slots or do laundry to rest your brain. Reaching daily goals expands student rating.
            </p>
          </div>

          <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800/80">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950 rounded-xl text-emerald-600 dark:text-emerald-400">
                <Target className="h-5 w-5" />
              </div>
              <div className="text-left">
                <p className="text-xs font-bold text-slate-850 dark:text-white">Brain Boost Active</p>
                <p className="text-[10px] text-slate-400 font-mono">Focused cognitive rest in due time</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. CORE UTILITY SPLIT PANELS: Pomodoro + Todo List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* POMODORO CONTROLS PANEL (COL 5) */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-[2.5rem] flex flex-col justify-between text-center space-y-6 shadow-3xs" id="pomodoro-timer">
          
          <div className="text-left flex justify-between items-center border-b border-slate-100 dark:border-slate-850 pb-3">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Timer className="h-5 w-5 text-indigo-500" /> Pomodoro Work Clock
            </h3>
            
            <button 
              onClick={() => setImmersiveFocus(true)}
              className="p-1.5 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg text-slate-400 transition-colors"
              title="Full Immersive distractions block"
            >
              <Maximize2 className="h-4 w-4" />
            </button>
          </div>

          {/* Absolute Tickers displays */}
          <div className="space-y-3 py-4">
            <p className="text-6xl sm:text-7xl font-sans font-black text-indigo-650 dark:text-indigo-400 leading-none select-none tracking-tighter">
              {formatTime(pomodoroTimeLeft)}
            </p>
            <div className="inline-flex gap-1 bg-slate-50 dark:bg-slate-950 px-3 py-1 rounded-full text-[10px] font-mono font-bold text-slate-400">
              {pomodoroIsRunning ? "⚡ Studying Sequence Running" : "⏸️ Timetable Paused"}
            </div>
          </div>

          {/* Quick preset switch buttons */}
          <div className="grid grid-cols-3 gap-2 text-xs">
            <button 
              onClick={() => applyPreset(25, "Deep Focus")}
              className="p-2 py-2.5 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 rounded-xl font-bold transition-all cursor-pointer text-center"
            >
              Focus <p className="text-[9px] opacity-75 font-mono">25 Min</p>
            </button>

            <button 
              onClick={() => applyPreset(5, "Brain Rest")}
              className="p-2 py-2.5 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 rounded-xl font-bold transition-all cursor-pointer text-center"
            >
              Short <p className="text-[9px] opacity-75 font-mono">5 Min</p>
            </button>

            <button 
              onClick={() => applyPreset(15, "Long Vacation")}
              className="p-2 py-2.5 bg-purple-50 hover:bg-purple-100 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 rounded-xl font-bold transition-all cursor-pointer text-center"
            >
              Long <p className="text-[9px] opacity-75 font-mono">15 Min</p>
            </button>
          </div>

          {/* Trigger Play Buttons */}
          <div className="flex gap-3 justify-center">
            <button 
              onClick={startStop}
              className={`flex-grow py-3 rounded-2xl flex items-center justify-center gap-2 font-black text-sm transition-all shadow-xs cursor-pointer ${
                pomodoroIsRunning 
                  ? "bg-amber-600 hover:bg-amber-700 text-white" 
                  : "bg-indigo-600 hover:bg-indigo-7550 text-white"
              }`}
            >
              {pomodoroIsRunning ? (
                <><Pause className="h-4 w-4" /> Pause Interval</>
              ) : (
                <><Play className="h-4 w-4" /> Start Cycle</>
              )}
            </button>

            <button 
              onClick={handleReset}
              className="p-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-850 dark:hover:bg-slate-800 text-slate-650 dark:text-slate-350 rounded-2xl transition-all cursor-pointer"
            >
              <RotateCcw className="h-4.5 w-4.5" />
            </button>
          </div>

          {/* Custom Time config drawer */}
          <form onSubmit={handleCustomTimeSubmit} className="pt-4 border-t border-slate-100 dark:border-slate-850 flex gap-2 justify-center items-center">
            <span className="text-xs text-slate-450 font-sans font-bold">Custom Focus:</span>
            <input 
              type="number" 
              value={customMinutes}
              onChange={(e) => setCustomMinutes(e.target.value)}
              className="w-16 p-1.5 bg-slate-50 dark:bg-slate-950 text-xs border border-slate-205 dark:border-slate-800 text-center rounded-xl"
              min="1"
              max="240"
            />
            <span className="text-xs text-slate-400 font-sans">mins</span>
            <button 
              type="submit" 
              className="ml-1 text-xs text-indigo-600 hover:text-indigo-750 font-extrabold"
            >
              Apply
            </button>
          </form>

        </div>

        {/* TO-DO CHECKLIST MANAGER PANEL (COL 7) */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-[2.5rem] space-y-4 shadow-3xs text-left">
          
          <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-850 pb-3 gap-2">
            <div className="flex items-center gap-3">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-indigo-500" /> Study Task To-Do Manager
              </h3>
              {totalTodosCount > 0 && (
                <CircularProgressRing percentage={todoPercentage} size={34} strokeWidth={3} colorClass="text-indigo-600 dark:text-indigo-400" />
              )}
            </div>
            
            <span className="text-[10px] font-mono bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 rounded-full text-slate-450 font-bold uppercase shrink-0">
              {todos.filter(t => !t.done).length} Pending
            </span>
          </div>

          {/* Quick task adder form */}
          <form onSubmit={handleCreateTodo} className="flex gap-2.5">
            <input 
              type="text"
              value={todoTitle}
              onChange={(e) => setTodoTitle(e.target.value)}
              placeholder="Draft revision sheet, read AP Calc chapter 4..."
              className="flex-grow p-2.5 bg-slate-50 dark:bg-slate-910 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs text-slate-900 dark:text-white focus:outline-hidden"
              required
            />

            <select 
              value={todoPriority}
              onChange={(e) => setTodoPriority(e.target.value as any)}
              className="p-2.5 bg-slate-50 dark:bg-slate-910 border border-slate-205 dark:border-slate-800 rounded-2xl text-xs hover:border-slate-350"
            >
              <option value="high">🚨 Urgent</option>
              <option value="medium">⚡ Medium</option>
              <option value="low">☕ Low</option>
            </select>

            <button 
              type="submit"
              className="px-4 bg-indigo-650 hover:bg-indigo-750 text-white rounded-2xl flex items-center justify-center transition-all shadow-xs cursor-pointer"
            >
              <Plus className="h-4.5 w-4.5" />
            </button>
          </form>

          {/* Optional directory parameters settings */}
          <div className="grid grid-cols-2 gap-3 text-xs w-full py-1">
            <div>
              <label className="text-slate-400 font-bold font-mono text-[9px] uppercase">Category Group</label>
              <select 
                value={todoCategory}
                onChange={(e) => setTodoCategory(e.target.value as any)}
                className="w-full mt-1 p-1.5 bg-slate-50 dark:bg-slate-910 border border-slate-200 rounded-xl"
              >
                <option value="homework">📝 Homework Assignment</option>
                <option value="school">✏️ General Study Tasks</option>
                <option value="personal">🍀 Personal Schedule</option>
              </select>
            </div>
            <div>
              <label className="text-slate-400 font-bold font-mono text-[9px] uppercase">Relate to course</label>
              <select 
                value={todoSubjectId}
                onChange={(e) => setTodoSubjectId(e.target.value)}
                className="w-full mt-1 p-1.5 bg-slate-50 dark:bg-slate-910 border border-slate-200 rounded-xl"
              >
                <option value="">No Course links</option>
                {subjects.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
          </div>

          <hr className="border-slate-100 dark:border-slate-850" />

          {/* Checklist Area List */}
          <div className="space-y-2 max-h-72 overflow-y-auto no-scrollbar">
            {todos.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                <Smile className="h-8 w-8 mx-auto opacity-30 animate-bounce" />
                <p className="text-xs font-semibold mt-3">All study desks cleared!</p>
                <p className="text-[10px] font-mono text-slate-400">No checklists to take care of.</p>
              </div>
            ) : (
              todos.map((todo) => {
                const isSelectedSub = todo.subjectId ? subjects.find(s => s.id === todo.subjectId) : null;
                return (
                  <div 
                    key={todo.id}
                    className={`p-3.5 border rounded-2xl flex items-center justify-between gap-3 transition-all ${
                      todo.done 
                        ? "bg-slate-50 dark:bg-slate-950/40 border-slate-150 text-slate-400" 
                        : "bg-white dark:bg-slate-910 border-slate-200/70 hover:shadow-xs hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center gap-3 max-w-lg">
                      <button 
                        onClick={() => toggleTodo(todo.id)}
                        className="text-indigo-650 hover:scale-115 transition-transform shrink-0"
                      >
                        {todo.done ? <CheckCircle2 className="h-5 w-5 text-indigo-500 fill-indigo-50" /> : <Circle className="h-5 w-5 text-slate-350" />}
                      </button>
                      
                      <div className="text-left leading-snug">
                        <span className={`text-xs font-semibold font-sans block ${todo.done ? "line-through opacity-60 text-slate-450" : "text-slate-900 dark:text-white"}`}>
                          {todo.title}
                        </span>
                        
                        <div className="flex flex-wrap items-center gap-2 mt-1 text-[9px] font-mono text-slate-400">
                          <span className="uppercase text-indigo-500 font-bold">[{todo.category}]</span>
                          {isSelectedSub && (
                            <span className="text-slate-450">
                              • Course: {isSelectedSub.name} ({isSelectedSub.code})
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`text-[8px] font-sans uppercase font-bold tracking-wider px-2 py-0.5 rounded-full border ${getPriorityBadgeColor(todo.priority)}`}>
                        {todo.priority}
                      </span>
                      
                      <button 
                        onClick={() => {
                          deleteTodo(todo.id);
                          triggerPushSimulation("Delete Alert", "Removed task checklist.");
                        }}
                        className="p-1.5 bg-slate-50 dark:bg-slate-800 hover:text-red-500 rounded-lg text-slate-400 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

        </div>
      </div>

      {/* 3. REVISION AND STUDY CHANNELS DETAIL SHEETS */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-[2.5rem] text-left space-y-4 shadow-3xs" id="revision-sessions-agenda">
        <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-850 pb-3 gap-3">
          <div className="flex items-center gap-4">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-indigo-505" /> Scheduled Study & Revision Goals
              </h3>
              <p className="text-xs text-slate-450 mt-0.5">Plot individual learning spaces with specific timers on your student agenda.</p>
            </div>
            {totalSessionsCount > 0 && (
              <CircularProgressRing percentage={sessionPercentage} size={34} strokeWidth={3} colorClass="text-emerald-600 dark:text-emerald-450" />
            )}
          </div>

          <span className="text-xs font-mono font-bold text-slate-400 uppercase bg-slate-50 dark:bg-slate-950 px-2.5 py-1 rounded-md shrink-0">
            {studySessions.filter(s => !s.completed).length} Upcoming Goals
          </span>
        </div>

        {/* Action scheduling mini inline widget drawer */}
        <form onSubmit={handleScheduleSession} className="grid grid-cols-1 md:grid-cols-12 gap-3.5 pt-2">
          
          <div className="md:col-span-4">
            <input 
              type="text" 
              value={sessTitle}
              onChange={(e) => setSessTitle(e.target.value)}
              placeholder="e.g. Read AP Chemistry lab reports"
              className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 text-xs border border-slate-200 dark:border-slate-800 rounded-2xl"
              required
            />
          </div>

          <div className="md:col-span-3">
            <select 
              value={sessSubjectId}
              onChange={(e) => setSessSubjectId(e.target.value)}
              className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 text-xs border border-slate-205 dark:border-slate-800 rounded-2xl"
            >
              <option value="">Course Links (All)</option>
              {subjects.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select 
              value={sessDuration}
              onChange={(e) => setSessDuration(e.target.value)}
              className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 text-xs border border-slate-205 dark:border-slate-800 rounded-2xl"
            >
              <option value="15">15 Minutes</option>
              <option value="30">30 Minutes</option>
              <option value="45">45 Minutes</option>
              <option value="60">60 Minutes</option>
              <option value="90">90 Minutes</option>
              <option value="120">120 Minutes</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <input 
              type="date" 
              value={sessDate}
              onChange={(e) => setSessDate(e.target.value)}
              className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 text-xs border border-slate-200 dark:border-slate-800 rounded-2xl"
              required
            />
          </div>

          <div className="md:col-span-1">
            <button 
              type="submit"
              className="w-full p-2.5 bg-indigo-600 hover:bg-indigo-750 text-white text-xs font-bold rounded-2xl transition-all shadow-xs cursor-pointer"
            >
              Add Goal
            </button>
          </div>

        </form>

        <hr className="border-slate-100 dark:border-slate-850" />

        {/* Sessions catalog */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {studySessions.map((session) => {
            const codeSub = session.subjectId ? subjects.find(s => s.id === session.subjectId) : null;
            return (
              <div 
                key={session.id}
                className={`p-4 border rounded-3xl flex items-center justify-between gap-4 transition-all relative ${
                  session.completed 
                    ? "bg-emerald-50/40 dark:bg-emerald-950/10 border-emerald-100 dark:border-emerald-900/10 opacity-70" 
                    : "bg-slate-50/50 dark:bg-slate-950/40 border-slate-150"
                }`}
              >
                <div className="space-y-1 block text-left">
                  <div className="flex items-center gap-1.5 text-[9px] font-mono text-slate-400">
                    <span className="font-bold uppercase">Revision Task</span>
                    {codeSub && <span className="text-indigo-500 font-bold">• {codeSub.code}</span>}
                  </div>
                  
                  <h4 className={`text-xs font-heavy font-sans ${session.completed ? "line-through text-slate-450" : "text-slate-900 dark:text-white"}`}>
                    {session.title}
                  </h4>

                  <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                    Duration: <span className="font-bold text-slate-600 dark:text-slate-350">{session.durationMinutes} mins</span> • Date: {session.date}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => toggleStudySession(session.id)}
                    className={`px-3 py-1 bg-white hover:bg-slate-100 border text-[10px] font-extrabold rounded-xl transition-all cursor-pointer ${
                      session.completed 
                        ? "text-emerald-600 border-emerald-200 hover:bg-emerald-50" 
                        : "text-slate-700 border-slate-200"
                    }`}
                  >
                    {session.completed ? "✓ Met" : "Log Completion"}
                  </button>

                  <button 
                    onClick={() => {
                      deleteStudySession(session.id);
                      triggerPushSimulation("Alert Removed", "Shed study target.");
                    }}
                    className="p-1.5 hover:bg-red-50 dark:hover:bg-red-950/20 text-slate-450 hover:text-red-500 rounded-lg transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
