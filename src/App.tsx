import React, { useState, useEffect } from "react";
import { AppProvider, useApp } from "./AppContext";
import { AuthScreens } from "./components/AuthScreens";
import { StudentDashboard } from "./components/StudentDashboard";
import { TeacherDashboard } from "./components/TeacherDashboard";
import { ParentDashboard } from "./components/ParentDashboard";
import { AdminDashboard } from "./components/AdminDashboard";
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
  Bell,
  Check,
  MessageSquare
} from "lucide-react";

function AppContent() {
  const { 
    currentUser, 
    logout, 
    preferences, 
    updatePreferences, 
    subjects, 
    notes, 
    announcements,
    notifications,
    markNotificationAsRead,
    clearAllNotifications,
    triggerPushSimulation,
    messengerTargetId
} = useApp();

  // Mobile navigation drawer toggle
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Desktop sidebar collapsed state
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Notifications bell dropdown open
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  // Focused content for deep linking
  const [focusedContentId, setFocusedContentId] = useState<string | null>(null);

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

  // PRIMARY VIEW ROUTING STATE
  const [currentView, setCurrentView] = useState<"dashboard" | "notes" | "notices" | "profile" | "settings" | "subject" | "calendar" | "planner" | "exams" | "cards" | "ai" | "leaderboard" | "messenger">("dashboard");
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);

  // Global search bar state
  const [globalSearch, setGlobalSearch] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);

  if (!currentUser) {
    return (
      <div className={`${preferences.darkMode ? "dark bg-slate-950" : "bg-slate-50"} min-h-screen transition-colors duration-200`}>
        <AuthScreens />
      </div>
    );
  }

  const handleSelectSubject = (subjectId: string) => {
    setSelectedSubjectId(subjectId);
    setCurrentView("subject");
    setMobileMenuOpen(false);
  };

  const handleSelectNoteFromOuter = (noteObj: any) => {
    setCurrentView("notes");
    setMobileMenuOpen(false);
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
            
            {/* Dashboard shortcut */}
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
                  : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-indigo-600 dark:hover:text-indigo-300"
              }`}
              title="My Dashboard Center"
            >
              <Activity className="h-4 w-4 shrink-0" />
              <span className={`${sidebarCollapsed ? "lg:hidden" : "lg:inline"} truncate`}>My Dashboard Center</span>
            </button>

            {/* 1. MASTER CALENDAR SHORTCUT */}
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
                  : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-indigo-600 dark:hover:text-indigo-300"
              }`}
              title="School Master Calendar"
            >
              <Calendar className="h-4 w-4 shrink-0" />
              <span className={`${sidebarCollapsed ? "lg:hidden" : "lg:inline"} truncate`}>School Master Calendar</span>
            </button>

            {/* 2. STUDY TIMER & TASK CHECKLISTS */}
            <button
              onClick={() => {
                setCurrentView("planner");
                setMobileMenuOpen(false);
              }}
              className={`w-full py-3 px-4 rounded-xl flex items-center transition-all cursor-pointer text-left ${
                sidebarCollapsed ? "lg:justify-center lg:px-2" : "gap-3"
              } ${
                currentView === "planner" 
                  ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-bold" 
                  : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-indigo-600 dark:hover:text-indigo-300"
              }`}
              title="Study Planner & Tasks"
            >
              <Timer className="h-4 w-4 shrink-0" />
              <span className={`${sidebarCollapsed ? "lg:hidden" : "lg:inline"} truncate`}>Study Planner & Tasks</span>
            </button>

            {/* 3. EXAM MATRICES AND CHECKLISTS */}
            <button
              onClick={() => {
                setCurrentView("exams");
                setMobileMenuOpen(false);
              }}
              className={`w-full py-3 px-4 rounded-xl flex items-center transition-all cursor-pointer text-left ${
                sidebarCollapsed ? "lg:justify-center lg:px-2" : "gap-3"
              } ${
                currentView === "exams" 
                  ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-bold" 
                  : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-indigo-600 dark:hover:text-indigo-300"
              }`}
              title="Exam Center & Analytics"
            >
              <Award className="h-4 w-4 shrink-0" />
              <span className={`${sidebarCollapsed ? "lg:hidden" : "lg:inline"} truncate`}>Exam Center & Analytics</span>
            </button>

            {/* 4. ACTIVE RECALL MEMORIZER */}
            <button
              onClick={() => {
                setCurrentView("cards");
                setMobileMenuOpen(false);
              }}
              className={`w-full py-3 px-4 rounded-xl flex items-center transition-all cursor-pointer text-left ${
                sidebarCollapsed ? "lg:justify-center lg:px-2" : "gap-3"
              } ${
                currentView === "cards" 
                  ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-bold" 
                  : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-indigo-600 dark:hover:text-indigo-300"
              }`}
              title="Recall Flashcards"
            >
              <Layers className="h-4 w-4 shrink-0" />
              <span className={`${sidebarCollapsed ? "lg:hidden" : "lg:inline"} truncate`}>Recall Flashcards</span>
            </button>

            {/* 4.5. CLASSROOM RANKINGS LEADERBOARD */}
            <button
              onClick={() => {
                setCurrentView("leaderboard");
                setMobileMenuOpen(false);
              }}
              className={`w-full py-3 px-4 rounded-xl flex items-center transition-all cursor-pointer text-left ${
                sidebarCollapsed ? "lg:justify-center lg:px-2" : "gap-3"
              } ${
                currentView === "leaderboard" 
                  ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-bold" 
                  : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-indigo-600 dark:hover:text-indigo-300"
              }`}
              title="Classroom Leaderboard"
            >
              <Trophy className="h-4 w-4 shrink-0" />
              <span className={`${sidebarCollapsed ? "lg:hidden" : "lg:inline"} truncate`}>Classroom Leaderboard</span>
            </button>

            {/* 5. COGNITIVE ASSISTANT CHAT */}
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
                  : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-indigo-600 dark:hover:text-indigo-300"
              }`}
              title="AI TutoBuddy Assistant"
            >
              <Sparkles className="h-4 w-4 shrink-0" />
              <span className={`${sidebarCollapsed ? "lg:hidden" : "lg:inline"} truncate`}>AI TutoBuddy Assistant</span>
            </button>

            {/* Complete lecture materials library */}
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
                  : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-indigo-600 dark:hover:text-indigo-300"
              }`}
              title="Shared Study Notes"
            >
              <BookOpen className="h-4 w-4 shrink-0" />
              <span className={`${sidebarCollapsed ? "lg:hidden" : "lg:inline"} truncate`}>Shared Study Notes</span>
            </button>

            {/* Announcements board */}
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
                  : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-indigo-600 dark:hover:text-indigo-300"
              }`}
              title="Broadcast Notice Flyers"
            >
              <Megaphone className="h-4 w-4 shrink-0" />
              <span className={`${sidebarCollapsed ? "lg:hidden" : "lg:inline"} truncate`}>Broadcast Notice Flyers</span>
            </button>

            {/* ARK Messenger Shortcut */}
            <button
              onClick={() => {
                setCurrentView("messenger");
                setMobileMenuOpen(false);
              }}
              className={`w-full py-3 px-4 rounded-xl flex items-center transition-all cursor-pointer text-left ${
                sidebarCollapsed ? "lg:justify-center lg:px-2" : "gap-3"
              } ${
                currentView === "messenger" 
                  ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-bold font-extrabold" 
                  : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-indigo-600 dark:hover:text-indigo-300"
              }`}
              title="ARK Messenger Secure Intranet"
              id="sidebar-messenger"
            >
              <MessageSquare className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
              <div className="flex items-center justify-between w-full min-w-0">
                <span className={`${sidebarCollapsed ? "lg:hidden" : "lg:inline"} truncate`}>ARK Intranet Messenger</span>
                <span className="bg-rose-500 text-white font-black text-[8px] px-1.5 py-0.5 rounded-full block tracking-wide uppercase shrink-0 animate-pulse ml-1">Live</span>
              </div>
            </button>

            {/* User Profile details card */}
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
                  : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-indigo-600 dark:hover:text-indigo-300"
              }`}
              title="My ID Credentials"
            >
              <Users className="h-4 w-4 shrink-0" />
              <span className={`${sidebarCollapsed ? "lg:hidden" : "lg:inline"} truncate`}>My ID Credentials</span>
            </button>

            {/* Custom App Settings */}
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
                  : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-indigo-600 dark:hover:text-indigo-300"
              }`}
              title="Portal Configurations"
            >
              <Sliders className="h-4 w-4 shrink-0" />
              <span className={`${sidebarCollapsed ? "lg:hidden" : "lg:inline"} truncate`}>Portal Configurations</span>
            </button>

          </nav>

          <hr className="border-slate-100 dark:border-slate-800" />

          {/* Subject shortcut folder section */}
          <div className="space-y-2.5 font-sans">
            <h3 className={`text-[10px] font-bold uppercase text-slate-400 dark:text-slate-500 tracking-wider text-left pl-3 ${sidebarCollapsed ? "lg:hidden" : "block"}`}>
              Subjects Directory ({subjects.length})
            </h3>
            <div className={`space-y-1 max-h-48 overflow-y-auto font-medium text-xs ${sidebarCollapsed ? "lg:flex lg:flex-col lg:items-center lg:gap-1.5" : ""}`}>
              {subjects.map((subj) => {
                const isSelected = currentView === "subject" && selectedSubjectId === subj.id;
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
                    title={subj.name}
                  >
                    {sidebarCollapsed ? (
                      <span className="text-[10px] font-bold tracking-tight font-mono uppercase text-indigo-600 dark:text-indigo-450 lg:block hidden">
                        {subj.code.slice(0, 2)}
                      </span>
                    ) : (
                      <>
                        <span className="truncate pr-1.5 text-left">{subj.name}</span>
                        <span className="text-[9px] font-mono text-slate-400 dark:text-slate-500 shrink-0">{subj.code}</span>
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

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
        
        {/* GLOBAL TOP-BAR STRIP */}
        <header className="sticky top-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center justify-between gap-4 z-30 h-20">
          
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
                Hi, {currentUser.name} • <span className="text-indigo-600 dark:text-indigo-400 font-mono capitalize text-xs font-bold">{currentUser.role}</span>
              </h3>
            </div>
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
                {notifications && notifications.filter(n => !n.read).length > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-rose-500 rounded-full animate-ping" />
                )}
                {notifications && notifications.filter(n => !n.read).length > 0 && (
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
                        notifications.map((notif) => (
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
                              !notif.read ? "bg-indigo-50/20 dark:bg-indigo-950/10 font-medium" : ""
                            }`}
                          >
                            <div className="flex items-start justify-between gap-1">
                              <span className="font-extrabold text-slate-850 dark:text-slate-200 leading-snug">{notif.title}</span>
                              {!notif.read && <span className="h-1.5 w-1.5 bg-indigo-600 rounded-full shrink-0 mt-1" />}
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{notif.message}</p>
                            <span className="text-[9px] font-mono text-slate-400 block mt-1.5">
                              {new Date(notif.createdAt || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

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
                  {currentUser.role === "student" && <StudentDashboard onNavigate={(v: any) => setCurrentView(v)} />}
                  {currentUser.role === "teacher" && <TeacherDashboard />}
                  {currentUser.role === "parent" && <ParentDashboard />}
                  {currentUser.role === "admin" && <AdminDashboard />}
                </>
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
