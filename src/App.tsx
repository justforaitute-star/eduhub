import React, { useState, useEffect } from "react";
import { AppProvider, useApp } from "./AppContext";
import { AuthScreens } from "./components/AuthScreens";
import { ARKLoadingIntro } from "./components/ARKLoadingIntro";
import { StudentDashboard } from "./components/StudentDashboard";
import { TeacherDashboard } from "./components/TeacherDashboard";
import { ParentDashboard } from "./components/ParentDashboard";
import { AdminDashboard } from "./components/AdminDashboard";
import { DriverDashboard } from "./components/DriverDashboard";
import { SubjectSpace } from "./components/SubjectSpace";
import { NotesLibrary } from "./components/NotesLibrary";
import { AnnouncementsHub } from "./components/AnnouncementsHub";
import { ProfileHub } from "./components/ProfileHub";
import { SettingsView } from "./components/SettingsView";
import { PushNotificationBanner } from "./components/PushNotificationBanner";
import { motion, AnimatePresence } from "motion/react";

// Productivity and Active Recall components
import { MasterCalendar } from "./components/MasterCalendar";
import { StudyPlanner } from "./components/StudyPlanner";
import { ExamTracker } from "./components/ExamTracker";
import { FlashcardDeck } from "./components/FlashcardDeck";
import { AIAssistant } from "./components/AIAssistant";
import { Leaderboard } from "./components/Leaderboard";
import { ARKMessenger } from "./components/ARKMessenger";
import { AssignmentsView } from "./components/AssignmentsView";
import { SocratesTutor } from "./components/SocratesTutor";
import { GeminiLiveVoice } from "./components/GeminiLiveVoice";
import { SchoolBusTracker } from "./components/SchoolBusTracker";

import { 
  BookOpen, 
  Layers, 
  Megaphone, 
  Users, 
  Sliders, 
  LogOut, 
  Menu, 
  X, 
  Sun, 
  Moon, 
  Search, 
  Activity, 
  FolderLock,
  GraduationCap,
  Calendar,
  Award,
  Sparkles,
  Timer,
  Trophy,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  Bell,
  Check,
  MessageSquare,
  FileText,
  SlidersHorizontal,
  FolderOpen,
  Video,
  FileCode,
  Radio,
  Tv,
  Bus,
  AlertTriangle,
  ShieldAlert,
  Clock,
  RefreshCw
} from "lucide-react";

