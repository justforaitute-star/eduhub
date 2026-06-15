import React, { useState, useMemo } from "react";
import { useApp } from "../AppContext";
import { 
  Trophy, 
  Clock, 
  CheckSquare, 
  Layers, 
  Sparkles, 
  Award, 
  TrendingUp, 
  Zap, 
  ChevronRight,
  Smile,
  Flame,
  Search
} from "lucide-react";
import { motion } from "motion/react";

interface LeaderboardUser {
  id: string;
  name: string;
  avatar: string;
  grade: string;
  completedTasks: number;
  studyHours: number;
  cardsMastered: number;
  streak: number;
  role: string;
  isCurrentUser?: boolean;
}

export function Leaderboard() {
  const { 
    currentUser, 
    todos, 
    studySessions, 
    flashcards, 
    studyStreak 
  } = useApp();

  // 1. CHOOSE ACTIVE SCORE FILTER CATEGORY
  // "overall" | "tasks" | "hours" | "flashcards"
  const [activeTab, setActiveTab] = useState<"overall" | "tasks" | "hours" | "flashcards">("overall");
  
  // Search query for students in leaderboard
  const [searchQuery, setSearchQuery] = useState("");

  // 2. CONSTRUCT DYNAMIC PERFORMANCE VALUES FOR ACTIVE USER (Alex)
  const currentStudentStats = useMemo(() => {
    // Completed tasks count
    const completedTasksCount = todos.filter(t => t.done).length;

    // Study Hours (completed session minutes / 60 + a base value of 14 hours so they are competitive immediately)
    const completedSessionMinutes = studySessions
      .filter(s => s.completed)
      .reduce((sum, s) => sum + s.durationMinutes, 0);
    const studyHoursRaw = 14.5 + (completedSessionMinutes / 60);
    const calculatedStudyHours = Math.round(studyHoursRaw * 10) / 10;

    // Flashcard mastery count (any card with an easeFactor of 2.6+ represents higher retrieval mastery)
    const masteredCardsCount = flashcards.filter(fc => fc.easeFactor >= 2.5).length + 6; 

    return {
      completedTasks: completedTasksCount + 4, // baseline tasks + current done tasks
      studyHours: calculatedStudyHours,
      cardsMastered: masteredCardsCount,
      streak: studyStreak || 4
    };
  }, [todos, studySessions, flashcards, studyStreak]);

  // 3. STATISTICAL COMPETITORS LIST PRESTIGE
  const allStudents: LeaderboardUser[] = useMemo(() => {
    const list: LeaderboardUser[] = [
      {
        id: "student-liam",
        name: "Liam Martinez",
        avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=200&auto=format&fit=crop",
        grade: "Grade 11",
        completedTasks: 12,
        studyHours: 19.5,
        cardsMastered: 14,
        streak: 9,
        role: "student"
      },
      {
        id: "student-emma",
        name: "Emma Watson",
        avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200&auto=format&fit=crop",
        grade: "Grade 11",
        completedTasks: 14,
        studyHours: 16.2,
        cardsMastered: 11,
        streak: 7,
        role: "student"
      },
      {
        id: "student-sophia",
        name: "Sophia Patel",
        avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=200&auto=format&fit=crop",
        grade: "Grade 11",
        completedTasks: 10,
        studyHours: 18.1,
        cardsMastered: 15,
        streak: 8,
        role: "student"
      },
      {
        id: "student-chloe",
        name: "Chloe Chen",
        avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=200&auto=format&fit=crop",
        grade: "Grade 11",
        completedTasks: 13,
        studyHours: 14.8,
        cardsMastered: 9,
        streak: 5,
        role: "student"
      }
    ];

    // Append Current Active Student with dynamic state calculations
    if (currentUser && currentUser.role === "student") {
      list.push({
        id: currentUser.id,
        name: currentUser.name,
        avatar: currentUser.avatar,
        grade: currentUser.studentInfo?.grade || "Grade 11",
        completedTasks: currentStudentStats.completedTasks,
        studyHours: currentStudentStats.studyHours,
        cardsMastered: currentStudentStats.cardsMastered,
        streak: currentStudentStats.streak,
        role: "student",
        isCurrentUser: true
      });
    } else {
      // Stub alex if they are watching as teacher/parent
      list.push({
        id: "student1",
        name: "Alex Johnson",
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop",
        grade: "Grade 11",
        completedTasks: currentStudentStats.completedTasks,
        studyHours: currentStudentStats.studyHours,
        cardsMastered: currentStudentStats.cardsMastered,
        streak: currentStudentStats.streak,
        role: "student",
        isCurrentUser: true
      });
    }

    return list;
  }, [currentUser, currentStudentStats]);

  // 4. SCORE CALCULATION UTILITIES
  const getScoreInfo = (student: LeaderboardUser) => {
    // Scaled formula weight: Tasks = 12pts, Study hours = 15pts, deck masteries = 8pts
    const points = (student.completedTasks * 12) + Math.round(student.studyHours * 15) + (student.cardsMastered * 8);
    
    switch (activeTab) {
      case "tasks":
        return {
          value: student.completedTasks,
          label: "Tasks Done",
          suffix: "",
          icon: <CheckSquare className="h-4 w-4 text-emerald-500" />,
          bgColor: "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-300"
        };
      case "hours":
        return {
          value: student.studyHours,
          label: "Hours Studied",
          suffix: " hrs",
          icon: <Clock className="h-4 w-4 text-sky-500" />,
          bgColor: "bg-sky-50 dark:bg-sky-950/20 text-sky-700 dark:text-sky-300"
        };
      case "flashcards":
        return {
          value: student.cardsMastered,
          label: "Cards Mastered",
          suffix: " cards",
          icon: <Layers className="h-4 w-4 text-purple-500" />,
          bgColor: "bg-purple-50 dark:bg-purple-950/20 text-purple-700 dark:text-purple-300"
        };
      default:
        return {
          value: points,
          label: "Scholar Points",
          suffix: " pts",
          icon: <Trophy className="h-4 w-4 text-amber-500 animate-pulse" />,
          bgColor: "bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-300"
        };
    }
  };

  // 5. SORT STACK ACCORDINGLY & FILTER SEARCH
  const sortedAndFilteredStudents = useMemo(() => {
    // Form complete score list
    const scoredList = allStudents.map(student => {
      const stats = getScoreInfo(student);
      return {
        ...student,
        tabScore: stats.value,
        fullPoints: (student.completedTasks * 12) + Math.round(student.studyHours * 15) + (student.cardsMastered * 8)
      };
    });

    // Handle Sorting - default secondary sorter keeps streak ratio intact
    const sorted = [...scoredList].sort((a, b) => {
      if (b.tabScore !== a.tabScore) {
        return b.tabScore - a.tabScore;
      }
      return b.fullPoints - a.fullPoints; // Fallback to overall points
    });

    // Apply Search filter
    if (!searchQuery.trim()) return sorted;
    return sorted.filter(s => s.name.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [allStudents, activeTab, searchQuery]);

  // 6. SPOTLIGHT WINNER EXCEL ('Top Scholar' weekly badge)
  const topScholar = useMemo(() => {
    // The top scholar is determined by highest OVERALL points, representing weekly persistence
    const calculated = allStudents.map(student => {
      const points = (student.completedTasks * 12) + Math.round(student.studyHours * 15) + (student.cardsMastered * 8);
      return { ...student, points };
    });
    return calculated.sort((a, b) => b.points - a.points)[0];
  }, [allStudents]);

  // Framer Motion constraints for stagger lists
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto" id="leaderboard-view">
      
      {/* HEADER STATEMENT */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-900 pb-5" id="leaderboard-head">
        <div className="text-left">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <Trophy className="h-6 w-6 text-amber-500" /> Academic Leaderboard
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Build healthy study routines. Earn Scholar Points through consistent planner workflows, task checkout & active recalls.
          </p>
        </div>
        
        {/* Dynamic score summary for current viewer */}
        <div className="flex items-center gap-2 text-xs bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/40 px-4 py-2.5 rounded-2xl">
          <Zap className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          <div className="text-left font-sans">
            <span className="text-slate-400 block text-[10px] uppercase font-bold leading-none">Your Progress Point weight</span>
            <span className="font-extrabold text-indigo-800 dark:text-indigo-300 font-mono text-sm leading-tight">
              {currentStudentStats.completedTasks * 12 + Math.round(currentStudentStats.studyHours * 15) + currentStudentStats.cardsMastered * 8} PTS
            </span>
          </div>
        </div>
      </div>

      {/* WEEKLY CELEBRATED TOP SCHOLAR SECTION */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative bg-linear-to-r from-amber-500/8 to-violet-600/5 dark:from-amber-500/10 dark:to-violet-600/10 border border-amber-500/30 dark:border-amber-500/20 p-6 md:p-8 rounded-[2rem] overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6"
        id="top-scholar-spotlight"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl -z-10"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl -z-10"></div>
        
        <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left z-10">
          <div className="relative">
            <div className="w-16 h-16 rounded-full border-4 border-amber-400 overflow-hidden shadow-lg shadow-amber-500/20">
              <img 
                src={topScholar.avatar} 
                alt={topScholar.name} 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            {/* Crown decoration badge */}
            <div className="absolute -top-3.5 -right-1 px-1.5 py-0.5 bg-amber-400 text-amber-950 text-[9px] font-black uppercase tracking-wider rounded-md shadow-md flex items-center gap-0.5 animate-bounce">
              <Sparkles className="h-2.5 w-2.5 fill-amber-900" /> #1
            </div>
          </div>
          
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-450/15 dark:bg-amber-450/10 text-amber-700 dark:text-amber-300 rounded-full text-[10px] font-bold tracking-wider uppercase font-mono border border-amber-500/25">
              <Award className="h-3 w-3" /> Weekly Top Scholar Badge Active
            </div>
            <h3 className="text-xl font-extrabold text-slate-850 dark:text-white leading-tight">
              {topScholar.name} {topScholar.isCurrentUser ? "(You!)" : ""}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-md">
              Celebrated as this week's highest performer with an overall score of <span className="font-mono font-bold text-amber-600 dark:text-amber-400">{topScholar.points} pts</span>. Consistently maintaining a remarkable {topScholar.streak}-day study streak!
            </p>
          </div>
        </div>

        <div className="flex gap-4 font-mono text-center shrink-0 z-10" id="scholar-micro-breakdown">
          <div className="bg-white dark:bg-slate-900/60 p-3.5 px-5 rounded-2xl border border-slate-200/50 dark:border-slate-850 shadow-xs">
            <span className="text-[10px] text-slate-400 block font-semibold uppercase leading-none">Activity Logged</span>
            <span className="text-lg font-bold text-slate-700 dark:text-slate-200 mt-1 block leading-none">{topScholar.completedTasks} Tasks</span>
          </div>
          <div className="bg-white dark:bg-slate-900/60 p-3.5 px-5 rounded-2xl border border-slate-200/50 dark:border-slate-850 shadow-xs">
            <span className="text-[10px] text-slate-400 block font-semibold uppercase leading-none">Total Hours</span>
            <span className="text-lg font-bold text-slate-700 dark:text-slate-200 mt-1 block leading-none">{topScholar.studyHours}h</span>
          </div>
        </div>
      </motion.div>

      {/* CORE LEADERBOARD BOX */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 space-y-6 shadow-xs" id="leaderboard-card-container">
        
        {/* TAB CONTROLS + SEARCH BAR BAR */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pb-1">
          
          {/* Navigation Category Pills */}
          <div className="bg-slate-100/80 dark:bg-slate-950 p-1 rounded-xl flex gap-1 text-xs font-bold" id="leaderboard-tabs-strip">
            <button
              onClick={() => setActiveTab("overall")}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all text-left cursor-pointer ${
                activeTab === "overall" 
                  ? "bg-white dark:bg-slate-800 text-slate-850 dark:text-white shadow-xs" 
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-800"
              }`}
            >
              🏆 Overall Standings
            </button>
            <button
              onClick={() => setActiveTab("tasks")}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all text-left cursor-pointer ${
                activeTab === "tasks" 
                  ? "bg-white dark:bg-slate-800 text-slate-850 dark:text-white shadow-xs" 
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-800"
              }`}
            >
              ✅ Task Masters
            </button>
            <button
              onClick={() => setActiveTab("hours")}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all text-left cursor-pointer ${
                activeTab === "hours" 
                  ? "bg-white dark:bg-slate-800 text-slate-850 dark:text-white shadow-xs" 
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-800"
              }`}
            >
              ⏱️ Study Hours
            </button>
            <button
              onClick={() => setActiveTab("flashcards")}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all text-left cursor-pointer ${
                activeTab === "flashcards" 
                  ? "bg-white dark:bg-slate-800 text-slate-850 dark:text-white shadow-xs" 
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-800"
              }`}
            >
              🗂️ recall
            </button>
          </div>

          {/* Search bar inside Leaderboard */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
            <input 
              type="text"
              placeholder="Search classmates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-3 py-1.5 w-full sm:w-48 bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-855 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden font-sans"
            />
          </div>

        </div>

        {/* Dynamic header label describing point calculation rules in minimalist text */}
        <p className="text-[11px] text-slate-400 dark:text-slate-500 font-mono font-medium text-left bg-slate-50 dark:bg-slate-950 px-4 py-2.5 rounded-xl border border-slate-100 dark:border-slate-900/60 flex items-center justify-between">
          <span>
            {activeTab === "overall" && "⭐ Scoring formula weight: Tasks completed (12 PTS) + Study hour logged (15 PTS) + Memorization mastery (8 PTS)"}
            {activeTab === "tasks" && "✅ Sorted by completed academic planner goals, milestones, and assignments"}
            {activeTab === "hours" && "⏳ Sorted by absolute clocked revision time slot durations (Hours)"}
            {activeTab === "flashcards" && "🗂️ Sorted by custom cards created or successfully recalled within intervals"}
          </span>
          <span className="hidden sm:inline font-bold uppercase text-[9px] text-indigo-500">Live Syncing</span>
        </p>

        {/* RANKED USERS ANIMATED LIST */}
        {sortedAndFilteredStudents.length === 0 ? (
          <div className="py-12 text-center" id="no-filtered-students">
            <Smile className="h-8 w-8 text-slate-300 mx-auto" />
            <p className="text-sm font-bold text-slate-650 dark:text-slate-450 mt-2">Classmate not found</p>
            <p className="text-xs text-slate-400 mt-1">Try searching with a different study name query.</p>
          </div>
        ) : (
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="space-y-2.5 font-sans"
            id="leaderboard-student-rows"
          >
            {sortedAndFilteredStudents.map((student, index) => {
              const rank = index + 1;
              const stats = getScoreInfo(student);
              const totalPointsRaw = (student.completedTasks * 12) + Math.round(student.studyHours * 15) + (student.cardsMastered * 8);

              return (
                <motion.div
                  key={student.id}
                  variants={itemVariants}
                  whileHover={{ y: -1, scale: 1.005 }}
                  className={`p-4 rounded-2xl flex items-center justify-between gap-4 transition-all border ${
                    student.isCurrentUser
                      ? "bg-indigo-50/40 dark:bg-indigo-950/20 border-indigo-200/70 dark:border-indigo-800/50 shadow-indigo-100/20 dark:shadow-none"
                      : "bg-white dark:bg-slate-905/70 border-slate-100 dark:border-slate-850 hover:border-slate-200 dark:hover:border-slate-800 hover:shadow-xs"
                  }`}
                >
                  
                  {/* Left Side: Rank, Avatar and Name details */}
                  <div className="flex items-center gap-4 min-w-0">
                    
                    {/* Rank Badge */}
                    <div className="w-8 shrink-0 flex justify-center font-mono">
                      {rank === 1 ? (
                        <div className="h-6 w-6 rounded-full bg-amber-400 text-amber-950 text-[11px] font-black flex items-center justify-center shadow-xs">1</div>
                      ) : rank === 2 ? (
                        <div className="h-6 w-6 rounded-full bg-slate-350 text-slate-800 text-[11px] font-black flex items-center justify-center shadow-xs">2</div>
                      ) : rank === 3 ? (
                        <div className="h-6 w-6 rounded-full bg-amber-600/50 text-amber-950 text-[11px] font-black flex items-center justify-center shadow-xs">3</div>
                      ) : (
                        <span className="text-xs font-bold text-slate-400 dark:text-slate-500">#{rank}</span>
                      )}
                    </div>

                    {/* Avatar */}
                    <div className="relative shrink-0">
                      <img 
                        src={student.avatar} 
                        alt={student.name} 
                        className="w-10 h-10 rounded-full object-cover border border-slate-100 dark:border-slate-800"
                        referrerPolicy="no-referrer"
                      />
                      {student.streak >= 6 && (
                        <span className="absolute -bottom-1 -right-1 p-0.5 bg-orange-550 dark:bg-orange-650 rounded-full text-white text-[8px] font-bold shadow-xs flex items-center justify-center" title="Hot study streak!">
                          <Flame className="h-3 w-3 fill-red-400 text-yellow-350" />
                        </span>
                      )}
                    </div>

                    {/* Student Name */}
                    <div className="text-left min-w-0">
                      <h4 className="text-sm font-extrabold text-slate-855 dark:text-white truncate">
                        {student.name} {student.isCurrentUser ? <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-extrabold pl-1">(You)</span> : ""}
                      </h4>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
                        {student.grade} • {student.streak} Day streak
                      </p>
                    </div>

                  </div>

                  {/* Right Side: Score indicator values with hover metric disclosure */}
                  <div className="flex items-center gap-3 shrink-0">
                    
                    {/* Overall micro-metric numbers, only visible on screens */}
                    <div className="hidden sm:flex items-center gap-2.5 text-[10px] font-mono text-slate-400 border-r border-slate-100 dark:border-slate-800/80 pr-4">
                      <span className="flex items-center gap-0.5" title="Completed activities">
                        <CheckSquare className="h-3 w-3 text-slate-400" /> {student.completedTasks}
                      </span>
                      <span className="flex items-center gap-0.5" title="Study session hours">
                        <Clock className="h-3 w-3 text-slate-400" /> {student.studyHours}h
                      </span>
                      <span className="flex items-center gap-0.5" title="Flashcard masteries">
                        <Layers className="h-3 w-3 text-slate-400" /> {student.cardsMastered}
                      </span>
                    </div>

                    {/* Score Value Indicator badge */}
                    <div className={`px-3.5 py-2 rounded-xl text-xs font-black font-mono flex items-center gap-1.5 min-w-[70px] justify-center ${stats.bgColor}`}>
                      {stats.icon}
                      <span>{stats.value}{stats.suffix}</span>
                    </div>

                  </div>

                </motion.div>
              );
            })}
          </motion.div>
        )}

      </div>

      {/* FOOTER CALL-TO-ACTION */}
      <div 
        className="p-5 bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/40 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left"
        id="weekly-recalculation-foot"
      >
        <div className="space-y-0.5">
          <p className="text-xs font-extrabold text-indigo-900 dark:text-indigo-300 flex items-center gap-1">
            <TrendingUp className="h-4 w-4" /> Want to climb higher?
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-450 leading-normal max-w-xl">
            Clock revision sessions in Study Planner, mark pending homework tasks as done, and drill active flashcard repetitions daily to trigger real-time updates to your standings!
          </p>
        </div>
        <div className="flex gap-2">
          {/* Quick instructions or prompts to study planner */}
          <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 font-mono flex items-center gap-0.5">
            Leaderboard resets Sunday <ChevronRight className="h-3 w-3" />
          </span>
        </div>
      </div>

    </div>
  );
}
