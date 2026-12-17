import React, { useState, useEffect } from "react";
import { useApp } from "../AppContext";
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Trash2, 
  Clock, 
  MapPin, 
  Filter, 
  Sparkles, 
  RefreshCw, 
  Bell, 
  BookOpen, 
  Award, 
  HelpCircle,
  Users,
  Timer
} from "lucide-react";
import { CalendarEvent } from "../types";

export const MasterCalendar: React.FC = () => {
  const { 
    events, 
    addEvent, 
    deleteEvent, 
    subjects, 
    assignments, 
    exams,
    triggerPushSimulation 
  } = useApp();

  // Selected calendar viewpoint
  const [viewMode, setViewMode] = useState<"monthly" | "weekly" | "daily">("monthly");
  
  // Pivot date centering the calendar
  const [currentDate, setCurrentDate] = useState<Date>(new Date(2026, 5, 14)); // June 14, 2026 (matching school timeline)

  // Filters for calendar
  const [selectedType, setSelectedType] = useState<string>("all");
  const [selectedSubject, setSelectedSubject] = useState<string>("all");

  // Create event modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [newEventTitle, setNewEventTitle] = useState("");
  const [newEventDesc, setNewEventDesc] = useState("");
  const [newEventDate, setNewEventDate] = useState("2026-06-15");
  const [newEventTime, setNewEventTime] = useState("09:00 AM");
  const [newEventLocation, setNewEventLocation] = useState("");
  const [newEventType, setNewEventType] = useState<CalendarEvent["type"]>("event");
  const [newEventSubjectId, setNewEventSubjectId] = useState("");

  // Sync state to import Assignments and Exams into general calendar events list
  const handleAutoSync = () => {
    let count = 0;
    
    // Sync Assignments if not already present
    assignments.forEach((assign) => {
      const exists = events.some((e) => e.title.includes(assign.title));
      if (!exists) {
        addEvent({
          title: `📝 Assign: ${assign.title}`,
          description: `Due Date deadline. Points: ${assign.points}. ${assign.description}`,
          date: assign.dueDate,
          type: "assignment",
          subjectId: assign.subjectId,
          time: "11:59 PM"
        });
        count++;
      }
    });

    // Sync Exams if not already present
    exams.forEach((exam) => {
      const exists = events.some((e) => e.title.includes(exam.title));
      if (!exists) {
        addEvent({
          title: `🎯 Final Exam: ${exam.title}`,
          description: `Crucial assessment. Prep checklist activated.`,
          date: exam.date,
          type: "exam",
          subjectId: exam.subjectId,
          time: exam.time,
          location: "Assembly Exam Hall"
        });
        count++;
      }
    });

    if (count > 0) {
      triggerPushSimulation("🔄 Calendar Synced", `Successfully imported ${count} academic checkpoints directly!`);
    } else {
      triggerPushSimulation("🔄 Calendar Up-To-Date", `All assignments and exams are already synchronized.`);
    }
  };

  // Date helper methods
  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  // Go forward/backward in dates based on viewpoint
  const handleNavigateDate = (direction: "prev" | "next") => {
    const offset = direction === "prev" ? -1 : 1;
    if (viewMode === "monthly") {
      setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + offset, 1));
    } else if (viewMode === "weekly") {
      const temp = new Date(currentDate);
      temp.setDate(currentDate.getDate() + offset * 7);
      setCurrentDate(temp);
    } else {
      const temp = new Date(currentDate);
      temp.setDate(currentDate.getDate() + offset);
      setCurrentDate(temp);
    }
  };

  const getMonthName = (date: Date) => {
    return date.toLocaleString("default", { month: "long" });
  };

  // Filter events based on criteria
  const filteredEvents = events.filter((e) => {
    const typeMatch = selectedType === "all" || e.type === selectedType;
    const subjectMatch = selectedSubject === "all" || e.subjectId === selectedSubject;
    return typeMatch && subjectMatch;
  });

  // Calculate Countdown to next urgent event (Exam or Assignment)
  const getNextUrgentEvent = () => {
    const now = new Date(2026, 5, 14); // School Context reference (June 14, 2026)
    const upcoming = events
      .filter((e) => new Date(e.date) >= now && (e.type === "exam" || e.type === "assignment"))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    return upcoming[0] || null;
  };

  const urgentEvent = getNextUrgentEvent();
  const [countdownText, setCountdownText] = useState("");

  useEffect(() => {
    if (!urgentEvent) {
      setCountdownText("No test checkpoints registered.");
      return;
    }
    const target = new Date(urgentEvent.date);
    const origin = new Date(2026, 5, 14); // Constant current reference date (June 14, 2026)
    const diffMs = target.getTime() - origin.getTime();
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      setCountdownText(`Today: ${urgentEvent.title}`);
    } else if (diffDays === 1) {
      setCountdownText(`Tomorrow: ${urgentEvent.title}`);
    } else {
      setCountdownText(`${diffDays} Days until: ${urgentEvent.title}`);
    }
  }, [urgentEvent, events]);

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventTitle.trim()) {
      triggerPushSimulation("⚠️ Missing Event Title", "Please specify an event title first.");
      return;
    }
    addEvent({
      title: newEventTitle,
      description: newEventDesc,
      date: newEventDate,
      type: newEventType,
      subjectId: newEventSubjectId || undefined,
      time: newEventTime,
      location: newEventLocation || undefined
    });
    setNewEventTitle("");
    setNewEventDesc("");
    setShowAddModal(false);
  };

  // Color mappings
  const getEventTagColors = (type: CalendarEvent["type"]) => {
    const map = {
      exam: "bg-rose-50 border-rose-200 text-rose-700 dark:bg-rose-950/40 dark:border-rose-900/50 dark:text-rose-300",
      holiday: "bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-950/40 dark:border-emerald-900/50 dark:text-emerald-300",
      assignment: "bg-indigo-50 border-indigo-200 text-indigo-700 dark:bg-indigo-950/40 dark:border-indigo-900/50 dark:text-indigo-300",
      event: "bg-sky-50 border-sky-200 text-sky-700 dark:bg-sky-950/40 dark:border-sky-900/50 dark:text-sky-300",
      sports: "bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-950/40 dark:border-amber-900/50 dark:text-amber-300",
      "parent-meeting": "bg-violet-50 border-violet-200 text-violet-700 dark:bg-violet-950/40 dark:border-violet-900/50 dark:text-violet-300",
      competition: "bg-fuchsia-50 border-fuchsia-200 text-fuchsia-700 dark:bg-fuchsia-950/40 dark:border-fuchsia-900/50 dark:text-fuchsia-300"
    };
    return map[type] || "bg-slate-50 border-slate-200 text-slate-700";
  };

  // Rendering Helper for Monthly view
  const renderMonthlyGrid = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const totalDays = getDaysInMonth(year, month);
    const startOffset = getFirstDayOfMonth(year, month);
    const cells: React.ReactNode[] = [];

    // Prior Month placeholders
    for (let i = 0; i < startOffset; i++) {
      cells.push(
        <div key={`prev-${i}`} className="bg-slate-50/50 dark:bg-slate-900/40 h-28 border border-slate-150 dark:border-slate-800 opacity-30"></div>
      );
    }

    // Active Month days
    for (let day = 1; day <= totalDays; day++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const isToday = day === 14 && month === 5 && year === 2026; // Highlight School Day June 14, 2026
      
      const dayEvents = filteredEvents.filter((ev) => ev.date === dateStr);

      cells.push(
        <div 
          key={`day-${day}`} 
          className={`h-28 border border-slate-200 dark:border-slate-800 p-2 text-left flex flex-col justify-between transition-all overflow-hidden ${
            isToday 
              ? "bg-indigo-50/70 dark:bg-indigo-950/20 ring-2 ring-indigo-500/50 ring-inset" 
              : "bg-white dark:bg-slate-900"
          }`}
        >
          <div className="flex justify-between items-center">
            <span className={`text-[11px] font-mono font-bold ${
              isToday 
                ? "bg-indigo-600 text-white h-5 w-5 rounded-full flex items-center justify-center font-bold" 
                : "text-slate-700 dark:text-slate-300"
            }`}>
              {day}
            </span>
            {dayEvents.length > 0 && (
              <span className="text-[9px] bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded text-slate-500 font-bold">
                {dayEvents.length}
              </span>
            )}
          </div>

          <div className="flex-grow mt-1 space-y-1 overflow-y-auto no-scrollbar scroll-smooth">
            {dayEvents.map((ev) => {
              const subjColor = ev.subjectId ? subjects.find(s => s.id === ev.subjectId)?.color : null;
              return (
                <div 
                  key={ev.id} 
                  className={`text-[9px] border rounded-md p-1 truncate leading-tight transition-all font-sans font-semibold group flex items-center justify-between ${getEventTagColors(ev.type)}`}
                  title={`${ev.title}: ${ev.description}`}
                >
                  <span className="truncate flex items-center gap-1">
                    {subjColor && <span className={`h-1.5 w-1.5 rounded-full bg-${subjColor}-500 inline-block`}></span>}
                    {ev.title}
                  </span>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteEvent(ev.id);
                      triggerPushSimulation("Delete Alert", "Removed event from calendar.");
                    }}
                    className="opacity-0 group-hover:opacity-100 p-0.5 hover:text-red-500 text-slate-400 shrink-0 transition-opacity"
                  >
                    <Trash2 className="h-2 w-2" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    return cells;
  };

  // Rendering Helper for Weekly layout
  const renderWeeklyGrid = () => {
    const daysOffset = [];
    const pivot = new Date(currentDate);
    const dayOfWeek = pivot.getDay();
    pivot.setDate(pivot.getDate() - dayOfWeek); // Start of Sunday

    for (let i = 0; i < 7; i++) {
      daysOffset.push(new Date(pivot));
      pivot.setDate(pivot.getDate() + 1);
    }

    return (
      <div className="grid grid-cols-7 gap-3 h-96">
        {daysOffset.map((dateObj, idx) => {
          const dateStr = dateObj.toISOString().split("T")[0];
          const isToday = dateObj.getDate() === 14 && dateObj.getMonth() === 5 && dateObj.getFullYear() === 2026;
          const dayEvents = filteredEvents.filter((ev) => ev.date === dateStr);

          return (
            <div 
              key={idx}
              className={`border border-slate-200 dark:border-slate-800 p-3 rounded-2xl flex flex-col justify-between text-left h-full transition-all ${
                isToday 
                  ? "bg-indigo-50/70 dark:bg-indigo-950/20 ring-2 ring-indigo-500/50 ring-inset" 
                  : "bg-white dark:bg-slate-910"
              }`}
            >
              <div>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 font-mono font-bold uppercase tracking-wider">
                  {dateObj.toLocaleString("default", { weekday: "short" })}
                </p>
                <div className="flex items-center justify-between mt-1">
                  <span className={`text-[15px] font-black font-mono ${
                    isToday ? "text-indigo-600 dark:text-indigo-400 font-bold" : "text-slate-800 dark:text-slate-200"
                  }`}>
                    {dateObj.getDate()}
                  </span>
                  <span className="text-[9px] font-mono font-normal text-slate-400">
                    {dateObj.toLocaleString("default", { month: "short" })}
                  </span>
                </div>
                <hr className="my-2 border-slate-100 dark:border-slate-800" />
              </div>

              <div className="flex-grow space-y-1.5 overflow-y-auto no-scrollbar">
                {dayEvents.length === 0 ? (
                  <div className="text-[10px] text-slate-350 dark:text-slate-600 text-center py-6 font-mono font-light">
                    Blank day
                  </div>
                ) : (
                  dayEvents.map((ev) => (
                    <div 
                      key={ev.id} 
                      className={`text-[10px] border rounded-lg p-2 leading-tight flex flex-col gap-1 transition-all font-semibold ${getEventTagColors(ev.type)}`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="truncate pr-1 block font-bold">{ev.title}</span>
                        <button 
                          onClick={() => deleteEvent(ev.id)}
                          className="hover:text-red-500 text-slate-400 transition-colors shrink-0"
                        >
                          <Trash2 className="h-2.5 w-2.5" />
                        </button>
                      </div>
                      <span className="text-[8px] opacity-75 font-mono flex items-center gap-0.5"><Clock className="h-2 w-2" />{ev.time}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  // Daily Schedule Detail view
  const renderDailyDetail = () => {
    const todayStr = currentDate.toISOString().split("T")[0];
    const isToday = currentDate.getDate() === 14 && currentDate.getMonth() === 5 && currentDate.getFullYear() === 2026;
    const dayEvents = filteredEvents.filter((ev) => ev.date === todayStr);

    return (
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 h-96">
        {/* Day selector / metadata (col-span-4) */}
        <div className="md:col-span-4 bg-slate-55 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl flex flex-col justify-between text-left">
          <div>
            <span className="text-xs bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-mono uppercase tracking-widest font-bold px-2.5 py-1 rounded-md">
              Focused Timetable
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white mt-4 font-sans tracking-tight leading-none">
              {currentDate.toLocaleString("default", { weekday: "long" })}
            </h2>
            <p className="text-sm font-sans text-slate-500 dark:text-slate-400 mt-1">
              {currentDate.toLocaleString("default", { month: "long", day: "numeric", year: "numeric" })}
            </p>
            {isToday && (
              <span className="inline-flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-mono font-bold mt-3">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping"></span> Active Academic Day
              </span>
            )}
          </div>

          <div className="border-t border-slate-100 dark:border-slate-800 pt-4 space-y-2">
            <span className="text-xs text-slate-400 block font-mono font-medium">Daily Load Indicator:</span>
            <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full ${dayEvents.length > 3 ? "bg-rose-500" : "bg-indigo-500"}`}
                style={{ width: `${Math.min(dayEvents.length * 25, 100)}%` }}
              ></div>
            </div>
            <p className="text-[10px] text-slate-400 font-mono">
              {dayEvents.length} distinct scheduled items
            </p>
          </div>
        </div>

        {/* List of items scheduled (col-span-8) */}
        <div className="md:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl overflow-y-auto no-scrollbar scroll-smooth">
          {dayEvents.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full py-12 text-slate-405 dark:text-slate-600">
              <CalendarIcon className="h-10 w-10 opacity-30 stroke-1" />
              <p className="text-sm font-semibold mt-3">No master items scheduled</p>
              <p className="text-xs font-mono font-light mt-1">Go ahead and schedule a custom topic or test</p>
            </div>
          ) : (
            <div className="space-y-3.5 text-left">
              {dayEvents.map((ev) => (
                <div 
                  key={ev.id}
                  className="p-4 border border-slate-200/50 dark:border-slate-800 rounded-2xl flex items-start justify-between gap-4 bg-slate-50/60 dark:bg-slate-950/40 relative hover:shadow-xs hover:border-slate-300 transition-all"
                >
                  <div className="space-y-1.5 max-w-lg">
                    <div className="flex items-center gap-2">
                      <span className={`text-[9px] font-mono uppercase font-bold tracking-wider px-2 py-0.5 rounded border ${getEventTagColors(ev.type)}`}>
                        {ev.type}
                      </span>
                      {ev.subjectId && (
                        <span className="text-[10px] font-sans font-bold text-slate-500">
                          • {subjects.find(s => s.id === ev.subjectId)?.name}
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{ev.title}</h3>
                    <p className="text-xs text-slate-450 dark:text-slate-400 font-sans leading-relaxed">{ev.description}</p>
                    
                    <div className="flex flex-wrap gap-4 text-[10px] text-slate-400 font-mono pt-1">
                      {ev.time && <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{ev.time}</span>}
                      {ev.location && <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{ev.location}</span>}
                    </div>
                  </div>

                  <button 
                    onClick={() => {
                      deleteEvent(ev.id);
                      triggerPushSimulation("Alert Removed", "Deleted daily task item.");
                    }}
                    className="p-2 bg-slate-100 dark:bg-slate-800 hover:bg-red-50 dark:hover:bg-red-950/20 text-slate-400 hover:text-red-500 rounded-xl transition-all"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6" id="master-calendar-component">
      
      {/* 1. MASTER STRIP BANNER HERO (WITH COUNTDOWN TIMER) */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[2rem] p-6 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xs relative overflow-hidden">
        <div className="flex items-center gap-4 text-left">
          <div className="h-12 w-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-650 dark:text-indigo-400 flex items-center justify-center shrink-0">
            <CalendarIcon className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight leading-none flex items-center gap-2">
              Master School Calendar 
              <span className="text-[10px] font-mono font-bold bg-indigo-100 dark:bg-indigo-900/60 text-indigo-800 dark:text-indigo-300 px-2 py-0.5 rounded uppercase">
                2026 TERM
              </span>
            </h1>
            <p className="text-xs text-slate-450 dark:text-slate-400 font-mono mt-1">
              Visualize and filter school deadlines, sports matches, exams, and tutor sessions.
            </p>
          </div>
        </div>

        {/* COUNTDOWN BANNER */}
        <div className="flex items-center gap-3 px-4 py-2.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-100 dark:border-rose-900/20 rounded-2xl shrink-0 text-left font-sans max-w-sm w-full md:w-auto">
          <Timer className="h-5 w-5 text-rose-500 animate-pulse shrink-0" />
          <div>
            <span className="text-[9px] font-mono font-bold text-rose-600 dark:text-rose-400 block uppercase tracking-widest leading-none">
              Urgent Timetable Countdown
            </span>
            <span className="text-xs font-bold text-slate-850 dark:text-rose-200 block truncate max-w-xs mt-0.5 leading-tight">
              {countdownText}
            </span>
          </div>
        </div>
      </div>

      {/* 2. CALENDAR UTILITY BUTTONS BAR */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-4 font-sans shadow-2xs">
        
        {/* Date controllers */}
        <div className="flex items-center gap-3">
          <button 
            onClick={() => handleNavigateDate("prev")}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-slate-550 dark:text-slate-400 border border-slate-200/50 dark:border-slate-800 transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          
          <span className="text-sm font-black text-slate-900 dark:text-white min-w-40 select-none block text-center font-mono">
            {viewMode === "monthly" && `${getMonthName(currentDate)} ${currentDate.getFullYear()}`}
            {viewMode === "weekly" && `Week of ${currentDate.toLocaleDateString("default", { month: "short", day: "numeric" })}`}
            {viewMode === "daily" && `${currentDate.toLocaleDateString("default", { month: "short", day: "numeric", year: "numeric" })}`}
          </span>

          <button 
            onClick={() => handleNavigateDate("next")}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-slate-550 dark:text-slate-400 border border-slate-200/50 dark:border-slate-800 transition-colors cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          {/* Today button */}
          <button 
            onClick={() => setCurrentDate(new Date(2026, 5, 14))}
            className="text-xs text-indigo-650 dark:text-indigo-400 hover:underline font-mono font-bold pl-1 shrink-0"
          >
            Reset
          </button>
        </div>

        {/* View mode switches tabs */}
        <div className="flex bg-slate-100/80 dark:bg-slate-950 p-1.5 rounded-2xl border border-slate-200/40 dark:border-slate-900 shrink-0">
          {(["monthly", "weekly", "daily"] as const).map((view) => (
            <button
              key={view}
              onClick={() => setViewMode(view)}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold leading-none cursor-pointer capitalize transition-all ${
                viewMode === view 
                  ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs" 
                  : "text-slate-450 dark:text-slate-450 hover:text-slate-700 dark:hover:text-slate-200"
              }`}
            >
              {view} view
            </button>
          ))}
        </div>

        {/* General Actions group */}
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
          <button 
            onClick={handleAutoSync}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-50 dark:bg-slate-950 hover:bg-indigo-50/50 border border-slate-200 dark:border-slate-850 rounded-2xl text-xs font-bold text-slate-700 dark:text-slate-300 transition-all cursor-pointer group"
          >
            <RefreshCw className="h-3.5 w-3.5 text-indigo-505 group-hover:rotate-180 transition-transform duration-500" /> Sync Study Desk
          </button>

          <button 
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-750 rounded-2xl text-white text-xs font-bold transition-all cursor-pointer shadow-xs"
          >
            <Plus className="h-3.5 w-3.5" /> Book Slotted Slot
          </button>
        </div>
      </div>

      {/* 3. CALENDAR FILTER MATRIX PANEL */}
      <div className="flex flex-wrap items-center gap-4 bg-slate-100/50 dark:bg-slate-900/40 p-3.5 rounded-2xl border border-slate-150 dark:border-slate-800 text-xs text-left">
        <span className="flex items-center gap-1 text-slate-400 font-mono font-semibold uppercase tracking-wider text-[10px]"><Filter className="h-3 w-3" /> Filters:</span>
        
        {/* Type selector */}
        <select 
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value)}
          className="p-1.5 rounded-lg border border-slate-200 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-hidden"
        >
          <option value="all">Any Event-Type</option>
          <option value="exam">🎯 Study Exams</option>
          <option value="holiday">🌴 Holiday Break</option>
          <option value="assignment">📝 Assignments</option>
          <option value="event">🎈 Assemblies / Work</option>
          <option value="sports">🏃 Varsity Sports</option>
          <option value="parent-meeting">👪 Family Meetings</option>
          <option value="competition">🏆 Team Tournaments</option>
        </select>

        {/* Subject filter */}
        <select 
          value={selectedSubject}
          onChange={(e) => setSelectedSubject(e.target.value)}
          className="p-1.5 rounded-lg border border-slate-200 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-hidden"
        >
          <option value="all">Any Subject</option>
          {subjects.map((sub) => (
            <option key={sub.id} value={sub.id}>{sub.name}</option>
          ))}
        </select>

        {/* Stats strip count */}
        <span className="ml-auto text-slate-400 dark:text-slate-500 font-mono text-[10px]">
          Displaying {filteredEvents.length} active agenda filters
        </span>
      </div>

      {/* 4. MAIN DYNAMIC EVENT MATRIX SCREEN */}
      <div className="transition-all duration-300">
        {viewMode === "monthly" && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-[2rem] shadow-3xs text-center font-sans">
            <div className="grid grid-cols-7 gap-1 font-mono text-[10px] font-bold text-slate-400 uppercase pb-3">
              <div>Sun</div>
              <div>Mon</div>
              <div>Tue</div>
              <div>Wed</div>
              <div>Thu</div>
              <div>Fri</div>
              <div>Sat</div>
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {renderMonthlyGrid()}
            </div>
          </div>
        )}

        {viewMode === "weekly" && renderWeeklyGrid()}

        {viewMode === "daily" && renderDailyDetail()}
      </div>

      {/* 5. SEED ADD DIALOG MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/40 z-50 flex items-center justify-center p-4 backdrop-blur-xs font-sans">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl w-full max-w-md shadow-2xl text-left scale-100 animate-in fade-in zoom-in-95 duration-200">
            <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">Schedule Calendar Slot</h2>
            <p className="text-xs text-slate-400 mb-4">Assign a custom reminder, checkpoint, or test slot on your student agenda.</p>
            
            <form onSubmit={handleCreateEvent} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-500 font-bold mb-1">Activity Title *</label>
                <input 
                  type="text" 
                  value={newEventTitle}
                  onChange={(e) => setNewEventTitle(e.target.value)}
                  placeholder="e.g. Physics Group Work Session"
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-500 font-bold mb-1">Details & Description</label>
                <textarea 
                  value={newEventDesc}
                  onChange={(e) => setNewEventDesc(e.target.value)}
                  placeholder="Notes, reminders, chapters, specific instructions..."
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl h-20 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-500 font-bold mb-1">Date *</label>
                  <input 
                    type="date" 
                    value={newEventDate}
                    onChange={(e) => setNewEventDate(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-[11px]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-500 font-bold mb-1">Time</label>
                  <input 
                    type="text" 
                    value={newEventTime}
                    onChange={(e) => setNewEventTime(e.target.value)}
                    placeholder="02:30 PM"
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-[11px]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-500 font-bold mb-1">Type Label</label>
                <select 
                  value={newEventType}
                  onChange={(e) => setNewEventType(e.target.value as any)}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl"
                >
                  <option value="event">🎈 General Assembly</option>
                  <option value="exam">🎯 Testing/Examination</option>
                  <option value="assignment">📝 Deadline Homework</option>
                  <option value="sports">🏃 Athletics Meet</option>
                  <option value="parent-meeting">👪 Family Council</option>
                  <option value="competition">🏆 Team Tournament</option>
                  <option value="holiday">🌴 Break Vacations</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-500 font-bold mb-1">Subject Links</label>
                  <select 
                    value={newEventSubjectId}
                    onChange={(e) => setNewEventSubjectId(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl"
                  >
                    <option value="">No Course links</option>
                    {subjects.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-500 font-bold mb-1">Room/Location</label>
                  <input 
                    type="text" 
                    value={newEventLocation}
                    onChange={(e) => setNewEventLocation(e.target.value)}
                    placeholder="e.g. Lab 402 or Zoom"
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-2 justify-end">
                <button 
                  type="button" 
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-650 dark:text-slate-350 rounded-xl font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-750 text-white rounded-xl font-bold cursor-pointer"
                >
                  Add Slotted Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