function AppContent() {
  const { 
    currentUser, 
    login,
    logout, 
    logoutFirebase,
    refreshEcosystemSession,
    preferences, 
    updatePreferences, 
    subjects, 
    notes, 
    announcements,
    notifications,
    markNotificationAsRead,
    clearAllNotifications,
    triggerPushSimulation,
    messengerTargetId,
    assignments,
    discussions,
    liveClasses
  } = useApp();

  // Mobile navigation drawer toggle
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Desktop sidebar collapsed state
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Notifications bell dropdown open
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  // Focused content for deep linking
  const [focusedContentId, setFocusedContentId] = useState<string | null>(null);

  // Socratic helper floats and disclosure stats
  const [socratesDrawerOpen, setSocratesDrawerOpen] = useState(false);
  const [advancedOptionsOpen, setAdvancedOptionsOpen] = useState(false);

  // Redirect to messenger view immediately if "Ask About This" is triggered deep linking
  useEffect(() => {
    if (messengerTargetId) {
      setCurrentView("messenger");
    }
  }, [messengerTargetId]);

  // Sync dark class on document element so scrollbars and overscroll areas are beautiful
  useEffect(() => {
    if (preferences.darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [preferences.darkMode]);

  // Listen for custom hotkey "[" to collapse/expand sidebar
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore keypress when typing in query fields
      if (
        document.activeElement?.tagName === "INPUT" || 
        document.activeElement?.tagName === "TEXTAREA" ||
        document.activeElement?.getAttribute("contenteditable") === "true"
      ) {
        return;
      }
      if (e.key === "[") {
        setSidebarCollapsed((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Google Maps Platform Case A Quota Exceeded State
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);
  const [quotaBannerDismissed, setQuotaBannerDismissed] = useState(false);

  useEffect(() => {
    const handleQuota = () => setMapsQuotaExceeded(true);
    window.addEventListener("gmp-quota-exceeded", handleQuota);
    return () => window.removeEventListener("gmp-quota-exceeded", handleQuota);
  }, []);

  // PRIMARY VIEW ROUTING STATE
  const [currentView, setCurrentView] = useState<"dashboard" | "notes" | "notices" | "profile" | "settings" | "subject" | "calendar" | "planner" | "exams" | "cards" | "ai" | "leaderboard" | "messenger" | "assignments" | "live_voice" | "bus">("dashboard");
  const [driverTab, setDriverTab] = useState<"attendance" | "map" | "roadblocks" | "dispatch">("attendance");
  const [isLiveVoiceModalOpen, setIsLiveVoiceModalOpen] = useState(false);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);

  // SEPARATE ROUTING STATES FOR PORTAL DEEP NAVIGATION
  const [lastGlobalView, setLastGlobalView] = useState<string>("dashboard");
  const [subjectActiveTab, setSubjectActiveTab] = useState<string>("notes");

  const [bootAnimationCompleted, setBootAnimationCompleted] = useState(false);

  // Reset boot animation when logged out
  useEffect(() => {
    if (!currentUser) {
      setBootAnimationCompleted(false);
    }
  }, [currentUser]);

  // Global search bar state
  const [globalSearch, setGlobalSearch] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);

  // Compile live item counts matching SubjectSpace filters
  const getSubjectCounts = (subjId: string) => {
    const checkAccessPermission = (divisionsList?: string[]) => {
      if (currentUser?.role !== "student") return true; 
      const studDiv = currentUser?.studentInfo?.division || "A";
      if (!divisionsList || divisionsList.length === 0) return true; 
      return divisionsList.includes(studDiv);
    };

    const subjNotesRaw = notes ? notes.filter(n => n.subjectId === subjId && checkAccessPermission(n.divisions)) : [];
    const subjectAssignments = assignments ? assignments.filter(a => a.subjectId === subjId) : [];
    const subjectAnnouncements = announcements ? announcements.filter(a => a.subjectId === subjId && checkAccessPermission(a.divisions)) : [];
    const subjectDiscussions = discussions ? discussions.filter(d => d.subjectId === subjId) : [];

    const notesCount = subjNotesRaw.filter(n => !n.contentType || n.contentType === "notes").length;
    const questionBankCount = subjNotesRaw.filter(n => n.contentType === "question_bank").length;
    const pastPapersCount = subjNotesRaw.filter(n => n.contentType === "past_paper").length;
    const videosCount = subjNotesRaw.filter(n => n.contentType === "video").length;
    const resourcesCount = subjNotesRaw.filter(n => n.contentType === "resource").length;

    const liveCount = liveClasses ? liveClasses.filter(c => c.subjectId === subjId && (c.status === "upcoming" || c.status === "live")).length : 0;
    const recordingsCount = liveClasses ? liveClasses.filter(c => c.subjectId === subjId && c.status === "ended").length : 0;

    return {
      notes: notesCount,
      assignments: subjectAssignments.length,
      announcements: subjectAnnouncements.length,
      question_bank: questionBankCount,
      past_papers: pastPapersCount,
      videos: videosCount,
      resources: resourcesCount,
      discussion: subjectDiscussions.length,
      live_classes: liveCount,
      class_recordings: recordingsCount
    };
  };

  if (!currentUser) {
    return (
      <div className={`${preferences.darkMode ? "dark bg-slate-950" : "bg-slate-50"} min-h-screen transition-colors duration-200`}>
        <AuthScreens />
      </div>
    );
  }

  if (currentUser.accountStatus && currentUser.accountStatus !== "ACTIVE") {
    const statusLabel = currentUser.accountStatus.replace("_", " ");
    const refCode = currentUser.ecosystemContext?.referenceCode;
    const reviewNotes = currentUser.ecosystemContext?.reviewNotes;
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-lg w-full bg-white border border-slate-200 rounded-3xl p-8 shadow-xl space-y-6">
          <div className="flex items-center gap-4">
            <div
              className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${
                currentUser.accountStatus === "REJECTED" || currentUser.accountStatus === "SUSPENDED"
                  ? "bg-rose-50 text-rose-600 border border-rose-200"
                  : "bg-amber-50 text-amber-600 border border-amber-200"
              }`}
            >
              {currentUser.accountStatus === "REJECTED" || currentUser.accountStatus === "SUSPENDED" ? (
                <ShieldAlert className="w-7 h-7" />
              ) : (
                <Clock className="w-7 h-7" />
              )}
            </div>
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700 mb-1">
                Account Status: {statusLabel}
              </span>
              <h2 className="text-xl font-bold text-slate-900">
                {currentUser.accountStatus === "PENDING" || currentUser.accountStatus === "UNDER_REVIEW"
                  ? "Pending Administrator Approval"
                  : currentUser.accountStatus === "CHANGES_REQUESTED"
                  ? "Registration Updates Required"
                  : currentUser.accountStatus === "SUSPENDED"
                  ? "Account Temporarily Suspended"
                  : "Registration Not Approved"}
              </h2>
            </div>
          </div>

          <p className="text-sm text-slate-600 leading-relaxed">
            Signed in as <span className="font-semibold text-slate-900">{currentUser.name}</span>{" "}
            ({currentUser.role.toUpperCase()}). Access to the school portal unlocks once an administrator verifies and activates your account.
          </p>

          {refCode && (
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Reference ID</span>
              <span className="font-mono text-sm font-bold text-indigo-600">{refCode}</span>
            </div>
          )}

          {reviewNotes && (
            <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4">
              <span className="text-[11px] font-bold text-amber-800 uppercase tracking-wider block mb-1">
                Administrator Review Notes
              </span>
              <p className="text-sm text-amber-900">{reviewNotes}</p>
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => void refreshEcosystemSession()}
              className="flex-1 py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh Status
            </button>
            <button
              type="button"
              onClick={() => void logoutFirebase()}
              className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (currentUser && !bootAnimationCompleted) {
    return <ARKLoadingIntro onComplete={() => setBootAnimationCompleted(true)} />;
  }

  const handleSelectSubject = (subjectId: string) => {
    setSelectedSubjectId(subjectId);
    setSubjectActiveTab("notes"); // Reset to main tab for new subject selection
    if (currentView !== "subject") {
      setLastGlobalView(currentView);
    }
    setCurrentView("subject");
    setMobileMenuOpen(false);
  };

  const handleBackToGlobal = () => {
    setCurrentView(lastGlobalView as any || "dashboard");
  };

  const handleSelectNoteFromOuter = (noteObj: any) => {
    setCurrentView("notes");
    setMobileMenuOpen(false);
  };

  const handleDashboardNavigate = (view: string, targetId?: string) => {
    if (view === "subject" && targetId) {
      handleSelectSubject(targetId);
    } else {
      setCurrentView(view as any);
    }
  };

  const handleGlobalSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!globalSearch.trim()) return;
    
    // Jump straight to notes library and pre-fill search terms
    setCurrentView("notes");
    triggerPushSimulation(
      "🔍 Query Executed",
      `Searching notes library for: "${globalSearch}"`
    );
  };

  const toggleAppMode = () => {
    updatePreferences({ darkMode: !preferences.darkMode });
    triggerPushSimulation(
      "💡 Mode Switched",
      preferences.darkMode ? "Switched to Light Mode" : "Switched to Dark Mode"
    );
  };

  const inSubjectMode = currentView === "subject" && selectedSubjectId !== null;
  const currentSubject = selectedSubjectId ? subjects.find(s => s.id === selectedSubjectId) : null;
  const counts = getSubjectCounts(selectedSubjectId || "");

  return (
    <div className={`${preferences.darkMode ? "dark text-slate-100" : "text-slate-800"} flex min-h-screen bg-slate-50 dark:bg-slate-950 font-sans transition-colors duration-200`}>
      
      {/* PUSH SIMULATION BANNER */}
      <PushNotificationBanner />

      {/* ========================================================= */}
      {/* 1. LEFT SIDEBAR / MOBILE NAVIGATION DRAWER */}
      {/* ========================================================= */}
      
      {/* Drawer Overlay */}
      {mobileMenuOpen && (
        <div 
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-slate-950/40 z-40 lg:hidden backdrop-blur-xs"
        ></div>
      )}

      <aside className={`fixed top-0 bottom-0 left-0 z-50 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between transition-all duration-300 transform lg:translate-x-0 overflow-y-auto ${
        mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
      } lg:sticky lg:top-0 lg:h-screen shrink-0 ${
        sidebarCollapsed ? "w-72 lg:w-20 p-4 lg:px-2.5 lg:py-6" : "w-72 lg:w-72 p-6"
      }`}>

        {/* Desktop Sidebar Collapse Toggle overlapped button */}
        <button
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          className="absolute top-6 -right-3 z-[60] h-6 w-6 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-705 shadow-md cursor-pointer text-slate-500 dark:text-slate-400 hover:text-indigo-600 transition-transform hidden lg:flex"
          title={sidebarCollapsed ? "Expand Sidebar (Hotkey: [)" : "Collapse Sidebar (Hotkey: [)"}
        >
          <ChevronLeft className={`h-3.5 w-3.5 transition-transform duration-300 ${sidebarCollapsed ? "rotate-180 text-amber-500" : ""}`} />
        </button>
           <div className="space-y-6">
          <AnimatePresence mode="wait">
            {!inSubjectMode ? (
              <motion.div
                key="global-sidebar-content"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-6"
              >
                {/* Brand header branding */}
                <div className={`flex items-center ${sidebarCollapsed ? "lg:justify-center" : "justify-between"}`}>
                  <div className={`flex items-center ${sidebarCollapsed ? "lg:flex-col lg:gap-2 lg:text-center" : "gap-3"}`}>
                    <div 
                      onClick={() => {
                        setCurrentView("dashboard");
                        if (sidebarCollapsed) {
                          setSidebarCollapsed(false);
                        }
                      }}
                      className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-150 dark:shadow-indigo-950/20 cursor-pointer shrink-0 hover:scale-105 transition-transform"
                      title="EduHub Home"
                    >
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path>
                      </svg>
                    </div>
                    <div className={`${sidebarCollapsed ? "lg:hidden" : "lg:block"} text-left`}>
                      <span className="text-xl font-bold tracking-tight text-slate-850 dark:text-white block leading-none">EduHub</span>
                      <span className="text-[9px] text-indigo-600 dark:text-indigo-400 font-bold uppercase tracking-wider font-mono mt-0.5 block">
                        Interactive Portal
                      </span>
                    </div>
                  </div>

                  <button 
                    onClick={() => setMobileMenuOpen(false)}
                    className="lg:hidden p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 transition-colors"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <hr className="border-slate-100 dark:border-slate-800 animate-pulse" />

                {/* Directory Utility Links */}
                <nav className="space-y-1.5 text-xs font-semibold" id="app-main-navigation">
                  
                  {/* ====== COMMON HOME DASHBOARD BTN (Adaptive Label) ====== */}
                  <button
                    onClick={() => {
                      setCurrentView("dashboard");
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full py-3 px-4 rounded-xl flex items-center transition-all cursor-pointer text-left ${
                      sidebarCollapsed ? "lg:justify-center lg:px-2" : "gap-3"
                    } ${
                      currentView === "dashboard" 
                        ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-bold" 
                        : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-indigo-600 dark:hover:text-indigo-305"
                    }`}
                    title="Home Dashboard"
                    id="btn-sidebar-home"
                  >
                    <Activity className="h-4 w-4 shrink-0 text-indigo-550" />
                    <span className={`${sidebarCollapsed ? "lg:hidden" : "lg:inline"} truncate`}>
                      {currentUser.role === "student" && "Home Dashboard"}
                      {currentUser.role === "teacher" && "Faculty Dashboard"}
                      {currentUser.role === "parent" && "Family Dashboard"}
                      {currentUser.role === "admin" && "Command Center"}
                      {currentUser.role === "driver" && "Driver Portal"}
                    </span>
                  </button>

                  {/* Universal Gemini 3.8 Live API Link */}
                  <button
                    onClick={() => {
                      setCurrentView("live_voice");
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full py-3 px-4 rounded-xl flex items-center transition-all cursor-pointer text-left relative overflow-hidden group ${
                      sidebarCollapsed ? "lg:justify-center lg:px-2" : "gap-3"
                    } ${
                      currentView === "live_voice" 
                        ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold shadow-md shadow-indigo-500/20" 
                        : "text-slate-700 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 hover:text-indigo-600 dark:hover:text-indigo-400"
                    }`}
                    title="Gemini 3.8 Live API (Real-Time Voice)"
                  >
                    <div className="relative shrink-0">
                      <Radio className="h-4 w-4 text-violet-500 dark:text-violet-400" />
                      <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                    </div>
                    <span className={`${sidebarCollapsed ? "lg:hidden" : "lg:inline"} truncate flex items-center gap-1.5`}>
                      Gemini 3.8 Live
                      <span className="px-1.5 py-0.5 text-[8px] rounded-full bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 font-extrabold uppercase">
                        Voice
                      </span>
                    </span>
                  </button>

                  {/* Universal School Bus Tracker Link */}
                  <button
                    onClick={() => {
                      setCurrentView("bus");
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full py-3 px-4 rounded-xl flex items-center transition-all cursor-pointer text-left ${
                      sidebarCollapsed ? "lg:justify-center lg:px-2" : "gap-3"
                    } ${
                      currentView === "bus"
                        ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-bold"
                        : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-indigo-600 dark:hover:text-indigo-305"
                    }`}
                    title="School Bus Tracker"
                    id="btn-sidebar-bus"
                  >
                    <Bus className="h-4 w-4 shrink-0 text-amber-500" />
                    <span className={`${sidebarCollapsed ? "lg:hidden" : "lg:inline"} truncate`}>
                      School Bus Tracker
                    </span>
                  </button>

                  {/* ====== ROLE-SPECIFIC MAIN NAVIGATION ====== */}

                  {/* 1. STUDENT ONLY MAIN LINKS */}
                  {currentUser.role === "student" && (
                    <>
                      {/* Assignments */}
                      <button
                        onClick={() => {
                          setCurrentView("assignments");
                          setMobileMenuOpen(false);
                        }}
                        className={`w-full py-3 px-4 rounded-xl flex items-center transition-all cursor-pointer text-left ${
                          sidebarCollapsed ? "lg:justify-center lg:px-2" : "gap-3"
                        } ${
                          currentView === "assignments" 
                            ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-bold" 
                            : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-indigo-600 dark:hover:text-indigo-305"
                        }`}
                        title="Assignments"
                      >
                        <FileText className="h-4 w-4 shrink-0 text-rose-550" />
                        <span className={`${sidebarCollapsed ? "lg:hidden" : "lg:inline"} truncate`}>Assignments</span>
                      </button>

                      {/* Calendar */}
                      <button
                        onClick={() => {
                          setCurrentView("calendar");
                          setMobileMenuOpen(false);
                        }}
                        className={`w-full py-3 px-4 rounded-xl flex items-center transition-all cursor-pointer text-left ${
                          sidebarCollapsed ? "lg:justify-center lg:px-2" : "gap-3"
                        } ${
                          currentView === "calendar" 
                            ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-bold" 
                            : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-indigo-600 dark:hover:text-indigo-305"
                        }`}
                        title="Master Calendar"
                      >
                        <Calendar className="h-4 w-4 shrink-0 text-emerald-555" />
                        <span className={`${sidebarCollapsed ? "lg:hidden" : "lg:inline"} truncate`}>Calendar</span>
                      </button>

                      {/* Socrates AI */}
                      <button
                        onClick={() => {
                          setCurrentView("ai");
                          setMobileMenuOpen(false);
                        }}
                        className={`w-full py-3 px-4 rounded-xl flex items-center transition-all cursor-pointer text-left ${
                          sidebarCollapsed ? "lg:justify-center lg:px-2" : "gap-3"
                        } ${
                          currentView === "ai" 
                            ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-bold" 
                            : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-indigo-600 dark:hover:text-indigo-305"
                        }`}
                        title="ARK Socrates"
                      >
                        <Sparkles className="h-4 w-4 shrink-0 text-yellow-500 fill-yellow-500/10" />
                        <span className={`${sidebarCollapsed ? "lg:hidden" : "lg:inline"} truncate`}>ARK Socrates</span>
                      </button>

                      {/* Messages */}
                      <button
                        onClick={() => {
                          setCurrentView("messenger");
                          setMobileMenuOpen(false);
                        }}
                        className={`w-full py-3 px-4 rounded-xl flex items-center transition-all cursor-pointer text-left ${
                          sidebarCollapsed ? "lg:justify-center lg:px-2" : "gap-3"
                        } ${
                          currentView === "messenger" 
                            ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-bold" 
                            : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-indigo-600 dark:hover:text-indigo-305"
                        }`}
                        title="Messages"
                      >
                        <MessageSquare className="h-4 w-4 shrink-0 text-pink-550" />
                        <span className={`${sidebarCollapsed ? "lg:hidden" : "lg:inline"} truncate`}>Messages</span>
                      </button>
                    </>
                  )}

                  {/* 2. TEACHER ONLY MAIN LINKS */}
                  {currentUser.role === "teacher" && (
                    <>
                      {/* Teacher Calendar */}
                      <button
                        onClick={() => {
                          setCurrentView("calendar");
                          setMobileMenuOpen(false);
                        }}
                        className={`w-full py-3 px-4 rounded-xl flex items-center transition-all cursor-pointer text-left ${
                          sidebarCollapsed ? "lg:justify-center lg:px-2" : "gap-3"
                        } ${
                          currentView === "calendar" 
                            ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-bold" 
                            : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-indigo-600 dark:hover:text-indigo-305"
                        }`}
                        title="Teaching Calendar"
                      >
                        <Calendar className="h-4 w-4 shrink-0 text-emerald-555" />
                        <span className={`${sidebarCollapsed ? "lg:hidden" : "lg:inline"} truncate`}>Teaching Calendar</span>
                      </button>

                      {/* Study Notes */}
                      <button
                        onClick={() => {
                          setCurrentView("notes");
                          setMobileMenuOpen(false);
                        }}
                        className={`w-full py-3 px-4 rounded-xl flex items-center transition-all cursor-pointer text-left ${
                          sidebarCollapsed ? "lg:justify-center lg:px-2" : "gap-3"
                        } ${
                          currentView === "notes" 
                            ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-bold" 
                            : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-indigo-600 dark:hover:text-indigo-305"
                        }`}
                        title="Manage Materials"
                      >
                        <BookOpen className="h-4 w-4 shrink-0 text-indigo-500" />
                        <span className={`${sidebarCollapsed ? "lg:hidden" : "lg:inline"} truncate`}>Manage Materials</span>
                      </button>

                      {/* notices / Bulletins */}
                      <button
                        onClick={() => {
                          setCurrentView("notices");
                          setMobileMenuOpen(false);
                        }}
                        className={`w-full py-3 px-4 rounded-xl flex items-center transition-all cursor-pointer text-left ${
                          sidebarCollapsed ? "lg:justify-center lg:px-2" : "gap-3"
                        } ${
                          currentView === "notices" 
                            ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-bold" 
                            : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-indigo-600 dark:hover:text-indigo-305"
                        }`}
                        title="Publish bulletins"
                      >
                        <Megaphone className="h-4 w-4 shrink-0 text-rose-500" />
                        <span className={`${sidebarCollapsed ? "lg:hidden" : "lg:inline"} truncate`}>Publish Bulletins</span>
                      </button>

                      {/* Messages Contact */}
                      <button
                        onClick={() => {
                          setCurrentView("messenger");
                          setMobileMenuOpen(false);
                        }}
                        className={`w-full py-3 px-4 rounded-xl flex items-center transition-all cursor-pointer text-left ${
                          sidebarCollapsed ? "lg:justify-center lg:px-2" : "gap-3"
                        } ${
                          currentView === "messenger" 
                            ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-bold" 
                            : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-indigo-600 dark:hover:text-indigo-305"
                        }`}
                        title="Messages Desk"
                      >
                        <MessageSquare className="h-4 w-4 shrink-0 text-pink-550" />
                        <span className={`${sidebarCollapsed ? "lg:hidden" : "lg:inline"} truncate`}>Messages</span>
                      </button>
                    </>
                  )}

                  {/* 3. PARENT ONLY MAIN LINKS */}
                  {currentUser.role === "parent" && (
                    <>
                      {/* Child Homework Status */}
                      <button
                        onClick={() => {
                          setCurrentView("assignments");
                          setMobileMenuOpen(false);
                        }}
                        className={`w-full py-3 px-4 rounded-xl flex items-center transition-all cursor-pointer text-left ${
                          sidebarCollapsed ? "lg:justify-center lg:px-2" : "gap-3"
                        } ${
                          currentView === "assignments" 
                            ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-bold" 
                            : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-indigo-600 dark:hover:text-indigo-305"
                        }`}
                        title="Child Homework Status"
                      >
                        <FileText className="h-4 w-4 shrink-0 text-rose-550" />
                        <span className={`${sidebarCollapsed ? "lg:hidden" : "lg:inline"} truncate`}>Homework Tracker</span>
                      </button>

                      {/* Notices Bulletins */}
                      <button
                        onClick={() => {
                          setCurrentView("notices");
                          setMobileMenuOpen(false);
                        }}
                        className={`w-full py-3 px-4 rounded-xl flex items-center transition-all cursor-pointer text-left ${
                          sidebarCollapsed ? "lg:justify-center lg:px-2" : "gap-3"
                        } ${
                          currentView === "notices" 
                            ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-bold" 
                            : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-indigo-600 dark:hover:text-indigo-305"
                        }`}
                        title="Key bulletins"
                      >
                        <Megaphone className="h-4 w-4 shrink-0 text-orange-500" />
                        <span className={`${sidebarCollapsed ? "lg:hidden" : "lg:inline"} truncate`}>School Bulletins</span>
                      </button>

                      {/* Message direct teachers */}
                      <button
                        onClick={() => {
                          setCurrentView("messenger");
                          setMobileMenuOpen(false);
                        }}
                        className={`w-full py-3 px-4 rounded-xl flex items-center transition-all cursor-pointer text-left ${
                          sidebarCollapsed ? "lg:justify-center lg:px-2" : "gap-3"
                        } ${
                          currentView === "messenger" 
                            ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-bold" 
                            : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-indigo-600 dark:hover:text-indigo-305"
                        }`}
                        title="Contact Teachers"
                      >
                        <MessageSquare className="h-4 w-4 shrink-0 text-pink-550" />
                        <span className={`${sidebarCollapsed ? "lg:hidden" : "lg:inline"} truncate`}>Contact Teachers</span>
                      </button>

                      {/* School Calendar */}
                      <button
                        onClick={() => {
                          setCurrentView("calendar");
                          setMobileMenuOpen(false);
                        }}
                        className={`w-full py-3 px-4 rounded-xl flex items-center transition-all cursor-pointer text-left ${
                          sidebarCollapsed ? "lg:justify-center lg:px-2" : "gap-3"
                        } ${
                          currentView === "calendar" 
                            ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-bold" 
                            : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-indigo-600 dark:hover:text-indigo-305"
                        }`}
                        title="School Calendar"
                      >
                        <Calendar className="h-4 w-4 shrink-0 text-emerald-555" />
                        <span className={`${sidebarCollapsed ? "lg:hidden" : "lg:inline"} truncate`}>School Events</span>
                      </button>
                    </>
                  )}

                  {/* 4. ADMIN ONLY MAIN LINKS */}
                  {currentUser.role === "admin" && (
                    <>
                      {/* Notices broadcasting */}
                      <button
                        onClick={() => {
                          setCurrentView("notices");
                          setMobileMenuOpen(false);
                        }}
                        className={`w-full py-3 px-4 rounded-xl flex items-center transition-all cursor-pointer text-left ${
                          sidebarCollapsed ? "lg:justify-center lg:px-2" : "gap-3"
                        } ${
                          currentView === "notices" 
                            ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-bold" 
                            : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-indigo-600 dark:hover:text-indigo-305"
                        }`}
                        title="Administrative Notices"
                      >
                        <Megaphone className="h-4 w-4 shrink-0 text-purple-650" />
                        <span className={`${sidebarCollapsed ? "lg:hidden" : "lg:inline"} truncate`}>Broadcasting Center</span>
                      </button>

                      {/* Admin Profile */}
                      <button
                        onClick={() => {
                          setCurrentView("profile");
                          setMobileMenuOpen(false);
                        }}
                        className={`w-full py-3 px-4 rounded-xl flex items-center transition-all cursor-pointer text-left ${
                          sidebarCollapsed ? "lg:justify-center lg:px-2" : "gap-3"
                        } ${
                          currentView === "profile" 
                            ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-bold" 
                            : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-indigo-600 dark:hover:text-indigo-305"
                        }`}
                        title="ID Credentials"
                      >
                        <Sliders className="h-4 w-4 shrink-0 text-indigo-500" />
                        <span className={`${sidebarCollapsed ? "lg:hidden" : "lg:inline"} truncate`}>Manager Profile</span>
                      </button>

                      {/* Configurations settings */}
                      <button
                        onClick={() => {
                          setCurrentView("settings");
                          setMobileMenuOpen(false);
                        }}
                        className={`w-full py-3 px-4 rounded-xl flex items-center transition-all cursor-pointer text-left ${
                          sidebarCollapsed ? "lg:justify-center lg:px-2" : "gap-3"
                        } ${
                          currentView === "settings" 
                            ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-bold" 
                            : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-indigo-600 dark:hover:text-indigo-305"
                        }`}
                        title="Platform Settings"
                      >
                        <SlidersHorizontal className="h-4 w-4 shrink-0 text-slate-500" />
                        <span className={`${sidebarCollapsed ? "lg:hidden" : "lg:inline"} truncate`}>Platform settings</span>
                      </button>
                    </>
                  )}

                  {/* 5. DRIVER ONLY MAIN LINKS */}
                  {currentUser.role === "driver" && (
                    <>
                      <button
                        onClick={() => {
                          setDriverTab("attendance");
                          setCurrentView("dashboard");
                          setMobileMenuOpen(false);
                        }}
                        className={`w-full py-3 px-4 rounded-xl flex items-center transition-all cursor-pointer text-left ${
                          sidebarCollapsed ? "lg:justify-center lg:px-2" : "gap-3"
                        } ${
                          currentView === "dashboard" && driverTab === "attendance"
                            ? "bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 font-bold"
                            : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-sky-600 dark:hover:text-sky-300"
                        }`}
                        title="Student Attendance"
                      >
                        <Users className="h-4 w-4 shrink-0 text-sky-600" />
                        <span className={`${sidebarCollapsed ? "lg:hidden" : "lg:inline"} truncate`}>Student Attendance</span>
                      </button>

                      <button
                        onClick={() => {
                          setDriverTab("roadblocks");
                          setCurrentView("dashboard");
                          setMobileMenuOpen(false);
                        }}
                        className={`w-full py-3 px-4 rounded-xl flex items-center transition-all cursor-pointer text-left ${
                          sidebarCollapsed ? "lg:justify-center lg:px-2" : "gap-3"
                        } ${
                          currentView === "dashboard" && driverTab === "roadblocks"
                            ? "bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 font-bold"
                            : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-rose-600 dark:hover:text-rose-300"
                        }`}
                        title="Report Roadblocks"
                      >
                        <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
                        <span className={`${sidebarCollapsed ? "lg:hidden" : "lg:inline"} truncate`}>Report Roadblocks</span>
                      </button>

                      <button
                        onClick={() => {
                          setCurrentView("notices");
                          setMobileMenuOpen(false);
                        }}
                        className={`w-full py-3 px-4 rounded-xl flex items-center transition-all cursor-pointer text-left ${
                          sidebarCollapsed ? "lg:justify-center lg:px-2" : "gap-3"
                        } ${
                          currentView === "notices"
                            ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-bold"
                            : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-indigo-600 dark:hover:text-indigo-305"
                        }`}
                        title="Transit Bulletins"
                      >
                        <Megaphone className="h-4 w-4 shrink-0 text-orange-500" />
                        <span className={`${sidebarCollapsed ? "lg:hidden" : "lg:inline"} truncate`}>Transit Bulletins</span>
                      </button>

                      <button
                        onClick={() => {
                          setCurrentView("messenger");
                          setMobileMenuOpen(false);
                        }}
                        className={`w-full py-3 px-4 rounded-xl flex items-center transition-all cursor-pointer text-left ${
                          sidebarCollapsed ? "lg:justify-center lg:px-2" : "gap-3"
                        } ${
                          currentView === "messenger"
                            ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-bold"
                            : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-indigo-600 dark:hover:text-indigo-305"
                        }`}
                        title="Message Dispatch"
                      >
                        <MessageSquare className="h-4 w-4 shrink-0 text-pink-550" />
                        <span className={`${sidebarCollapsed ? "lg:hidden" : "lg:inline"} truncate`}>Message Dispatch</span>
                      </button>
                    </>
                  )}


                  {/* ====== MORE RECONCILING UTILITY ACCESSORIES ====== */}
                  {currentUser.role !== "admin" && (
                    <div className="space-y-1 pt-1.5" id="progressive-disclosure-accordion">
                      <button
                        type="button"
                        onClick={() => setAdvancedOptionsOpen(!advancedOptionsOpen)}
                        className="w-full py-2.5 px-4 rounded-xl flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors cursor-pointer text-left"
                      >
                        <span className="flex items-center gap-3 text-xs font-bold text-slate-500 dark:text-slate-400">
                          <SlidersHorizontal className="h-4 w-4 text-slate-400" />
                          <span className={`${sidebarCollapsed ? "hidden" : "inline"}`}>More Tools</span>
                        </span>
                        {!sidebarCollapsed && (
                          <span className="text-slate-400">
                            {advancedOptionsOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                          </span>
                        )}
                      </button>

                      {advancedOptionsOpen && !sidebarCollapsed && (
                        <div className="pl-3.5 space-y-1 mb-2">
                          
                          {/* Student Specific Deep Tools */}
                          {currentUser.role === "student" && (
                            <>
                              <button
                                onClick={() => {
                                  setCurrentView("cards");
                                  setMobileMenuOpen(false);
                                }}
                                className={`w-full py-2 px-3.5 rounded-lg text-left text-xs font-bold transition-colors block ${
                                  currentView === "cards" 
                                    ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300"
                                    : "text-slate-500 hover:text-indigo-650 dark:text-slate-400 dark:hover:text-white"
                                }`}
                              >
                                Recall Flashcards
                              </button>

                              <button
                                onClick={() => {
                                  setCurrentView("leaderboard");
                                  setMobileMenuOpen(false);
                                }}
                                className={`w-full py-2 px-3.5 rounded-lg text-left text-xs font-bold transition-colors block ${
                                  currentView === "leaderboard" 
                                    ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300"
                                    : "text-slate-500 hover:text-indigo-650 dark:text-slate-400 dark:hover:text-white"
                                }`}
                              >
                                Class Rankings
                              </button>

                              <button
                                onClick={() => {
                                  setCurrentView("planner");
                                  setMobileMenuOpen(false);
                                }}
                                className={`w-full py-2 px-3.5 rounded-lg text-left text-xs font-bold transition-colors block ${
                                  currentView === "planner" 
                                    ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300"
                                    : "text-slate-500 hover:text-indigo-650 dark:text-slate-400 dark:hover:text-white"
                                }`}
                              >
                                Study Planner
                              </button>

                              <button
                                onClick={() => {
                                  setCurrentView("exams");
                                  setMobileMenuOpen(false);
                                }}
                                className={`w-full py-2 px-3.5 rounded-lg text-left text-xs font-bold transition-colors block ${
                                  currentView === "exams" 
                                    ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300"
                                    : "text-slate-500 hover:text-indigo-650 dark:text-slate-400 dark:hover:text-white"
                                }`}
                              >
                                Exam Tracker
                              </button>

                              <button
                                onClick={() => {
                                  setCurrentView("notes");
                                  setMobileMenuOpen(false);
                                }}
                                className={`w-full py-2 px-3.5 rounded-lg text-left text-xs font-bold transition-colors block ${
                                  currentView === "notes" 
                                    ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300"
                                    : "text-slate-500 hover:text-indigo-650 dark:text-slate-400 dark:hover:text-white"
                                }`}
                              >
                                Shared Study Notes
                              </button>
                            </>
                          )}

                          {/* Teacher Specific Deep Tools */}
                          {currentUser.role === "teacher" && (
                            <>
                              <button
                                onClick={() => {
                                  setCurrentView("leaderboard");
                                  setMobileMenuOpen(false);
                                }}
                                className={`w-full py-2 px-3.5 rounded-lg text-left text-xs font-bold transition-colors block ${
                                  currentView === "leaderboard" 
                                    ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300"
                                    : "text-slate-500 hover:text-indigo-650 dark:text-slate-400 dark:hover:text-white"
                                }`}
                              >
                                Leaderboard Standings
                              </button>
                            </>
                          )}

                          {/* Shared Profile & Settings (Only shown to Students/Teachers/Parents inside More Tools) */}
                          <button
                            onClick={() => {
                              setCurrentView("profile");
                              setMobileMenuOpen(false);
                            }}
                            className={`w-full py-2 px-3.5 rounded-lg text-left text-xs font-bold transition-colors block ${
                              currentView === "profile" 
                                ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300"
                                : "text-slate-500 hover:text-indigo-650 dark:text-slate-400 dark:hover:text-white"
                            }`}
                          >
                            Digital ID Badge
                          </button>

                          <button
                            onClick={() => {
                              setCurrentView("settings");
                              setMobileMenuOpen(false);
                            }}
                            className={`w-full py-2 px-3.5 rounded-lg text-left text-xs font-bold transition-colors block ${
                              currentView === "settings" 
                                ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300"
                                : "text-slate-500 hover:text-indigo-650 dark:text-slate-400 dark:hover:text-white"
                            }`}
                          >
                            Config Settings
                          </button>

                        </div>
                      )}
                    </div>
                  )}

                </nav>

                <hr className="border-slate-100 dark:border-slate-800" />

                {/* Subject shortcut folder section */}
                <div className="space-y-2.5 font-sans">
                  <h3 className={`text-[10px] font-bold uppercase text-slate-400 dark:text-slate-500 tracking-wider text-left pl-3 ${sidebarCollapsed ? "lg:hidden" : "block"}`}>
                    Subjects Directory
                  </h3>
                  <div className={`space-y-1 max-h-48 overflow-y-auto font-medium text-xs ${sidebarCollapsed ? "lg:flex lg:flex-col lg:items-center lg:gap-1.5" : ""}`}>
                    {subjects.filter(subj => ["subj-math", "subj-phys", "subj-chem", "subj-lit"].includes(subj.id)).map((subj) => {
                      const isSelected = currentView === "subject" && selectedSubjectId === subj.id;
                      
                      // Map to beautifully clean, literal labels matching student comprehension range
                      let literalLabel = subj.name;
                      if (subj.id === "subj-math") literalLabel = "Mathematics";
                      else if (subj.id === "subj-phys") literalLabel = "Physics";
                      else if (subj.id === "subj-chem") literalLabel = "Chemistry";
                      else if (subj.id === "subj-lit") literalLabel = "English";

                      return (
                        <button
                          key={subj.id}
                          onClick={() => handleSelectSubject(subj.id)}
                          className={`w-full text-left transition-all cursor-pointer rounded-xl flex items-center justify-between ${
                            sidebarCollapsed ? "lg:w-10 lg:h-10 lg:justify-center lg:p-0" : "py-2 px-3.5"
                          } ${
                            isSelected
                              ? "bg-slate-105 dark:bg-slate-800 border-l-4 border-indigo-600 text-indigo-605 dark:text-white font-bold"
                              : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-850/50"
                          }`}
                          title={literalLabel}
                        >
                          {sidebarCollapsed ? (
                            <span className="text-[10px] font-bold tracking-tight font-mono uppercase text-indigo-600 dark:text-indigo-455 lg:block hidden">
                              {subj.code.slice(0, 2)}
                            </span>
                          ) : (
                            <>
                              <span className="truncate pr-1.5 text-left">{literalLabel}</span>
                              <span className="text-[9px] font-mono text-slate-400 dark:text-slate-500 shrink-0">{subj.code}</span>
                            </>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="subject-sidebar-content"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-6"
              >
                {/* Back button + Subject name top of sidebar */}
                <div className="space-y-3">
                  <div className={`flex items-center ${sidebarCollapsed ? "lg:justify-center" : "justify-between"}`}>
                    <button
                      onClick={handleBackToGlobal}
                      className="flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-805 dark:hover:text-indigo-305 transition-colors py-1 cursor-pointer"
                      title="Back to Global Workspace"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      <span className={`${sidebarCollapsed ? "lg:hidden" : "inline"}`}>Back to Portal</span>
                    </button>

                    <button 
                      onClick={() => setMobileMenuOpen(false)}
                      className="lg:hidden p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 transition-colors"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  {sidebarCollapsed ? (
                    <div 
                      className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-indigo-600 text-white rounded-xl flex items-center justify-center mx-auto shadow-md cursor-pointer hover:scale-105 transition-transform animate-pulse" 
                      title={currentSubject?.name}
                      onClick={handleBackToGlobal}
                    >
                      <span className="text-xs font-extrabold font-mono uppercase">
                        {currentSubject?.code.slice(0, 2)}
                      </span>
                    </div>
                  ) : (
                    <div className="bg-slate-50 dark:bg-slate-950 p-3.5 rounded-2xl border border-slate-150 dark:border-slate-800/80 text-left">
                      <span className="text-[9px] uppercase font-mono font-extrabold text-indigo-650 dark:text-indigo-400 tracking-wider">Active Subject</span>
                      <p className="text-xs font-extrabold text-slate-850 dark:text-white leading-tight mt-1 truncate">{currentSubject?.name}</p>
                      <div className="flex items-center justify-between gap-1 mt-1.5">
                        <span className="text-[9px] font-mono bg-indigo-100 dark:bg-indigo-950/65 text-indigo-700 dark:text-indigo-300 px-1.5 py-0.5 rounded font-bold">
                          {currentSubject?.code}
                        </span>
                        <span className="text-[8px] text-slate-400 dark:text-slate-500 uppercase tracking-widest font-mono font-bold">Subject mode</span>
                      </div>
                    </div>
                  )}
                </div>

                <hr className="border-slate-100 dark:border-slate-800" />
                <div className="space-y-1 text-xs font-semibold" id="subject-specific-navigation">
                  <h3 className={`text-[10px] font-bold uppercase text-slate-400 dark:text-slate-500 tracking-wider text-left pl-3 mb-2 ${sidebarCollapsed ? "lg:hidden" : "block"}`}>
                    Course Directory
                  </h3>

                  <div className={`space-y-1.5 ${sidebarCollapsed ? "lg:flex lg:flex-col lg:items-center lg:gap-1.5" : ""}`}>
                    {/* 1. Notes */}
                    <button
                      onClick={() => {
                        setSubjectActiveTab("notes");
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full text-left transition-all cursor-pointer rounded-xl flex items-center justify-between ${
                        sidebarCollapsed ? "lg:w-10 lg:h-10 lg:justify-center lg:p-0" : "py-2.5 px-3.5"
                      } ${
                        subjectActiveTab === "notes"
                          ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950 font-extrabold shadow-sm"
                          : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-850/50"
                      }`}
                      title="Notes"
                    >
                      <span className="flex items-center gap-2">
                        <BookOpen className="h-4 w-4 shrink-0 text-indigo-505" />
                        <span className={`${sidebarCollapsed ? "lg:hidden" : "lg:inline"}`}>Notes</span>
                      </span>
                      {!sidebarCollapsed && counts.notes > 0 && (
                        <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">{counts.notes}</span>
                      )}
                    </button>

                    {/* 2. Assignments */}
                    <button
                      onClick={() => {
                        setSubjectActiveTab("assignments");
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full text-left transition-all cursor-pointer rounded-xl flex items-center justify-between ${
                        sidebarCollapsed ? "lg:w-10 lg:h-10 lg:justify-center lg:p-0" : "py-2.5 px-3.5"
                      } ${
                        subjectActiveTab === "assignments"
                          ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950 font-extrabold shadow-sm"
                          : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-850/50"
                      }`}
                      title="Assignments"
                    >
                      <span className="flex items-center gap-2">
                        <FileText className="h-4 w-4 shrink-0 text-rose-505" />
                        <span className={`${sidebarCollapsed ? "lg:hidden" : "lg:inline"}`}>Assignments</span>
                      </span>
                      {!sidebarCollapsed && counts.assignments > 0 && (
                        <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">{counts.assignments}</span>
                      )}
                    </button>

                    {/* 3. Live Classes */}
                    <button
                      onClick={() => {
                        setSubjectActiveTab("live_classes");
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full text-left transition-all cursor-pointer rounded-xl flex items-center justify-between ${
                        sidebarCollapsed ? "lg:w-10 lg:h-10 lg:justify-center lg:p-0" : "py-2.5 px-3.5"
                      } ${
                        subjectActiveTab === "live_classes"
                          ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950 font-extrabold shadow-sm"
                          : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-850/50"
                      }`}
                      title="Live Classes"
                    >
                      <span className="flex items-center gap-2">
                        <Radio className={`h-4 w-4 shrink-0 text-red-500 ${counts.live_classes > 0 ? "animate-pulse" : ""}`} />
                        <span className={`${sidebarCollapsed ? "lg:hidden" : "lg:inline"}`}>Live Classes</span>
                      </span>
                      {counts.live_classes > 0 ? (
                        <span className="bg-rose-500 text-white font-extrabold text-[8px] px-1.5 py-0.5 rounded-full uppercase tracking-wider animate-pulse leading-none">Open</span>
                      ) : null}
                    </button>

                    {/* 4. Announcements */}
                    <button
                      onClick={() => {
                        setSubjectActiveTab("announcements");
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full text-left transition-all cursor-pointer rounded-xl flex items-center justify-between ${
                        sidebarCollapsed ? "lg:w-10 lg:h-10 lg:justify-center lg:p-0" : "py-2.5 px-3.5"
                      } ${
                        subjectActiveTab === "announcements"
                          ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950 font-extrabold shadow-sm"
                          : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-850/50"
                      }`}
                      title="Announcements"
                    >
                      <span className="flex items-center gap-2">
                        <Megaphone className="h-4 w-4 shrink-0 text-emerald-505" />
                        <span className={`${sidebarCollapsed ? "lg:hidden" : "lg:inline"}`}>Announcements</span>
                      </span>
                      {!sidebarCollapsed && counts.announcements > 0 && (
                        <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">{counts.announcements}</span>
                      )}
                    </button>

                    {/* 5. Resources */}
                    <button
                      onClick={() => {
                        setSubjectActiveTab("resources");
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full text-left transition-all cursor-pointer rounded-xl flex items-center justify-between ${
                        sidebarCollapsed ? "lg:w-10 lg:h-10 lg:justify-center lg:p-0" : "py-2.5 px-3.5"
                      } ${
                        subjectActiveTab === "resources"
                          ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950 font-extrabold shadow-sm"
                          : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-850/50"
                      }`}
                      title="Resources"
                    >
                      <span className="flex items-center gap-2">
                        <SlidersHorizontal className="h-4 w-4 shrink-0 text-amber-500" />
                        <span className={`${sidebarCollapsed ? "lg:hidden" : "lg:inline"}`}>Resources</span>
                      </span>
                      {!sidebarCollapsed && counts.resources > 0 && (
                        <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">{counts.resources}</span>
                      )}
                    </button>

                    {/* 6. Question Bank */}
                    <button
                      onClick={() => {
                        setSubjectActiveTab("question_bank");
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full text-left transition-all cursor-pointer rounded-xl flex items-center justify-between ${
                        sidebarCollapsed ? "lg:w-10 lg:h-10 lg:justify-center lg:p-0" : "py-2.5 px-3.5"
                      } ${
                        subjectActiveTab === "question_bank"
                          ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950 font-extrabold shadow-sm"
                          : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-850/50"
                      }`}
                      title="Question Bank"
                    >
                      <span className="flex items-center gap-2">
                        <FileCode className="h-4 w-4 shrink-0 text-blue-505" />
                        <span className={`${sidebarCollapsed ? "lg:hidden" : "lg:inline"}`}>Question Bank</span>
                      </span>
                      {!sidebarCollapsed && counts.question_bank > 0 && (
                        <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">{counts.question_bank}</span>
                      )}
                    </button>

                    {/* 7. Discussions */}
                    <button
                      onClick={() => {
                        setSubjectActiveTab("discussion");
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full text-left transition-all cursor-pointer rounded-xl flex items-center justify-between ${
                        sidebarCollapsed ? "lg:w-10 lg:h-10 lg:justify-center lg:p-0" : "py-2.5 px-3.5"
                      } ${
                        subjectActiveTab === "discussion"
                          ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950 font-extrabold shadow-sm"
                          : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-850/50"
                      }`}
                      title="Discussions"
                    >
                      <span className="flex items-center gap-2">
                        <MessageSquare className="h-4 w-4 shrink-0 text-sky-505" />
                        <span className={`${sidebarCollapsed ? "lg:hidden" : "lg:inline"}`}>Discussions</span>
                      </span>
                      {!sidebarCollapsed && counts.discussion > 0 && (
                        <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">{counts.discussion}</span>
                      )}
                    </button>

                    {/* 8. Recordings */}
                    <button
                      onClick={() => {
                        setSubjectActiveTab("class_recordings");
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full text-left transition-all cursor-pointer rounded-xl flex items-center justify-between ${
                        sidebarCollapsed ? "lg:w-10 lg:h-10 lg:justify-center lg:p-0" : "py-2.5 px-3.5"
                      } ${
                        subjectActiveTab === "class_recordings"
                          ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950 font-extrabold shadow-sm"
                          : "text-slate-500 hover:text-slate-805 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-850/50"
                      }`}
                      title="Recordings"
                    >
                      <span className="flex items-center gap-2">
                        <Tv className="h-4 w-4 shrink-0 text-violet-505" />
                        <span className={`${sidebarCollapsed ? "lg:hidden" : "lg:inline"}`}>Recordings</span>
                      </span>
                      {!sidebarCollapsed && counts.class_recordings > 0 && (
                        <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">{counts.class_recordings}</span>
                      )}
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* LOGOUT BUTTON FOOTER */}
        <div className="space-y-4">
          <hr className="border-slate-100 dark:border-slate-800" />
          <button
            onClick={() => {
              logout();
              triggerPushSimulation("Logged Out", "See you next term!");
            }}
            className={`w-full py-3 px-4 text-slate-500 dark:text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 hover:text-rose-650 dark:hover:text-rose-400 rounded-xl flex items-center transition-all cursor-pointer text-xs font-bold ${
              sidebarCollapsed ? "lg:justify-center lg:px-2" : "gap-3"
            }`}
            title="Close Session / Exit"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span className={`${sidebarCollapsed ? "lg:hidden" : "lg:inline"} truncate`}>Close Session / Exit</span>
          </button>
        </div>

      </aside>

      {/* ========================================================= */}
      {/* 2. MAIN APPLICATION CONTENT VIEW (TOP STATS BAR + VIEW ROUTER) */}
      {/* ========================================================= */}
      
      <main className="flex-grow flex flex-col min-w-0" id="main-content-canvas">
        
        {/* CASE A: GOOGLE MAPS DEMO KEY QUOTA WARNING BANNER */}
        {mapsQuotaExceeded && !quotaBannerDismissed && (
          <div className="bg-amber-50 dark:bg-amber-950/80 border-b border-amber-200 dark:border-amber-800 px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-900 dark:text-amber-100 z-40">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>
                The free demo Google Maps quota for this app has been exceeded or the key is restricted.{" "}
                <a
                  href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold underline hover:text-amber-700 dark:hover:text-amber-300"
                >
                  Upgrade or resolve quota limits
                </a>
              </span>
            </div>
            <button
              type="button"
              onClick={() => setQuotaBannerDismissed(true)}
              className="p-1 hover:bg-amber-200/50 dark:hover:bg-amber-900/50 rounded-lg cursor-pointer"
              aria-label="Dismiss maps warning"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* GLOBAL TOP-BAR STRIP */}
        <header className="sticky top-0 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center justify-between gap-4 z-30 h-20">
          
          <div className="flex items-center gap-3">
            {/* Mobile hamburger menu */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 bg-slate-100 dark:bg-slate-800 rounded-xl transition-colors cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Welcome banner brief */}
            <div className="hidden sm:block text-left">
              <span className="text-[10px] text-slate-450 font-mono font-bold uppercase tracking-wider block">
                Active Desk Session
              </span>
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 leading-none mt-0.5">
                Hi, {currentUser.name} • <span className="text-indigo-650 dark:text-indigo-400 font-mono capitalize text-xs font-black">{currentUser.role}</span>
              </h3>
            </div>
          </div>

          {/* BEAUTIFUL SEGMENTED PARTITION SWITCHER */}
          <div className="hidden lg:flex items-center gap-1 bg-slate-100 dark:bg-slate-950 p-1 rounded-2xl border border-slate-200/50 dark:border-slate-800/80">
            <span className="text-[9px] font-mono font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider px-2">
              Partition:
            </span>
            {(["student", "teacher", "parent", "admin", "driver"] as const).map((r) => (
              <button
                key={r}
                onClick={() => {
                  let email = "student@eduhub.com";
                  if (r === "teacher") email = "teacher@eduhub.com";
                  else if (r === "parent") email = "parent@eduhub.com";
                  else if (r === "admin") email = "admin@eduhub.com";
                  else if (r === "driver") email = "driver@eduhub.com";
                  login(email);
                  setDriverTab("attendance");
                  setCurrentView("dashboard");
                  triggerPushSimulation(
                    "🔄 Role Switched",
                    `Active Partition changed to: ${r.toUpperCase()}`
                  );
                }}
                className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                  currentUser.role === r
                    ? r === "student"
                      ? "bg-indigo-650 text-white font-black shadow-md shadow-indigo-200/20"
                      : r === "teacher"
                      ? "bg-emerald-600 text-white font-black shadow-md shadow-emerald-200/20"
                      : r === "parent"
                      ? "bg-amber-600 text-white font-black shadow-md shadow-amber-200/20"
                      : r === "driver"
                      ? "bg-sky-600 text-white font-black shadow-md shadow-sky-200/20"
                      : "bg-purple-650 text-white font-black shadow-md shadow-purple-200/20"
                    : "text-slate-500 hover:text-slate-850 dark:text-slate-400 dark:hover:text-slate-200"
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          {/* MOBILE PARTITION SELECTOR */}
          <div className="lg:hidden">
            <select
              value={currentUser.role}
              onChange={(e) => {
                const r = e.target.value as any;
                let email = "student@eduhub.com";
                if (r === "teacher") email = "teacher@eduhub.com";
                else if (r === "parent") email = "parent@eduhub.com";
                else if (r === "admin") email = "admin@eduhub.com";
                else if (r === "driver") email = "driver@eduhub.com";
                login(email);
                setDriverTab("attendance");
                setCurrentView("dashboard");
                triggerPushSimulation(
                  "🔄 Role Switched",
                  `Active Partition: ${r.toUpperCase()}`
                );
              }}
              className="px-2.5 py-1.5 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-extrabold text-slate-700 dark:text-slate-200 focus:outline-hidden"
            >
              <option value="student">Student Portal</option>
              <option value="teacher">Teacher Portal</option>
              <option value="parent">Parent Portal</option>
              <option value="admin">Admin Portal</option>
              <option value="driver">Driver Portal</option>
            </select>
          </div>

          {/* Quick global search field */}
          <form onSubmit={handleGlobalSearchSubmit} className="max-w-xs md:max-w-md w-full relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search notes, announcements or files..."
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden font-sans"
            />
          </form>

          {/* Mini Settings / Profile badges triggers */}
          <div className="flex items-center gap-4">
            {/* Dark mode palette shortcut */}
            <button
              onClick={toggleAppMode}
              className="p-2 text-slate-400 hover:text-indigo-650 dark:hover:text-indigo-400 transition-colors cursor-pointer"
              title="Toggle darkness theme"
            >
              {preferences.darkMode ? <Sun className="h-5 w-5 text-yellow-500 fill-yellow-500" /> : <Moon className="h-5 w-5" />}
            </button>

            {/* Real-time Notifications Bell & Dropdown */}
            <div className="relative">
              <button
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="p-2 text-slate-400 hover:text-indigo-650 dark:hover:text-indigo-400 transition-colors cursor-pointer relative"
                title="Notifications Desk"
              >
                <Bell className="h-5 w-5" />
                {notifications && notifications.filter(n => !(n.isRead ?? n.read)).length > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-rose-500 rounded-full animate-ping" />
                )}
                {notifications && notifications.filter(n => !(n.isRead ?? n.read)).length > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-rose-500 rounded-full" />
                )}
              </button>

              {notificationsOpen && (
                <>
                  <div 
                    className="fixed inset-0 z-40" 
                    onClick={() => setNotificationsOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-2xl shadow-xl z-50 overflow-hidden text-left font-sans">
                    <div className="p-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-955">
                      <span className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">Course Notifications</span>
                      {notifications && notifications.length > 0 && (
                        <button 
                          onClick={() => {
                            clearAllNotifications();
                            triggerPushSimulation("Cleared", "All alerts marked as cleared.");
                          }}
                          className="text-[10px] text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-455 font-semibold cursor-pointer"
                        >
                          Clear All
                        </button>
                      )}
                    </div>
                    <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                      {!notifications || notifications.length === 0 ? (
                        <div className="p-6 text-center text-slate-400 text-xs">
                          🎉 All caught up! No active warnings.
                        </div>
                      ) : (
                        notifications.map((notif) => {
                          const isUnread = !(notif.isRead ?? notif.read);
                          return (
                            <div 
                              key={notif.id}
                              onClick={() => {
                                markNotificationAsRead(notif.id);
                                setNotificationsOpen(false);
                                if (notif.subjectId) {
                                  setSelectedSubjectId(notif.subjectId);
                                  if (notif.contentId) {
                                    setFocusedContentId(notif.contentId);
                                  }
                                  setCurrentView("subject");
                                }
                              }}
                              className={`p-3.5 hover:bg-slate-50 dark:hover:bg-slate-950 cursor-pointer transition-colors text-xs ${
                                isUnread ? "bg-indigo-50/20 dark:bg-indigo-950/10 font-medium" : ""
                              }`}
                            >
                              <div className="flex items-start justify-between gap-1">
                                <span className="font-extrabold text-slate-850 dark:text-slate-200 leading-snug">{notif.title}</span>
                                {isUnread && <span className="h-1.5 w-1.5 bg-indigo-600 rounded-full shrink-0 mt-1" />}
                              </div>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{notif.message || notif.content}</p>
                              <span className="text-[9px] font-mono text-slate-400 block mt-1.5">
                                {new Date(notif.createdAt || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Quick Live Voice Launch Button */}
            <button
              onClick={() => setCurrentView("live_voice")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all shadow-xs active:scale-95 cursor-pointer ${
                currentView === "live_voice"
                  ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-indigo-500/20"
                  : "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 border border-indigo-200 dark:border-indigo-800/60"
              }`}
              title="Launch Gemini 3.8 Live Voice"
            >
              <Radio className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
              <span className="hidden sm:inline">Live Voice</span>
            </button>

            {/* Profile badge shortcut trigger */}
            <button
              onClick={() => setCurrentView("profile")}
              className="flex items-center gap-2 p-1.5 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 border-2 border-indigo-100 dark:border-indigo-900/40 rounded-full transition-all cursor-pointer overflow-hidden"
            >
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="h-7 w-7 rounded-full shrink-0 object-cover"
              />
              <span className="text-[10px] font-mono font-bold pr-2 uppercase text-slate-500 hidden md:block">
                Badge ID
              </span>
            </button>
          </div>

        </header>

        {/* WORKSPACE DYNAMIC PANEL SCROLLER */}
        <section className="flex-grow p-6 md:p-8 max-w-7xl w-full mx-auto overflow-y-auto">
          
          <AnimatePresence mode="wait">
            <motion.div
              key={currentView + (currentView === "subject" ? selectedSubjectId : "")}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-6"
            >
              {/* MAIN VIEW-SWITCH ROUTING */}
              {currentView === "dashboard" && (
                <>
                  {currentUser.role === "student" && <StudentDashboard onNavigate={handleDashboardNavigate} />}
                  {currentUser.role === "teacher" && <TeacherDashboard onNavigate={handleDashboardNavigate} />}
                  {currentUser.role === "parent" && <ParentDashboard onNavigate={handleDashboardNavigate} />}
                  {currentUser.role === "admin" && <AdminDashboard onNavigate={handleDashboardNavigate} />}
                  {currentUser.role === "driver" && (
                    <DriverDashboard
                      onNavigate={handleDashboardNavigate}
                      mapsQuotaExceeded={mapsQuotaExceeded}
                      initialTab={driverTab}
                    />
                  )}
                </>
              )}

              {currentView === "bus" && (
                <SchoolBusTracker
                  mapsQuotaExceeded={mapsQuotaExceeded}
                  onNavigate={handleDashboardNavigate}
                  defaultShowDriverConsole={currentUser.role === "driver"}
                />
              )}

              {currentView === "assignments" && (
                <AssignmentsView />
              )}

              {currentView === "calendar" && (
                <MasterCalendar />
              )}

              {currentView === "planner" && (
                <StudyPlanner />
              )}

              {currentView === "exams" && (
                <ExamTracker />
              )}

              {currentView === "cards" && (
                <FlashcardDeck />
              )}

              {currentView === "leaderboard" && (
                <Leaderboard />
              )}

              {currentView === "ai" && (
                <AIAssistant />
              )}

              {currentView === "live_voice" && (
                <GeminiLiveVoice />
              )}

              {currentView === "notes" && (
                <NotesLibrary />
              )}

              {currentView === "notices" && (
                <AnnouncementsHub />
              )}

              {currentView === "profile" && (
                <ProfileHub />
              )}

              {currentView === "settings" && (
                <SettingsView />
              )}

              {currentView === "messenger" && (
                <ARKMessenger />
              )}

              {currentView === "subject" && (
                <SubjectSpace 
                  selectedSubjectId={selectedSubjectId}
                  focusedContentId={focusedContentId}
                  onClearFocusedContent={() => setFocusedContentId(null)}
                  onBack={() => setCurrentView("dashboard")}
                  onSelectNote={handleSelectNoteFromOuter}
                />
              )}
            </motion.div>
          </AnimatePresence>

        </section>

      </main>

      {/* FLOATING ARK SOCRATES COGNITIVE TUTOR SLIDING DRAWER TRIGGER */}
      <div className="fixed bottom-6 right-6 z-40 select-none">
        <button
          onClick={() => setSocratesDrawerOpen(!socratesDrawerOpen)}
          className="flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-extrabold text-xs rounded-full shadow-lg hover:shadow-indigo-500/25 transition-all hover:scale-105 active:scale-95 cursor-pointer relative group"
          title="Ask Socrates - your interactive AI study tutor"
        >
          <span className="absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-20 animate-ping group-hover:opacity-30 duration-1000 -inset-0 rounded-full" />
          <Sparkles className="h-4 w-4 text-yellow-300 fill-yellow-300/20" />
          <span>Socrates Tutor</span>
        </button>
      </div>

      <AnimatePresence>
        {socratesDrawerOpen && (
          <>
            {/* Backdrop transparent screen */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.35 }}
              exit={{ opacity: 0 }}
              onClick={() => setSocratesDrawerOpen(false)}
              className="fixed inset-0 bg-slate-950 z-45"
            />

            {/* Sliding Drawer containing SocratesTutor Socratic dialogue AI assistant */}
            <motion.div
              initial={{ x: "100%", opacity: 0.95 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "100%", opacity: 0.95 }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="fixed right-0 top-0 bottom-0 w-full max-w-md md:max-w-lg bg-white dark:bg-slate-900 shadow-2xl z-50 flex flex-col border-l border-slate-200 dark:border-slate-800"
            >
              {/* Drawer header */}
              <div className="p-4 border-b border-slate-105 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-955">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-indigo-550/10 rounded-lg">
                    <Sparkles className="h-4 w-4 text-indigo-650 dark:text-indigo-400" />
                  </div>
                  <div className="text-left">
                    <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">Socrates Socratic Tutor</h4>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">Ask a general question, or choose a topic</p>
                  </div>
                </div>
                <button
                  onClick={() => setSocratesDrawerOpen(false)}
                  className="p-1.5 hover:bg-slate-150 dark:hover:bg-slate-800 rounded-lg text-slate-400 dark:text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Socratic dialogue workspace scrollable area */}
              <div className="flex-grow overflow-hidden flex flex-col p-4 bg-slate-50/50 dark:bg-slate-950/20">
                <SocratesTutor />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Floating Gemini 3.8 Live Voice Quick-Launch Button */}
      {currentView !== "live_voice" && (
        <button
          onClick={() => setIsLiveVoiceModalOpen(true)}
          className="fixed bottom-6 right-6 z-40 px-4 py-3 bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-700 hover:from-indigo-700 hover:to-violet-700 text-white rounded-2xl shadow-xl shadow-indigo-600/30 flex items-center gap-2.5 transition-all hover:scale-105 active:scale-95 border border-white/20 cursor-pointer"
          title="Open Gemini 3.8 Live Voice Session"
        >
          <div className="relative">
            <Radio className="w-5 h-5 text-emerald-300 animate-pulse" />
            <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          </div>
          <span className="text-xs font-black tracking-wide hidden sm:inline">
            Gemini 3.8 Live
          </span>
        </button>
      )}

      {/* Floating Modal for Live Voice */}
      <AnimatePresence>
        {isLiveVoiceModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="w-full max-w-4xl"
            >
              <GeminiLiveVoice isOpen={true} onClose={() => setIsLiveVoiceModalOpen(false)} />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
