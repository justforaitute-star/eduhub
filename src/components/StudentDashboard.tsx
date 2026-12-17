import React, { useCallback, useEffect, useState } from "react";
import { useApp } from "../AppContext";
import { auth, authFetch } from "../firebase";
import { 
  Calendar, 
  BookOpen, 
  Clock, 
  FileText, 
  Megaphone, 
  ChevronRight, 
  Sparkles,
  ChevronDown,
  ChevronUp,
  Radio,
  Gamepad,
  MessageSquare,
  PlayCircle,
  GripVertical,
  MoveLeft,
  MoveRight,
  RotateCcw,
  Award,
  X,
  Printer,
  Eye,
  Bus
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { ERPReportCard } from "../types";

interface StudentDashboardProps {
  onNavigate: (view: string, targetId?: string) => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({ onNavigate }) => {
  const { 
    currentUser, 
    subjects, 
    assignments, 
    announcements, 
    liveClasses,
    submitAssignment,
    triggerPushSimulation,
    triggerMessengerRedirect,
    erpTimetableSlots,
    erpReportCards,
    busVehicles,
    busRoutes,
    studentBusAssignments,
    firebaseUser
  } = useApp();

  // Submission helper states
  const [expandedAssignId, setExpandedAssignId] = useState<string | null>(null);
  const [expandedAnnId, setExpandedAnnId] = useState<string | null>(null);
  const [submissionId, setSubmissionId] = useState<string | null>(null);
  const [solutionText, setSolutionText] = useState("");
  const [activeTranscript, setActiveTranscript] = useState<ERPReportCard | null>(null);
  const [cloudAssignments, setCloudAssignments] = useState<any[]>([]);
  const [cloudGradeLabel, setCloudGradeLabel] = useState<string | null>(null);
  const [cloudDivLabel, setCloudDivLabel] = useState<string | null>(null);

  const loadCloudAcademicFeed = useCallback(async () => {
    if (!auth.currentUser) return;
    try {
      const [meRes, feedRes] = await Promise.all([
        authFetch("/api/ecosystem/me"),
        authFetch("/api/ecosystem/academic/feed"),
      ]);
      if (meRes.ok) {
        const me = await meRes.json();
        if (me?.student) {
          setCloudGradeLabel(me.student.grade || null);
          setCloudDivLabel(me.student.division || null);
        }
      }
      if (feedRes.ok) {
        const feed = await feedRes.json();
        if (Array.isArray(feed.assignments)) {
          setCloudAssignments(feed.assignments);
        }
      }
    } catch {
      // Fall back to local cache gracefully in demo mode
    }
  }, []);

  useEffect(() => {
    if (firebaseUser || auth.currentUser) {
      void loadCloudAcademicFeed();
    }
  }, [firebaseUser, loadCloudAcademicFeed]);

  useEffect(() => {
    const onRealtime = () => {
      if (auth.currentUser) {
        void loadCloudAcademicFeed();
      }
    };
    window.addEventListener("eduhub-realtime", onRealtime);
    return () => window.removeEventListener("eduhub-realtime", onRealtime);
  }, [loadCloudAcademicFeed]);

  // Map primary subjects for "Continue Learning"
  const PRIMARY_SUBJECT_CARDS = [
    { name: "Mathematics", desc: "Advanced Calculus & Master Integrals", code: "MTH-401", id: "subj-math", color: "purple", chapter: "Chapter 7: Integrals" },
    { name: "Physics", desc: "Laws of motion & Mechanics Prep", code: "PHY-301", id: "subj-phys", color: "indigo", chapter: "Chapter 5: Heat Transfer" },
    { name: "Chemistry", desc: "Carbon bonding & Catalyst hydration", code: "CHM-202", id: "subj-chem", color: "emerald", chapter: "Chapter 3: Alkenes" },
    { name: "English", desc: "World Classical Prose & Rhetoric", code: "LIT-112", id: "subj-lit", color: "rose", chapter: "Chapter 4: Classic Irony" }
  ];

  const [subjectCards, setSubjectCards] = React.useState(() => {
    const saved = currentUser ? localStorage.getItem(`student-subject-order-${currentUser.id}`) : null;
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      } catch (e) {
        console.error("Failed to parse saved subject order", e);
      }
    }
    return PRIMARY_SUBJECT_CARDS;
  });

  const [draggedIndex, setDraggedIndex] = React.useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = React.useState<number | null>(null);
  const [isCustomizingGrid, setIsCustomizingGrid] = React.useState(false);

  if (!currentUser || currentUser.role !== "student") return null;
  const grade = cloudGradeLabel || currentUser.studentInfo?.grade || "Grade 11";
  const studentDivision = cloudDivLabel || currentUser.studentInfo?.division || "A";

  // Merge PostgreSQL class assignments (when signed in) with existing local workspace items
  const mergedAssignments = [
    ...cloudAssignments.map((ca) => ({
      id: ca.id,
      title: ca.title,
      description: ca.description || "",
      dueDate: ca.dueDate || "2026-06-30",
      subjectId: ca.subjectId || "subj-phys",
      grade,
      points: ca.points || 100,
      submitted: false,
      divisions: [studentDivision],
    })),
    ...(assignments || []).filter((a) => !cloudAssignments.some((ca) => ca.title === a.title)),
  ];

  // Filter assignments & announcements matching student's division separation
  const classAssignments = mergedAssignments.filter(a => !a.divisions || a.divisions.length === 0 || a.divisions.includes(studentDivision));
  const pendingAssignments = classAssignments.filter(a => !a.submitted).slice(0, 3);

  const classAnnouncements = (announcements || []).filter(ann => !ann.divisions || ann.divisions.length === 0 || ann.divisions.includes(studentDivision));
  const recentAnnouncements = classAnnouncements.slice(0, 3);

  // Dynamic class schedule from ERP Course Scheduler
  const DAYS_OF_WEEK = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const currentDayName = DAYS_OF_WEEK[new Date().getDay()] || "Monday";
  const dayToFilter = ["Saturday", "Sunday"].includes(currentDayName) ? "Monday" : currentDayName;
  const todaySlots = (erpTimetableSlots || []).filter(slot => slot.grade === grade && slot.day === dayToFilter);

  const TODAY_CLASSES = todaySlots.length > 0 
    ? todaySlots.map((slot, idx) => {
        const sub = subjects.find(s => s.name.toLowerCase().includes(slot.subject.toLowerCase()) || s.id === slot.subjectId);
        return {
          period: `Period ${idx + 1}`,
          time: slot.time,
          duration: "80 mins",
          name: slot.subject,
          room: slot.room,
          subjectId: sub?.id || "subj-math",
          color: slot.subject.toLowerCase().includes("phys") ? "indigo" : 
                 slot.subject.toLowerCase().includes("chem") ? "emerald" :
                 slot.subject.toLowerCase().includes("math") ? "purple" : "rose"
        };
      })
    : [
        { period: "Period 1", time: "08:30 AM", duration: "80 mins", name: "AP Physics: Mechanics", room: "Lab Room 402", subjectId: "subj-phys", color: "indigo" },
        { period: "Period 2", time: "10:10 AM", duration: "80 mins", name: "Organic Chemistry", room: "Chem Hall B", subjectId: "subj-chem", color: "emerald" },
        { period: "Period 3", time: "12:30 PM", duration: "80 mins", name: "Advanced Calculus BC", room: "Room 109", subjectId: "subj-math", color: "purple" },
        { period: "Period 4", time: "02:10 PM", duration: "80 mins", name: "World Literature Honors", room: "Library West Wing", subjectId: "subj-lit", color: "rose" }
      ];

  const studentReportCards = (erpReportCards || []).filter(rc => rc.studentId === currentUser.id || rc.studentName === currentUser.name);

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;
    setDragOverIndex(index);
  };

  const handleDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    if (draggedIndex === null) return;

    const updated = [...subjectCards];
    const [draggedItem] = updated.splice(draggedIndex, 1);
    updated.splice(targetIndex, 0, draggedItem);

    setSubjectCards(updated);
    localStorage.setItem(`student-subject-order-${currentUser.id}`, JSON.stringify(updated));
    setDraggedIndex(null);
    setDragOverIndex(null);

    triggerPushSimulation("✨ Layout Customized", `Moved ${draggedItem.name} widget successfully.`);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const moveSubjectField = (index: number, direction: "left" | "right") => {
    const targetIndex = direction === "left" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= subjectCards.length) return;

    const updated = [...subjectCards];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;

    setSubjectCards(updated);
    localStorage.setItem(`student-subject-order-${currentUser.id}`, JSON.stringify(updated));
    triggerPushSimulation("✨ Layout Customized", `Shuffled ${temp.name} button order.`);
  };

  const resetSubjectLayout = () => {
    setSubjectCards(PRIMARY_SUBJECT_CARDS);
    localStorage.removeItem(`student-subject-order-${currentUser.id}`);
    triggerPushSimulation("🔄 Layout Reset", "Restored default subject widget configuration.");
  };

  const handleHandIn = (id: string) => {
    if (!solutionText.trim()) {
      triggerPushSimulation("⚠️ Answers Required", "Please enter a solution statement or notes first before submitting.");
      return;
    }
    submitAssignment(id, solutionText);
    if (auth.currentUser && cloudAssignments.some((c) => c.id === id)) {
      void authFetch(`/api/ecosystem/academic/assignments/${id}/submit`, {
        method: "POST",
        body: JSON.stringify({ submissionText: solutionText }),
      }).catch(() => {});
    }
    setSolutionText("");
    setSubmissionId(null);
    triggerPushSimulation("🎉 Submitted", "Your assignment solution has been uploaded securely!");
  };

  return (
    <div className="space-y-8 text-left font-sans" id="student-main-dashboard">
      
      {/* 1. VISUALLY DELIGHTFUL GREETING HEADER */}
      <div className="bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-800 text-white rounded-[2rem] p-6 md:p-8 relative overflow-hidden shadow-md">
        <div className="absolute right-0 bottom-0 w-80 h-80 bg-white/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute left-1/3 top-0 w-32 h-32 bg-yellow-400/10 rounded-full blur-2xl pointer-events-none"></div>

        <div className="relative z-10 space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 rounded-full text-[11px] font-bold uppercase tracking-wider backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-yellow-300 fill-yellow-300" /> 
            Primary Workspace • {grade}
          </div>
          <h1 className="text-3.5xl md:text-4.5xl font-black tracking-tight leading-tight">
            Hi, {currentUser.name}! Let's learn.
          </h1>
          <p className="text-sm text-indigo-100 max-w-xl leading-relaxed">
            Your learning path is ready for today. Select a subject below or check your classes to get started!
          </p>
        </div>
      </div>

      {/* 2. DYNAMIC LIVE CLASSES INDICATOR AREA */}
      {liveClasses?.some(c => c.status === "live" && (c.divisions.length === 0 || c.divisions.includes(studentDivision))) && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-rose-50 dark:bg-rose-950/10 border border-rose-200 dark:border-rose-950/30 p-5 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 animate-pulse text-left"
          id="alert-live-sessions"
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="bg-rose-600 text-white font-black text-[9px] px-2 py-0.5 rounded uppercase tracking-widest font-mono">
                Live Now
              </span>
              <span className="text-[10px] text-rose-650 dark:text-rose-455 font-mono font-bold">Real-time Class Portal Open</span>
            </div>
            {liveClasses.filter(c => c.status === "live" && (c.divisions.length === 0 || c.divisions.includes(studentDivision))).map(cl => (
              <h3 key={cl.id} className="text-sm font-black text-rose-955 dark:text-rose-100">
                {cl.title} &mdash; taught by {cl.teacherName}
              </h3>
            ))}
          </div>

          {liveClasses.filter(c => c.status === "live" && (c.divisions.length === 0 || c.divisions.includes(studentDivision))).slice(0, 1).map(cl => (
            <button
              key={cl.id}
              onClick={() => onNavigate("subject", cl.subjectId)}
              className="px-5 py-2.5 bg-rose-650 hover:bg-rose-700 text-white font-heavy text-xs rounded-xl cursor-pointer shadow-sm transition-all flex items-center gap-1.5 shrink-0"
            >
              <Radio className="h-4.5 w-4.5 text-white" /> Join Active Class
            </button>
          ))}
        </motion.div>
      )}

      {/* ERP REPORT CARD / TRANSCRIPT NOTIFICATION */}
      {studentReportCards.length > 0 && (
        <div className="bg-amber-50 dark:bg-amber-950/10 border border-amber-200 dark:border-amber-950/30 p-5 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-left" id="student-gpa-banner">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="bg-amber-550 text-white font-black text-[9px] px-2 py-0.5 rounded uppercase tracking-widest font-mono">
                Official Release
              </span>
              <span className="text-[10px] text-amber-700 dark:text-amber-450 font-mono font-bold">Academic Transcript Compiled</span>
            </div>
            <h3 className="text-sm font-black text-slate-850 dark:text-amber-100">
              Your report card for {studentReportCards[0].term} is published with a cumulative <strong className="text-amber-605 dark:text-amber-400 font-mono text-base">{(studentReportCards[0].cumulativeGPA ?? studentReportCards[0].gpa ?? 0).toFixed(2)} GPA</strong>!
            </h3>
          </div>
          <button
            onClick={() => setActiveTranscript(studentReportCards[0])}
            className="px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl cursor-pointer shadow-md shadow-amber-900/20 transition-all shrink-0 flex items-center gap-1.5 uppercase tracking-wider"
          >
            🏆 View My Transcript
          </button>
        </div>
      )}

      {/* ASSIGNED SCHOOL BUS QUICK TRACKER */}
      {(() => {
        const myBusAssign = studentBusAssignments?.find((a) => a.studentId === currentUser.id) || studentBusAssignments?.[0];
        const myVehicle = busVehicles?.find((v) => v.id === myBusAssign?.busId);
        const myRoute = busRoutes?.find((r) => r.id === myBusAssign?.routeId);
        const myStop = myRoute?.stops.find((s) => s.id === myBusAssign?.stopId);
        if (!myBusAssign || !myVehicle) return null;
        return (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-xl shrink-0">
                <Bus className="h-5 w-5" />
              </div>
              <div className="text-xs">
                <div className="font-bold text-slate-900 dark:text-white flex flex-wrap items-center gap-1.5">
                  <span>{myVehicle.busNumber}</span>
                  <span className="text-slate-400">·</span>
                  <span>{myRoute?.name}</span>
                  <span className="text-slate-400">·</span>
                  <span className="font-mono tabular-nums text-indigo-600 dark:text-indigo-400">
                    ETA {myVehicle.etaMinutes} min
                  </span>
                </div>
                <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                  Stop #{myStop?.order || 1}: {myStop?.name || "Main Stop"} ({myStop?.scheduledTime || "07:45 AM"})
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("bus")}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl cursor-pointer whitespace-nowrap shrink-0 transition-colors"
            >
              Open Bus Map
            </button>
          </div>
        );
      })()}

      {/* MAIN TWO-COLUMN DASHBOARD GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN: WHAT TO DO TODAY & STUDY PROGRESS */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* A. CONTINUE LEARNING PORTAL TILES */}
          <div className="space-y-4" id="continue-learning-section">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-2">
              <h2 className="text-base font-black text-slate-850 dark:text-white flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-indigo-500" /> Continue Learning
              </h2>
              <div className="flex items-center gap-2 justify-end sm:justify-start">
                <button
                  type="button"
                  onClick={() => setIsCustomizingGrid(!isCustomizingGrid)}
                  className={`px-3 py-1 text-[11px] font-extrabold rounded-lg cursor-pointer border transition-all flex items-center gap-1 ${
                    isCustomizingGrid 
                      ? "bg-indigo-600 border-indigo-700 text-white shadow-xs" 
                      : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-850"
                  }`}
                >
                  {isCustomizingGrid ? "✨ Finish Customizing" : "⚙️ Customize Layout"}
                </button>
                {localStorage.getItem(`student-subject-order-${currentUser.id}`) && (
                  <button
                    type="button"
                    onClick={resetSubjectLayout}
                    className="p-1 px-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-250 hover:border-slate-300 dark:hover:border-slate-700 transition-all cursor-pointer flex items-center gap-1"
                    title="Reset to default order"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span className="text-[10px] font-bold hidden sm:inline">Reset</span>
                  </button>
                )}
              </div>
            </div>
            
            {isCustomizingGrid && (
              <p className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/20 p-2.5 rounded-xl border border-indigo-150/40 dark:border-indigo-900/30">
                💡 <strong>How to organize:</strong> Drag and drop the cards below using their left handle, or click the directional arrows (<MoveLeft className="h-2.5 w-2.5 inline mx-0.5" /> <MoveRight className="h-2.5 w-2.5 inline mx-0.5" />) to shift their position.
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {subjectCards.map((card, index) => {
                const isDraggingThis = draggedIndex === index;
                const isDroppingOver = dragOverIndex === index;
                return (
                  <div 
                    key={card.id}
                    draggable={isCustomizingGrid}
                    onDragStart={(e) => handleDragStart(e, index)}
                    onDragOver={(e) => handleDragOver(e, index)}
                    onDrop={(e) => handleDrop(e, index)}
                    onDragEnd={handleDragEnd}
                    className={`bg-white dark:bg-slate-900 border p-4.5 rounded-2xl flex flex-col justify-between hover:shadow-xs transition-all text-left relative select-none ${
                      isCustomizingGrid 
                        ? "border-dashed border-indigo-400 dark:border-indigo-650 cursor-grab active:cursor-grabbing hover:bg-slate-50/40 dark:hover:bg-slate-950/10" 
                        : "border-slate-200 dark:border-slate-850"
                    } ${isDraggingThis ? "opacity-30 scale-95" : ""} ${
                      isDroppingOver ? "bg-indigo-50/30 dark:bg-indigo-950/10 border-indigo-500 scale-[1.01]" : ""
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 overflow-hidden">
                          {isCustomizingGrid && (
                            <span className="text-indigo-500 cursor-grab shrink-0 p-0.5 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 rounded">
                              <GripVertical className="h-4 w-4" />
                            </span>
                          )}
                          <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold tracking-tight uppercase shrink-0 ${
                            card.color === "indigo" ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-400" :
                            card.color === "emerald" ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400" :
                            card.color === "purple" ? "bg-purple-50 text-purple-700 dark:bg-purple-950 dark:text-purple-400" :
                            "bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-450"
                          }`}>
                            {card.code}
                          </span>
                        </div>
                        {isCustomizingGrid ? (
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                moveSubjectField(index, "left");
                              }}
                              disabled={index === 0}
                              className="p-1 px-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 rounded-lg disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                              title="Move Left / Shovel Up"
                            >
                              <MoveLeft className="h-3 w-3 text-slate-650 dark:text-slate-300" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                moveSubjectField(index, "right");
                              }}
                              disabled={index === subjectCards.length - 1}
                              className="p-1 px-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-755 rounded-lg disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                              title="Move Right / Shovel Down"
                            >
                              <MoveRight className="h-3 w-3 text-slate-650 dark:text-slate-300" />
                            </button>
                          </div>
                        ) : (
                          <span className="text-[10px] text-slate-400 font-medium font-sans truncate ml-2">
                            {card.chapter}
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm font-black text-slate-805 dark:text-white truncate mt-1">
                        {card.name} Workspace
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-tight">
                        {card.desc}
                      </p>
                    </div>

                    <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between">
                      <span className="text-[10px] text-slate-450 font-mono font-bold">
                        {isCustomizingGrid ? "Drag handle or click arrows" : "Progress logged"}
                      </span>
                      {isCustomizingGrid ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-slate-400 uppercase tracking-tight">
                          Position {index + 1}
                        </span>
                      ) : (
                        <button
                          onClick={() => onNavigate("subject", card.id)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-305 transition-colors cursor-pointer"
                        >
                          Enter Portal <ChevronRight className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* B. TODAY'S CLASSES TIMELINE SCHEDULE */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-850 p-5 rounded-2xl space-y-4" id="todays-classes-section">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Calendar className="h-4.5 w-4.5 text-indigo-500" /> Today's Lecture Schedule
              </h3>
              <span className="text-[10px] font-mono text-slate-400 dark:text-slate-505 font-bold uppercase tracking-wider">
                Audited Block Session
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {TODAY_CLASSES.map((cls, index) => (
                <div 
                  key={index}
                  onClick={() => onNavigate("subject", cls.subjectId)}
                  className="bg-slate-50/50 dark:bg-slate-950/40 hover:bg-white dark:hover:bg-slate-900 border border-slate-150 dark:border-slate-850 p-3.5 rounded-xl flex items-center gap-3.5 cursor-pointer hover:shadow-xs transition-all text-left group"
                >
                  <div className={`w-1 bg-slate-300 h-10 rounded-full shrink-0 ${
                    cls.color === "indigo" ? "bg-indigo-500" :
                    cls.color === "emerald" ? "bg-emerald-500" :
                    cls.color === "purple" ? "bg-purple-500" : "bg-rose-500"
                  }`}></div>
                  
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[9px] font-mono font-bold text-slate-400 uppercase leading-none">
                        {cls.period}
                      </span>
                      <span className="text-[9px] font-mono font-medium text-slate-400 leading-none">
                        {cls.time} ({cls.duration})
                      </span>
                    </div>
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-150 mt-1 truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {cls.name}
                    </h4>
                    <p className="text-[10px] font-mono text-slate-450 truncate mt-0.5">
                      Room: <strong className="text-slate-600 dark:text-slate-300">{cls.room}</strong>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: DUE SOON & NOTICES EXPANDABLES */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* C. UPCOMING ASSIGNMENTS (DUE SOON) */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-850 p-5 rounded-2xl space-y-4" id="upcoming-assignments-widget">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-815 pb-2.5">
              <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                <FileText className="h-4.5 w-4.5 text-rose-500" /> Due Soon
              </h3>
              <button
                onClick={() => onNavigate("calendar")}
                className="text-[10px] font-bold text-indigo-650 dark:text-indigo-400 hover:underline"
              >
                Full Planner
              </button>
            </div>

            {pendingAssignments.length === 0 ? (
              <div className="text-center py-6 text-slate-400 text-xs">
                🎉 No pending assignments! Completed.
              </div>
            ) : (
              <div className="space-y-3">
                {pendingAssignments.map((assign) => {
                  const isExpanded = expandedAssignId === assign.id;
                  const isSolving = submissionId === assign.id;
                  const sub = subjects.find(s => s.id === assign.subjectId);

                  return (
                    <div 
                      key={assign.id}
                      className="border border-slate-150 dark:border-slate-850 rounded-xl p-3 bg-slate-50/50 dark:bg-slate-950/20 text-left"
                    >
                      <div 
                        onClick={() => setExpandedAssignId(isExpanded ? null : assign.id)}
                        className="flex items-center justify-between gap-1.5 cursor-pointer select-none"
                      >
                        <div className="min-w-0">
                          <span className="text-[8px] font-mono font-bold uppercase tracking-tight text-slate-400">
                            {sub ? sub.code : "General"}
                          </span>
                          <h4 className="text-xs font-bold text-slate-850 dark:text-slate-200 mt-0.5 truncate select-all">
                            {assign.title}
                          </h4>
                          <span className="text-[10px] font-mono text-rose-505 block leading-none mt-1">
                            Due {assign.dueDate}
                          </span>
                        </div>
                        <div className="text-slate-400">
                          {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                        </div>
                      </div>

                      {/* Expanded Section with Hand in solutions */}
                      {isExpanded && (
                        <div className="border-t border-slate-150 dark:border-slate-850 mt-2.5 pt-2.5 space-y-3">
                          <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-normal">
                            {assign.description}
                          </p>

                          {isSolving ? (
                            <div className="space-y-2">
                              <textarea
                                value={solutionText}
                                onChange={(e) => setSolutionText(e.target.value)}
                                placeholder="Paste text or links to submit homework..."
                                className="w-full text-xs p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white focus:outline-hidden"
                                rows={2}
                              />
                              <div className="flex justify-end gap-1">
                                <button
                                  type="button"
                                  onClick={() => setSubmissionId(null)}
                                  className="px-2 py-1 bg-slate-100 text-[10px] font-bold rounded text-slate-600"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  className="px-2.5 py-1 bg-indigo-650 text-white text-[10px] font-bold rounded"
                                  onClick={() => handleHandIn(assign.id)}
                                >
                                  Submit
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex gap-2">
                              <button
                                onClick={() => {
                                  setSubmissionId(assign.id);
                                  setSolutionText("");
                                }}
                                className="flex-1 py-1 bg-slate-900 hover:bg-slate-850 text-white text-[10px] font-bold rounded"
                              >
                                Submit Answers
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  triggerMessengerRedirect(
                                    assign.subjectId || "subj-phys",
                                    `Hello, I need some guidance with the "${assign.title}" homework sheet. Could we schedule brief checkpoints?`
                                  );
                                  onNavigate("messenger");
                                }}
                                className="px-2.5 py-1 text-teal-600 hover:scale-101 border border-teal-200 text-[10px] font-extrabold rounded bg-teal-50/50"
                              >
                                Ask Teacher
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

          {/* D. RECENT ANNOUNCEMENTS (SCHOOL NOTICES EXPANDABLES) */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-850 p-5 rounded-2xl space-y-4" id="recent-announcements-widget">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-815 pb-2.5">
              <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Megaphone className="h-4.5 w-4.5 text-emerald-505" /> School Notices
              </h3>
              <button
                onClick={() => onNavigate("notices")}
                className="text-[10px] font-bold text-indigo-650 dark:text-indigo-400 hover:underline"
              >
                All
              </button>
            </div>

            {recentAnnouncements.length === 0 ? (
              <div className="text-center py-6 text-slate-400 text-xs text-left">
                No new notices broadcast this week.
              </div>
            ) : (
              <div className="space-y-3">
                {recentAnnouncements.map((ann) => {
                  const isExpanded = expandedAnnId === ann.id;
                  
                  return (
                    <div 
                      key={ann.id}
                      className="border border-slate-150 dark:border-slate-850 rounded-xl p-3 bg-slate-50/50 dark:bg-slate-950/20 text-left"
                    >
                      <div 
                        onClick={() => setExpandedAnnId(isExpanded ? null : ann.id)}
                        className="flex items-center justify-between gap-1.5 cursor-pointer select-none"
                      >
                        <div className="min-w-0">
                          <span className="text-[8px] font-mono font-bold text-slate-400 uppercase">
                            {ann.createdByName.split(" ")[0]}
                          </span>
                          <h4 className="text-xs font-bold text-slate-805 dark:text-slate-100 truncate">
                            {ann.title}
                          </h4>
                        </div>
                        <div className="text-slate-400">
                          {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="border-t border-slate-150 dark:border-slate-850 mt-2.5 pt-2.5 text-[11px] text-slate-650 dark:text-slate-400 leading-relaxed space-y-1">
                          <p>{ann.content}</p>
                          <span className="text-[9px] text-slate-400 block pt-1 font-mono">Pinned on {new Date(ann.createdAt).toLocaleDateString()}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>

      </div>

      {/* 5. REGISTRAR GRADEBOOK TRANSCRIPT MODAL OVERLAY */}
      <AnimatePresence>
        {activeTranscript && (
          <div className="fixed inset-0 z-55 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 max-w-3xl w-full rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden"
            >
              {/* Header */}
              <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900/40">
                <div className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-amber-500" />
                  <span className="font-extrabold text-sm uppercase tracking-wider text-slate-700 dark:text-slate-350">
                    Official Student Transcript Portal
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => window.print()}
                    className="p-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
                    title="Print Academic Records"
                  >
                    <Printer className="h-3.5 w-3.5" /> Print Transcript
                  </button>
                  <button
                    onClick={() => setActiveTranscript(null)}
                    className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-650 rounded-lg transition-colors cursor-pointer"
                  >
                    <X className="h-4.5 w-4.5" />
                  </button>
                </div>
              </div>

              {/* Certificate Sheet Body */}
              <div className="p-8 space-y-6 max-h-[75vh] overflow-y-auto" id="printable-transcript-area">
                <div className="border-4 border-double border-slate-250 dark:border-slate-800 p-6 rounded-xl space-y-6 relative overflow-hidden bg-slate-50/20">
                  
                  {/* Subtle watermark seal logo */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-3 pointer-events-none select-none">
                    <svg className="w-96 h-96 text-slate-400" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    </svg>
                  </div>

                  {/* Header Title block */}
                  <div className="text-center space-y-1 z-10 relative">
                    <h2 className="text-xl font-black uppercase tracking-widest text-slate-850 dark:text-white">
                      Ark Academy of Sciences
                    </h2>
                    <p className="text-[10px] uppercase font-mono tracking-widest text-slate-400 font-bold">
                      OFFICIAL SCHOLASTIC REPORT CARD • EST. 2026
                    </p>
                    <div className="w-16 h-0.5 bg-amber-500 mx-auto mt-2.5"></div>
                  </div>

                  {/* Student Credentials Row */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs pt-4 border-b border-slate-200/60 dark:border-slate-800/60 pb-4 z-10 relative">
                    <div>
                      <span className="text-slate-400 block font-medium">Student Name</span>
                      <strong className="text-slate-800 dark:text-white text-sm">{activeTranscript.studentName}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block font-medium">Academic Year</span>
                      <strong className="text-slate-800 dark:text-white">{activeTranscript.term}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block font-medium">Scholastic Class</span>
                      <strong className="text-slate-800 dark:text-white">{activeTranscript.grade} &mdash; Div {studentDivision}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block font-medium">Cumulative GPA</span>
                      <strong className="text-amber-600 dark:text-amber-400 text-sm font-mono">{(activeTranscript.cumulativeGPA ?? activeTranscript.gpa ?? 0).toFixed(2)} / 4.00</strong>
                    </div>
                  </div>

                  {/* Grades Sheet Table */}
                  <div className="space-y-2.5 z-10 relative pt-2">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 block">
                      Subject Grade Breakdown
                    </span>
                    
                    <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden divide-y divide-slate-150 dark:divide-slate-800 text-xs">
                      {/* Header */}
                      <div className="grid grid-cols-12 gap-2 bg-slate-100 dark:bg-slate-850/60 p-3 font-bold text-slate-600 dark:text-slate-300">
                        <div className="col-span-5">Subject Course</div>
                        <div className="col-span-2 text-center">Score</div>
                        <div className="col-span-2 text-center">Grade Letter</div>
                        <div className="col-span-3 text-right">GPA Points</div>
                      </div>

                      {/* Content Rows */}
                      {(activeTranscript.courses || []).map((sub, idx) => {
                        let gradeColor = "text-emerald-600";
                        if (sub.letterGrade === "F") gradeColor = "text-rose-600";
                        else if (["C", "D"].includes(sub.letterGrade)) gradeColor = "text-amber-600 font-bold";

                        return (
                          <div key={idx} className="grid grid-cols-12 gap-2 p-3 items-center hover:bg-slate-50/55 dark:hover:bg-slate-850/20">
                            <div className="col-span-5 font-bold text-slate-800 dark:text-slate-150">{sub.subjectName}</div>
                            <div className="col-span-2 text-center font-mono">{sub.weightedOverall}%</div>
                            <div className={`col-span-2 text-center font-black font-mono text-sm ${gradeColor}`}>{sub.letterGrade}</div>
                            <div className="col-span-3 text-right text-slate-450 font-mono">{(sub.gpaPoints ?? 0).toFixed(1)}</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Graduation Seal Banner Footer */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-slate-200/60 dark:border-slate-800/60 z-10 relative">
                    <div className="space-y-1.5">
                      <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-slate-400 block">
                        Academic Honors Status
                      </span>
                      <p className="text-xs text-slate-600 dark:text-slate-350 leading-relaxed">
                        {(activeTranscript.cumulativeGPA ?? activeTranscript.gpa ?? 0) >= 3.6 
                          ? "🏅 Dean's Honor Roll Recipient. Exhibited exceptional scholastic capabilities with distinguished merits in quantitative sciences."
                          : "🎓 Good standing. Met all mandatory academic frameworks and curriculum requirements."
                        }
                      </p>
                    </div>

                    <div className="flex flex-col items-end justify-end space-y-1 text-right">
                      <span className="text-[10px] font-mono text-slate-400">BOARD OF REGISTRARS</span>
                      <div className="w-36 h-px bg-slate-300 dark:bg-slate-700 mt-4"></div>
                      <span className="text-[9px] font-bold text-indigo-600 dark:text-indigo-400 font-mono tracking-widest uppercase">
                        AUTHENTICATED SEAL
                      </span>
                    </div>
                  </div>

                </div>
              </div>

              {/* Close Panel Button */}
              <div className="p-4 bg-slate-50 dark:bg-slate-900/40 border-t border-slate-100 dark:border-slate-800 text-right">
                <button
                  type="button"
                  onClick={() => setActiveTranscript(null)}
                  className="px-5 py-2.5 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-bold rounded-xl cursor-pointer hover:bg-slate-800 transition-colors"
                >
                  Dismiss Record
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
