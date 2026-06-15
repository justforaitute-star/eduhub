import React, { useState } from "react";
import { useApp } from "../AppContext";
import { 
  GraduationCap, 
  Calendar, 
  BookOpen, 
  Clock, 
  FileText, 
  Award, 
  CheckCircle, 
  PlusCircle, 
  Megaphone, 
  ChevronRight, 
  Pin, 
  Bookmark, 
  ExternalLink,
  ThumbsUp,
  Trophy,
  Target,
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Check,
  MessageSquare,
  Radio
} from "lucide-react";
import { Assignment, Announcement, Subject, StudyGoal } from "../types";
import { motion } from "motion/react";
import { SocratesTutor } from "./SocratesTutor";

interface StudentDashboardProps {
  onNavigate: (view: string, targetId?: string) => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({ onNavigate }) => {
  const { 
    currentUser, 
    subjects, 
    assignments, 
    announcements, 
    bookmarks, 
    notes,
    addReaction,
    submitAssignment,
    studyGoals,
    addStudyGoal,
    toggleStudyGoal,
    deleteStudyGoal,
    updateStudyGoalProgress,
    studyStreak,
    triggerMessengerRedirect,
    liveClasses
  } = useApp();

  // Submission helpers
  const [activeSubmissionId, setActiveSubmissionId] = useState<string | null>(null);
  const [submissionCodeText, setSubmissionCodeText] = useState("");

  // Clean expand toggles for assignments & announcements to remove text walls
  const [expandedAssignmentId, setExpandedAssignmentId] = useState<string | null>(null);
  const [expandedAnnouncementId, setExpandedAnnouncementId] = useState<string | null>(null);

  // Set New Goal inline form toggle
  const [goalFormOpen, setGoalFormOpen] = useState(false);
  const [newGoalTitle, setNewGoalTitle] = useState("");
  const [newGoalSubject, setNewGoalSubject] = useState(subjects[0]?.id || "subj-phys");
  const [newGoalHours, setNewGoalHours] = useState(2);
  const [newGoalDate, setNewGoalDate] = useState("2026-06-18");

  if (!currentUser || currentUser.role !== "student") return null;
  const profile = currentUser.studentInfo;
  const studentDivision = profile?.division || "A";

  // Filter based on division separation
  const classAssignments = assignments.filter(a => !a.divisions || a.divisions.length === 0 || a.divisions.includes(studentDivision));
  const pendingAssignments = classAssignments.filter(a => !a.submitted);

  const classAnnouncements = announcements.filter(ann => !ann.divisions || ann.divisions.length === 0 || ann.divisions.includes(studentDivision));
  const recentAnnouncements = classAnnouncements.slice(0, 3);

  // Simulated class schedule for Grade 11
  const TODAY_CLASSES = [
    { period: "Period 1", time: "08:30 AM - 09:50 AM", name: "AP Physics: Mechanics", room: "Lab Room 402", subjectId: "subj-phys", color: "indigo" },
    { period: "Period 2", time: "10:10 AM - 11:30 AM", name: "Organic Chemistry", room: "Chem Hall B", subjectId: "subj-chem", color: "emerald" },
    { period: "Period 3", time: "12:30 PM - 01:50 PM", name: "Advanced Calculus BC", room: "Room 109", subjectId: "subj-math", color: "purple" },
    { period: "Period 4", time: "02:10 PM - 03:30 PM", name: "World Literature Honors", room: "Library West Wing", subjectId: "subj-lit", color: "rose" }
  ];

  const handleAssignmentHandIn = (id: string) => {
    if (!submissionCodeText.trim()) {
      alert("Please write down some solutions or notes first!");
      return;
    }
    submitAssignment(id, submissionCodeText);
    setSubmissionCodeText("");
    setActiveSubmissionId(null);
  };

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoalTitle.trim()) return;
    addStudyGoal({
      title: newGoalTitle,
      subjectId: newGoalSubject,
      targetHours: Number(newGoalHours),
      dueDate: newGoalDate
    });
    setNewGoalTitle("");
    setGoalFormOpen(false);
  };

  // Math helper for overall goal completion percentage
  const completedGoalsCount = studyGoals.filter(e => e.completed).length;
  const totalGoalsCount = studyGoals.length;
  const goalPercent = totalGoalsCount > 0 ? Math.round((completedGoalsCount / totalGoalsCount) * 100) : 0;

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 120, damping: 14 } }
  };

  return (
    <div className="space-y-6 text-left font-sans" id="student-dashboard">
      
      {/* 1. VISUALLY PREMIUM INTEGRATED GREETING & PROGRESS HERO */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.96, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 100, damping: 15 }}
        className="bg-gradient-to-r from-indigo-500 to-indigo-800 text-white rounded-[2rem] p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between shadow-lg relative overflow-hidden" 
        id="student-hero"
      >
        <div className="w-80 h-80 bg-white/10 rounded-full absolute -right-10 -bottom-10 blur-3xl pointer-events-none"></div>
        <div className="w-32 h-32 bg-amber-400/20 rounded-full absolute right-10 -top-5 blur-2xl pointer-events-none"></div>
        
        <div className="z-10 space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-400/15 text-amber-200 rounded-full text-xs font-semibold backdrop-blur-md border border-amber-400/20">
            <Sparkles className="h-4 w-4 text-amber-400 animate-pulse" /> Knowledge Is Light
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight font-sans">
            Good day, {currentUser.name}!
          </h1>
          <p className="text-sm text-indigo-100 max-w-lg leading-relaxed">
            Welcome back to the portal. Access custom lecture notes, track goals, and earn rewards. You have an active <span className="font-bold underline text-amber-400">{studyStreak}-day streak</span>!
          </p>
          
          <div className="flex flex-wrap gap-2 pt-2">
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onNavigate("notes")}
              className="bg-amber-400 hover:bg-amber-500 text-slate-900 px-4 py-2 rounded-xl font-bold text-xs shadow-md transition-all cursor-pointer"
            >
              Browse Course Notes
            </motion.button>
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onNavigate("planner")}
              className="bg-white/10 hover:bg-white/20 text-white border border-white/20 px-4 py-2 rounded-xl font-bold text-xs transition-all cursor-pointer"
            >
              Session Planner
            </motion.button>
          </div>
        </div>

        {/* ACADEMIC SUMMARY METRICS */}
        <div className="grid grid-cols-3 gap-1.5 sm:gap-3 mt-6 md:mt-0 font-sans z-10 w-full md:w-auto shrink-0" id="academic-progress-widget">
          <motion.div 
            whileHover={{ y: -3 }}
            className="p-2.5 sm:p-4 bg-gradient-to-br from-amber-100 via-amber-200 to-amber-400 rounded-xl sm:rounded-2xl border border-amber-300 flex flex-col justify-between text-left shadow-md min-h-[5.5rem] sm:min-h-[6.5rem]"
          >
            <span className="text-[8px] sm:text-[10px] text-amber-955 font-extrabold uppercase tracking-wider block leading-tight">GPA</span>
            <div>
              <p className="text-sm sm:text-lg md:text-xl font-extrabold font-mono text-slate-950 leading-none">{profile?.gpa.toFixed(2) || "4.00"}</p>
              <span className="text-[7px] sm:text-[8px] text-amber-900 font-bold block uppercase font-mono mt-1">Top Tier</span>
            </div>
          </motion.div>

          <motion.div 
            whileHover={{ y: -3 }}
            className="p-2.5 sm:p-4 bg-gradient-to-br from-amber-100 via-amber-200 to-amber-400 rounded-xl sm:rounded-2xl border border-amber-300 flex flex-col justify-between text-left shadow-md min-h-[5.5rem] sm:min-h-[6.5rem]"
          >
            <span className="text-[8px] sm:text-[10px] text-amber-955 font-extrabold uppercase tracking-wider block leading-tight">Attendance</span>
            <div>
              <p className="text-sm sm:text-lg md:text-xl font-extrabold font-mono text-slate-950 leading-none">{profile?.attendance || "98"}%</p>
              <span className="text-[7px] sm:text-[8px] text-amber-900 font-bold block uppercase font-mono mt-1">Preserved</span>
            </div>
          </motion.div>

          <motion.div 
            whileHover={{ y: -3 }}
            className="p-2.5 sm:p-4 bg-gradient-to-br from-amber-100 via-amber-200 to-amber-400 rounded-xl sm:rounded-2xl border border-amber-300 flex flex-col justify-between text-left shadow-md min-h-[5.5rem] sm:min-h-[6.5rem]"
          >
            <span className="text-[8px] sm:text-[10px] text-amber-952 font-extrabold uppercase tracking-wider block leading-tight">Goals Hit</span>
            <div>
              <p className="text-sm sm:text-lg md:text-xl font-extrabold font-mono text-slate-950 leading-none">{completedGoalsCount}/{totalGoalsCount}</p>
              <span className="text-[7px] sm:text-[8px] text-amber-900 font-bold block uppercase font-mono mt-1">{goalPercent}% Done</span>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* 2. COMPACT SIDEBAR NAVIGATION CHIPS FOR LESS CLUTTER */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 sm:gap-3" 
        id="quick-access-panel"
      >
        <motion.button
          variants={itemVariants}
          whileHover={{ y: -4, scale: 1.02, boxShadow: "0 10px 15px -3px rgba(10, 92, 166, 0.1)" }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onNavigate("notes")}
          className="p-2.5 sm:p-3 bg-white dark:bg-slate-900 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/25 border border-slate-200/60 dark:border-slate-800 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center gap-1.5 sm:gap-3 text-left transition-colors cursor-pointer group w-full"
        >
          <div className="p-2 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-650 dark:text-indigo-405 group-hover:scale-105 transition-transform rounded-xl shrink-0">
            <BookOpen className="h-4 w-4" />
          </div>
          <div className="min-w-0 w-full">
            <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">Course Notes</p>
            <p className="text-[9px] text-slate-400 font-mono leading-none mt-1 sm:mt-0">{notes.length} lesson files</p>
          </div>
        </motion.button>

        <motion.button
          variants={itemVariants}
          whileHover={{ y: -4, scale: 1.02, boxShadow: "0 10px 15px -3px rgba(47, 158, 68, 0.15)" }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onNavigate("notices")}
          className="p-2.5 sm:p-3 bg-white dark:bg-slate-900 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/25 border border-slate-200/60 dark:border-slate-800 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center gap-1.5 sm:gap-3 text-left transition-colors cursor-pointer group w-full"
        >
          <div className="p-2 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-405 group-hover:scale-105 transition-transform rounded-xl shrink-0">
            <Megaphone className="h-4 w-4" />
          </div>
          <div className="min-w-0 w-full">
            <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">School Bulletins</p>
            <p className="text-[9px] text-slate-400 font-mono leading-none mt-1 sm:mt-0">{announcements.length} live notices</p>
          </div>
        </motion.button>

        <motion.button
          variants={itemVariants}
          whileHover={{ y: -4, scale: 1.02, boxShadow: "0 10px 15px -3px rgba(242, 184, 25, 0.15)" }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onNavigate("profile")}
          className="p-2.5 sm:p-3 bg-white dark:bg-slate-900 hover:bg-amber-50/50 dark:hover:bg-amber-950/25 border border-slate-200/60 dark:border-slate-800 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center gap-1.5 sm:gap-3 text-left transition-colors cursor-pointer group w-full"
        >
          <div className="p-2 bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-405 group-hover:scale-105 transition-transform rounded-xl shrink-0">
            <GraduationCap className="h-4 w-4" />
          </div>
          <div className="min-w-0 w-full">
            <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">My Card ID</p>
            <p className="text-[9px] text-slate-400 font-mono leading-none mt-1 sm:mt-0">{profile?.rollNumber || "EH-2026"}</p>
          </div>
        </motion.button>

        <motion.button
          variants={itemVariants}
          whileHover={{ y: -4, scale: 1.02, boxShadow: "0 10px 15px -3px rgba(225, 29, 72, 0.15)" }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onNavigate("leaderboard")}
          className="p-2.5 sm:p-3 bg-white dark:bg-slate-900 hover:bg-rose-50/50 dark:hover:bg-rose-950/25 border border-slate-200/60 dark:border-slate-800 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center gap-1.5 sm:gap-3 text-left transition-colors cursor-pointer group w-full"
        >
          <div className="p-2 bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-455 group-hover:scale-105 transition-transform rounded-xl shrink-0">
            <Trophy className="h-4 w-4" />
          </div>
          <div className="min-w-0 w-full">
            <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">Class Rankings</p>
            <p className="text-[9px] text-slate-400 font-mono leading-none mt-1 sm:mt-0">Top Scholar Rank</p>
          </div>
        </motion.button>

        <motion.button
          variants={itemVariants}
          whileHover={{ y: -4, scale: 1.02, boxShadow: "0 10px 15px -3px rgba(124, 58, 237, 0.15)" }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onNavigate("settings")}
          className="p-2.5 sm:p-3 bg-white dark:bg-slate-900 hover:bg-purple-50/50 dark:hover:bg-purple-950/25 border border-slate-200/60 dark:border-slate-800 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center gap-1.5 sm:gap-3 text-left transition-colors cursor-pointer group w-full"
        >
          <div className="p-2 bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-405 group-hover:scale-105 transition-transform rounded-xl shrink-0">
            <Bookmark className="h-4 w-4" />
          </div>
          <div className="min-w-0 w-full">
            <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">Bookmarks</p>
            <p className="text-[9px] text-slate-400 font-mono leading-none mt-1 sm:mt-0">{bookmarks.length} saved notes</p>
          </div>
        </motion.button>
      </motion.div>

      {/* DASHBOARD GRID: TWO MAIN COLUMNS FOR SCANNABLE BROWSING */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-6">
        
        {/* ======================================================== */}
        {/* LEFT COLUMN: ACTIVE STUDY GOALS & LECTURES (COL SPAN 7) */}
        {/* ======================================================== */}
        <div className="lg:col-span-7 space-y-6">

          {/* ACTIVE STUDY GOALS CARD PANEL */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 space-y-4" id="study-goals-widget">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded-lg">
                  <Target className="h-4 w-4" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Active Study Goals</h3>
              </div>
              <button
                onClick={() => setGoalFormOpen(!goalFormOpen)}
                className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/50 dark:hover:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-bold rounded-xl text-xs flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Plus className="h-3 w-3" /> Set Goal
              </button>
            </div>

            {/* INLINE ADD STUDY GOAL SCHEDULER FORM */}
            {goalFormOpen && (
              <form onSubmit={handleCreateGoal} className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200/65 dark:border-slate-800/80 space-y-3">
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider">Configure Focus Goal</h4>
                <div className="space-y-2">
                  <input
                    type="text"
                    required
                    placeholder="e.g. Solve AP Chemistry electrochemistry set..."
                    value={newGoalTitle}
                    onChange={(e) => setNewGoalTitle(e.target.value)}
                    className="w-full p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Subject</label>
                      <select
                        value={newGoalSubject}
                        onChange={(e) => setNewGoalSubject(e.target.value)}
                        className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white"
                      >
                        {subjects.map((sub) => (
                          <option key={sub.id} value={sub.id}>{sub.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Target Hours</label>
                      <input
                        type="number"
                        min={1}
                        max={12}
                        required
                        value={newGoalHours}
                        onChange={(e) => setNewGoalHours(Number(e.target.value))}
                        className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-mono text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Date Pledge</label>
                      <input
                        type="date"
                        required
                        value={newGoalDate}
                        onChange={(e) => setNewGoalDate(e.target.value)}
                        className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setGoalFormOpen(false)}
                    className="px-3 py-1.5 text-xs text-slate-500 hover:text-slate-800 font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1 shadow-sm"
                  >
                    <Check className="h-3.5 w-3.5" /> Save Goal
                  </button>
                </div>
              </form>
            )}

            {/* STUDY GOALS TRACKING LIST */}
            {studyGoals.length === 0 ? (
              <div className="py-8 text-center text-slate-400">
                <Check className="h-6 w-6 mx-auto text-slate-300 stroke-[3]" />
                <p className="text-xs font-bold mt-2">No active study goals logged.</p>
                <p className="text-[10px] mt-0.5 mt-1">Set customized milestones to streamline study sprints.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {studyGoals.map((goal) => {
                  const subObj = subjects.find(s => s.id === goal.subjectId);
                  const completionPercent = Math.min(100, Math.round((goal.completedHours / goal.targetHours) * 100));
                  
                  return (
                    <div 
                      key={goal.id}
                      className={`p-3.5 rounded-2xl border transition-all ${
                        goal.completed 
                          ? "bg-slate-50/50 dark:bg-slate-950/20 border-slate-100 dark:border-slate-850 opacity-80" 
                          : "bg-white dark:bg-slate-900 border-slate-200/50 dark:border-slate-800 hover:shadow-xs"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-2.5 min-w-0">
                          {/* Circle click toggle to complete */}
                          <button
                            onClick={() => toggleStudyGoal(goal.id)}
                            className={`mt-0.5 h-4.5 w-4.5 rounded-full border flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                              goal.completed 
                                ? "bg-emerald-500 border-emerald-500 text-white" 
                                : "border-slate-350 dark:border-slate-700 hover:border-indigo-600 text-transparent"
                            }`}
                          >
                            <Check className="h-3 w-3 stroke-[3]" />
                          </button>
                          
                          <div className="text-left min-w-0">
                            <h4 className={`text-xs font-bold leading-tight truncate ${
                              goal.completed ? "line-through text-slate-400" : "text-slate-800 dark:text-slate-100"
                            }`}>
                              {goal.title}
                            </h4>
                            <div className="flex items-center gap-1.5 mt-1 text-[9px] font-mono whitespace-nowrap text-slate-400">
                              <span className={`px-1.5 py-0.5 rounded-sm ${
                                subObj?.color === "indigo" ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300" :
                                subObj?.color === "emerald" ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300" :
                                "bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300"
                              }`}>
                                {subObj?.name || "AP Prep"}
                              </span>
                              <span>•</span>
                              <span>Pledge: {goal.dueDate}</span>
                              {goal.completed && (
                                <span className="inline-flex items-center font-bold text-emerald-600 dark:text-emerald-450 gap-0.5 pl-1 uppercase text-[8px]">
                                  <Sparkles className="h-2.5 w-2.5" /> Achieved (+50)
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Trash Button */}
                        <button
                          onClick={() => deleteStudyGoal(goal.id)}
                          className="text-slate-350 hover:text-rose-500 p-1 opacity-0 group-hover:opacity-100 hover:opacity-100 focus:opacity-100 lg:group-hover:opacity-100 transition-opacity rounded-sm cursor-pointer"
                          title="Purge goal"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {/* Micro Progress slider/helper lines */}
                      <div className="mt-3 space-y-1.5">
                        <div className="flex items-center justify-between text-[9px]">
                          <span className="font-mono text-slate-400">
                            Logged: <strong className="text-slate-705 dark:text-slate-205">{goal.completedHours}h</strong> / {goal.targetHours}h target
                          </span>
                          <span className="font-bold font-mono text-indigo-650 dark:text-indigo-400">{completionPercent}%</span>
                        </div>
                        
                        <div className="flex items-center gap-3">
                          {/* Actual progress track */}
                          <div className="flex-grow h-1.5 bg-slate-100 dark:bg-slate-950 rounded-full overflow-hidden">
                            <div 
                              className={`h-full transition-all duration-300 ${
                                goal.completed ? "bg-emerald-500" : "bg-indigo-600"
                              }`}
                              style={{ width: `${completionPercent}%` }}
                            ></div>
                          </div>

                          {/* Quick Hours Log triggers (+/- 0.5h) */}
                          {!goal.completed && (
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                onClick={() => updateStudyGoalProgress(goal.id, goal.completedHours - 0.5)}
                                disabled={goal.completedHours <= 0}
                                className="h-5 px-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-950 dark:hover:bg-slate-800 border border-slate-200/50 dark:border-slate-800 disabled:opacity-50 text-[10px] font-bold rounded-md font-mono text-slate-600 dark:text-slate-300 cursor-pointer"
                              >
                                -0.5
                              </button>
                              <button
                                onClick={() => updateStudyGoalProgress(goal.id, goal.completedHours + 0.5)}
                                className="h-5 px-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-950 dark:hover:bg-slate-800 border border-slate-200/50 dark:border-slate-800 text-[10px] font-bold rounded-md font-mono text-slate-600 dark:text-slate-300 cursor-pointer"
                              >
                                +0.5
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* SECURE ONLINE LIVE CLASSES SHORTCUT WIDGET */}
          {liveClasses?.some(c => c.status === "live" && (c.divisions.length === 0 || c.divisions.includes(currentUser.studentInfo?.division || "A"))) && (
            <div className="bg-rose-50/55 dark:bg-rose-950/10 border border-rose-200 dark:border-rose-950/40 p-5 rounded-3xl space-y-3 text-left animate-pulse" id="alert-live-classes-section">
              <div className="flex items-center justify-between">
                <span className="bg-rose-600 font-extrabold text-white text-[8px] tracking-wider uppercase px-2.5 py-0.5 rounded flex items-center gap-1 font-mono">
                  <span className="h-1.5 w-1.5 rounded-full bg-white block animate-ping"></span> Live Now
                </span>
                <span className="text-[10px] font-mono text-rose-600 font-bold uppercase">
                  Google Verified Entry
                </span>
              </div>
              
              {liveClasses.filter(c => c.status === "live" && (c.divisions.length === 0 || c.divisions.includes(currentUser.studentInfo?.division || "A"))).map(cls => (
                <div key={cls.id} className="flex justify-between items-center gap-3">
                  <div>
                    <h4 className="text-sm font-black text-slate-900 dark:text-white leading-tight">
                      {cls.title}
                    </h4>
                    <p className="text-[11px] text-slate-505 dark:text-slate-400 mt-1">
                      Lecturer: <strong>{cls.teacherName}</strong> • Real-time duration audited
                    </p>
                  </div>
                  <button
                    onClick={() => onNavigate("subjects", cls.subjectId)}
                    className="px-4 py-2 bg-rose-600 text-white rounded-xl text-xs font-bold shrink-0 hover:bg-rose-700 hover:scale-102 transition-all cursor-pointer"
                  >
                    Go Join Live
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* COMPACT LECTURES SCHEDULE CARD */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 space-y-3" id="today-classes-section">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Calendar className="h-4 w-4 text-indigo-500" /> Today's Lecture Schedule
              </h3>
              <span className="text-[10px] font-mono bg-slate-100 dark:bg-slate-950 border border-slate-200/55 dark:border-slate-850 px-2 py-0.5 rounded-md text-slate-500 font-bold uppercase">
                Mon Block A
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {TODAY_CLASSES.map((cls, idx) => (
                <div 
                  key={idx}
                  onClick={() => onNavigate("subjects", cls.subjectId)}
                  className="bg-slate-50/50 dark:bg-slate-950/30 hover:bg-white dark:hover:bg-slate-900 border border-slate-200 dark:border-slate-850 p-3 rounded-xl flex items-center gap-3 hover:shadow-xs transition-all text-left cursor-pointer group"
                >
                  <div className={`w-1 h-8 rounded-full ${
                    cls.color === "indigo" ? "bg-indigo-500" :
                    cls.color === "emerald" ? "bg-emerald-500" :
                    cls.color === "purple" ? "bg-purple-500" : "bg-rose-500"
                  }`}></div>

                  <div className="min-w-0 flex-1">
                    <span className="text-[9px] font-mono font-bold text-slate-400 uppercase">
                      {cls.period}
                    </span>
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {cls.name}
                    </h4>
                    <p className="text-[9px] text-slate-400 mt-0.5 truncate font-mono">
                      {(cls.time || "").split(" - ")[0]} • {cls.room}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ADVANCED SOCRATIC INTERACTIVE TUTOR */}
          <SocratesTutor />
        </div>

        {/* ======================================================== */}
        {/* RIGHT COLUMN: ASSIGNMENTS & BULLETINS (COL SPAN 5) */}
        {/* ======================================================== */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* ASSIGNMENTS SECTION (COMPACT WITH CHANCE OF REVEAL) */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 space-y-3" id="due-assignments-section">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <FileText className="h-4 w-4 text-rose-500" /> Homework Due
              </h3>
              <span className="text-[10px] font-sans font-bold text-rose-600 dark:text-rose-450 bg-rose-50 dark:bg-rose-950/20 px-2 py-0.5 rounded-full">
                {pendingAssignments.length} Pending
              </span>
            </div>

            {pendingAssignments.length === 0 ? (
              <div className="bg-slate-50 dark:bg-slate-950/20 p-6 rounded-2xl text-center space-y-1">
                <CheckCircle className="h-7 w-7 text-emerald-500 mx-auto" />
                <p className="text-xs font-bold text-slate-700 dark:text-slate-200">All homework checked in!</p>
                <p className="text-[10px] text-slate-400">Nothing outstanding for this week.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {pendingAssignments.map((assign) => {
                  const subObj = subjects.find(s => s.id === assign.subjectId);
                  const isExpanded = expandedAssignmentId === assign.id;
                  const isResponding = activeSubmissionId === assign.id;
                  
                  return (
                    <div 
                      key={assign.id}
                      className="bg-slate-50/50 dark:bg-slate-950/30 border border-slate-150/80 dark:border-slate-850 p-3 rounded-xl transition-all"
                    >
                      {/* Compact Header click to expand */}
                      <div 
                        onClick={() => setExpandedAssignmentId(isExpanded ? null : assign.id)}
                        className="flex items-center justify-between gap-2 cursor-pointer group"
                      >
                        <div className="min-w-0 text-left">
                          <span className={`inline-block px-1.5 py-0.5 rounded-sm text-[8px] font-bold uppercase ${
                            subObj?.color === "indigo" ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-350" :
                            subObj?.color === "emerald" ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-350" :
                            "bg-purple-50 text-purple-700 dark:bg-purple-950 dark:text-purple-350"
                          }`}>
                            {subObj?.name || "General"}
                          </span>
                          <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-1 truncate group-hover:text-indigo-650 dark:group-hover:text-indigo-400 transition-colors">
                            {assign.title}
                          </h4>
                          <span className="text-[10px] font-mono text-rose-505 font-medium block mt-0.5">
                            Due {assign.dueDate}
                          </span>
                        </div>
                        <div className="text-slate-400 shrink-0">
                          {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                        </div>
                      </div>

                      {/* Collapsed Description & Solve action */}
                      {isExpanded && (
                        <div className="mt-3.5 space-y-3.5 border-t border-slate-100 dark:border-slate-800 pt-3 text-left">
                          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-sans">
                            {assign.description}
                          </p>
                          <p className="text-[9px] font-mono text-slate-400">
                            Points weight: <strong className="text-indigo-600 dark:text-indigo-300 font-bold">{assign.points} Marks</strong>
                          </p>

                          {isResponding ? (
                            <div className="space-y-2 pt-1" id="assignment-response-box">
                              <textarea
                                rows={2}
                                value={submissionCodeText}
                                onChange={(e) => setSubmissionCodeText(e.target.value)}
                                placeholder="Paste report link or write response solution..."
                                className="w-full p-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white focus:outline-hidden"
                              />
                              <div className="flex justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSubmissionCodeText("");
                                    setActiveSubmissionId(null);
                                  }}
                                  className="px-2.5 py-1 text-[10px] bg-slate-100 hover:bg-slate-200 dark:bg-slate-850 text-slate-600 dark:text-slate-300 font-bold rounded-md"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleAssignmentHandIn(assign.id)}
                                  className="px-3 py-1 bg-indigo-650 hover:bg-indigo-700 text-white font-bold rounded-md text-[10px] cursor-pointer"
                                >
                                  Hand In
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex gap-2">
                              <button
                                onClick={() => {
                                  setActiveSubmissionId(assign.id);
                                  setSubmissionCodeText("");
                                }}
                                className="flex-1 py-1.5 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white text-[10px] font-bold rounded-lg transition-colors cursor-pointer"
                              >
                                🚀 Submit Solution Paper
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  triggerMessengerRedirect(
                                    assign.subjectId || "subj-phys",
                                    `Hello, I would like advice on the assignments homework task: "${assign.title}". Could you clarify the expected criteria?`
                                  );
                                  onNavigate("messenger");
                                }}
                                className="px-3 py-1.5 bg-teal-50 dark:bg-teal-950/20 text-teal-600 dark:text-teal-400 border border-teal-200 dark:border-teal-900/40 hover:bg-teal-100 dark:hover:bg-teal-900/40 text-[10px] font-bold rounded-lg transition-colors cursor-pointer flex items-center gap-1 shrink-0 font-extrabold"
                              >
                                <MessageSquare className="h-3.5 w-3.5" /> Ask Teacher
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* RECENT ANNOUNCEMENTS (CLEAN BULLETIN NOTIFICATION BULLETS) */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 space-y-3" id="recent-announcements-section">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Megaphone className="h-4 w-4 text-emerald-500" /> School Notices
              </h3>
              <button
                onClick={() => onNavigate("notices")}
                className="text-xs font-bold text-indigo-650 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                All
              </button>
            </div>

            <div className="space-y-2">
              {recentAnnouncements.map((ann) => {
                const subObj = subjects.find(s => s.id === ann.subjectId);
                const isExpanded = expandedAnnouncementId === ann.id;
                const thumbsUpReacts = Object.values(ann.reactions).filter(v => v === "👍").length;

                return (
                  <div 
                    key={ann.id}
                    className="bg-slate-50/50 dark:bg-slate-950/30 border border-slate-150/80 dark:border-slate-850 p-3 rounded-xl hover:border-slate-200 transition-all text-left"
                  >
                    {/* Compact layout expand trigger */}
                    <div 
                      onClick={() => setExpandedAnnouncementId(isExpanded ? null : ann.id)}
                      className="flex items-start justify-between gap-3 cursor-pointer group"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[9px] font-bold font-mono text-slate-400">
                            {(ann.createdByName || "").split(" ")[0]}
                          </span>
                          <span className="text-[8px] px-1 background-indigo font-mono bg-slate-100 dark:bg-slate-800 text-slate-500 rounded">
                            {subObj ? subObj.code : "General"}
                          </span>
                          {ann.isPinned && (
                            <Pin className="h-2.5 w-2.5 text-emerald-500 fill-emerald-500 rotate-45 shrink-0" />
                          )}
                        </div>
                        <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate group-hover:text-indigo-650 dark:group-hover:text-indigo-400 transition-colors mt-1">
                          {ann.title}
                        </h4>
                      </div>
                      <div className="text-slate-400 pt-0.5">
                        {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                      </div>
                    </div>

                    {/* Announcement Expanded View (No walls of text until expanded!) */}
                    {isExpanded && (
                      <div className="mt-2.5 pt-2.5 border-t border-slate-100 dark:border-slate-800 text-left space-y-2 font-sans">
                        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                          {ann.content}
                        </p>
                        <div className="flex items-center justify-between text-[9px] text-slate-400 pt-1">
                          <span>📅 {new Date(ann.createdAt).toLocaleDateString()}</span>
                          {ann.attachmentName && (
                            <span className="font-mono text-indigo-600">📎 {ann.attachmentName}</span>
                          )}
                        </div>

                        {/* Fast inline thumbs up reaction */}
                        <div className="flex justify-end pt-1">
                          <button
                            onClick={() => addReaction(ann.id, "👍")}
                            className="px-2 py-1 bg-white hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 text-[10px] text-slate-550 border border-slate-200/50 dark:border-slate-800 rounded-md font-bold flex items-center gap-1 cursor-pointer transition-colors"
                          >
                            <ThumbsUp className="h-2.5 w-2.5 fill-amber-450" /> Like ({thumbsUpReacts})
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
          
        </div>

      </div>

    </div>
  );
};
