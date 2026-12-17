import React, { useState, useMemo, useEffect } from "react";
import { useApp } from "../AppContext";
import { 
  ArrowLeft, 
  BookOpen, 
  FileText, 
  Megaphone, 
  MessageSquare, 
  Bookmark, 
  Clock, 
  Send, 
  ThumbsUp, 
  ExternalLink,
  PlusCircle,
  HelpCircle,
  Download,
  Search,
  SlidersHorizontal,
  FolderOpen,
  Eye,
  CheckCircle,
  FileSpreadsheet,
  Video,
  FileCode,
  AlertOctagon,
  ChevronRight,
  ChevronDown,
  Filter,
  ArrowUpDown,
  BookMarked,
  Share2,
  Lock,
  Sparkles,
  Maximize,
  Check,
  Radio,
  Tv,
  Users,
  AlertCircle,
  PlayCircle,
  CloudUpload,
  Info
} from "lucide-react";
import { Subject, Note, Assignment, Announcement, DiscussionPost } from "../types";

interface SubjectSpaceProps {
  selectedSubjectId: string | null;
  focusedContentId?: string | null;
  onClearFocusedContent?: () => void;
  onBack: () => void;
  onSelectNote: (note: Note) => void;
  activeTab?: string;
  onActiveTabChange?: (tab: any) => void;
  hideInternalSidebar?: boolean;
}

export const SubjectSpace: React.FC<SubjectSpaceProps> = ({ 
  selectedSubjectId, 
  focusedContentId,
  onClearFocusedContent,
  onBack, 
  onSelectNote,
  activeTab: externalActiveTab,
  onActiveTabChange,
  hideInternalSidebar = true
}) => {
  const { 
    currentUser, 
    subjects, 
    notes, 
    assignments, 
    announcements, 
    discussions, 
    addDiscussionPost, 
    toggleLikeDiscussion,
    toggleBookmark,
    bookmarks,
    // Live Classes bindings
    liveClasses,
    createLiveClass,
    joinLiveClass,
    leaveLiveClass,
    uploadRecording,
    // Note & Assignment mutators
    addNote,
    createAssignment,
    editAssignment,
    deleteAssignment
  } = useApp();

  const [currentSubjectId, setCurrentSubjectId] = useState<string>(() => {
    return selectedSubjectId || subjects[0]?.id || "";
  });

  // Track selected tab: Notes, Assignments, Announcements, Question Bank, Past Papers, Videos, Resources, Discussion, Live Classes, Recordings
  type SubjectTab = "notes" | "assignments" | "announcements" | "question_bank" | "past_papers" | "videos" | "resources" | "discussion" | "live_classes" | "class_recordings";
  const [localActiveTab, setLocalActiveTab] = useState<SubjectTab>("notes");
  const activeTab = (externalActiveTab || localActiveTab) as SubjectTab;
  const setActiveTab = (tab: SubjectTab) => {
    setLocalActiveTab(tab);
    if (onActiveTabChange) onActiveTabChange(tab);
  };
  
  // Search & Filter state for notes
  const [noteSearchQuery, setNoteSearchQuery] = useState("");
  const [selectedChapter, setSelectedChapter] = useState<string>("all");
  const [noteSortOrder, setNoteSortOrder] = useState<"newest" | "oldest">("newest");
  
  // Simulated document reader state
  const [readingNote, setReadingNote] = useState<Note | null>(null);
  const [isReadingMode, setIsReadingMode] = useState(false);
  const [readerZoom, setReaderZoom] = useState(100);
  const [readerDark, setReaderDark] = useState(false);
  
  // Discussion comment box state
  const [commentText, setCommentText] = useState("");
  const [downloadingNoteId, setDownloadingNoteId] = useState<string | null>(null);

  // --- GOOGLE SECURITY VERIFICATION & LIVE CLASS SIMULATION STATES ---
  const [isGoogleVerifyOpen, setIsGoogleVerifyOpen] = useState(false);
  const [verifyingClassId, setVerifyingClassId] = useState<string | null>(null);
  const [googleEmailInput, setGoogleEmailInput] = useState("");
  const [verificationError, setVerificationError] = useState<string | null>(null);
  
  // Simulated streaming workspace
  const [activeLiveClassStream, setActiveLiveClassStream] = useState<any | null>(null);
  const [streamMinutesElapsed, setStreamMinutesElapsed] = useState(0);

  // --- TEACHER MODERATION STATES ---
  const [isScheduleClassOpen, setIsScheduleClassOpen] = useState(false);
  const [newClassTitle, setNewClassTitle] = useState("");
  const [newClassDate, setNewClassDate] = useState("2026-06-15");
  const [newClassTime, setNewClassTime] = useState("10:30 AM");
  const [newClassMeet, setNewClassMeet] = useState("");
  const [newClassDivs, setNewClassDivs] = useState<string[]>(["A"]);
  
  // Teacher view logs for specific class
  const [teacherSelectedClassId, setTeacherSelectedClassId] = useState<string | null>(null);
  const [recordingUrlInput, setRecordingUrlInput] = useState("");
  const [recordingNotesInput, setRecordingNotesInput] = useState("");
  const [recordingAssignmentsInput, setRecordingAssignmentsInput] = useState("");

  // --- TEACHER INFO ("i") & ADMINISTRATIVE COMMAND HUB ---
  const [isTeacherHubOpen, setIsTeacherHubOpen] = useState(false);
  const [hubTab, setHubTab] = useState<"info" | "send_notes" | "make_assignment" | "take_attendance">("info");

  // New Notes Form state
  const [newNoteTitle, setNewNoteTitle] = useState("");
  const [newNoteType, setNewNoteType] = useState<"notes" | "question_bank" | "past_paper" | "video" | "resource">("notes");
  const [newNoteChapter, setNewNoteChapter] = useState("");
  const [newNoteFileName, setNewNoteFileName] = useState("");
  const [newNoteContent, setNewNoteContent] = useState("");
  const [newNoteVideoUrl, setNewNoteVideoUrl] = useState("");
  const [newNoteDivs, setNewNoteDivs] = useState<string[]>(["A"]);

  // New Assignments Form state
  const [newAssignTitle, setNewAssignTitle] = useState("");
  const [newAssignDate, setNewAssignDate] = useState("2026-06-25");
  const [newAssignPoints, setNewAssignPoints] = useState("50");
  const [newAssignTopic, setNewAssignTopic] = useState("");
  const [newAssignDesc, setNewAssignDesc] = useState("");
  const [newAssignDivs, setNewAssignDivs] = useState<string[]>(["A"]);

  const subject = subjects.find(s => s.id === currentSubjectId);

  // Synchronize dynamic updates to selected product directory
  useEffect(() => {
    if (selectedSubjectId) {
      setCurrentSubjectId(selectedSubjectId);
    }
  }, [selectedSubjectId]);

  // Dynamic stream timer simulation
  useEffect(() => {
    let timer: any = null;
    if (activeLiveClassStream) {
      timer = setInterval(() => {
        setStreamMinutesElapsed(prev => prev + 1);
      }, 3000); // 3 seconds simulates 1 minute
    } else {
      setStreamMinutesElapsed(0);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [activeLiveClassStream]);

  // Deep-linking effect for focusedContentId
  useEffect(() => {
    if (focusedContentId) {
      const targetNote = notes.find(n => n.id === focusedContentId);
      if (targetNote && targetNote.subjectId === currentSubjectId) {
        // Map contentType to appropriate tab if applicable
        if (targetNote.contentType) {
          if (targetNote.contentType === "notes") setActiveTab("notes");
          else if (targetNote.contentType === "question_bank") setActiveTab("question_bank");
          else if (targetNote.contentType === "past_paper") setActiveTab("past_papers");
          else if (targetNote.contentType === "video") setActiveTab("videos");
          else if (targetNote.contentType === "resource") setActiveTab("resources");
        } else {
          setActiveTab("notes");
        }
        setReadingNote(targetNote);
        setIsReadingMode(true);
        if (onClearFocusedContent) onClearFocusedContent();
      }
    }
  }, [focusedContentId, currentSubjectId, notes]);

  if (!currentUser) return null;
  if (!subject) {
    return (
      <div className="p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-3 rounded-2xl">
        <HelpCircle className="h-10 w-10 text-slate-400 mx-auto animate-bounce" />
        <p className="text-sm font-bold text-slate-800 dark:text-white">Subject record not found.</p>
        <button onClick={onBack} className="text-xs text-indigo-600 hover:underline">Go back home</button>
      </div>
    );
  }

  // --- ACCESS CONTROL FILTER ---
  // Students ONLY see content matching their class division. Teachers can target specific divisions.
  const checkAccessPermission = (divisionsList?: string[]) => {
    if (currentUser.role !== "student") return true; // Teachers, admins, parents can inspect
    const studDiv = currentUser.studentInfo?.division || "A";
    if (!divisionsList || divisionsList.length === 0) return true; // Empty divisions list targets entire grade
    return divisionsList.includes(studDiv);
  };

  // --- DATA SOURCES FILTERING BASED ON CURRENT COURSE & DIVISION ---
  const subjectNotesRaw = notes.filter(n => n.subjectId === subject.id && checkAccessPermission(n.divisions));
  const subjectAssignments = assignments.filter(a => a.subjectId === subject.id); // Base Assignments table
  const subjectAnnouncements = announcements.filter(a => a.subjectId === subject.id && checkAccessPermission(a.divisions));
  const subjectDiscussions = discussions.filter(d => d.subjectId === subject.id);

  // Distribute general Note objects to correct subject spaces depending on category tags
  const notesTabItems = useMemo(() => {
    return subjectNotesRaw.filter(n => !n.contentType || n.contentType === "notes");
  }, [subjectNotesRaw]);

  const questionBankItems = useMemo(() => {
    return subjectNotesRaw.filter(n => n.contentType === "question_bank");
  }, [subjectNotesRaw]);

  const pastPapersItems = useMemo(() => {
    return subjectNotesRaw.filter(n => n.contentType === "past_paper");
  }, [subjectNotesRaw]);

  const videosItems = useMemo(() => {
    return subjectNotesRaw.filter(n => n.contentType === "video");
  }, [subjectNotesRaw]);

  const resourcesItems = useMemo(() => {
    return subjectNotesRaw.filter(n => n.contentType === "resource");
  }, [subjectNotesRaw]);

  // --- LIVE CLASSES DATA SOURCES ---
  const subjectLiveClasses = useMemo(() => {
    return liveClasses.filter(c => c.subjectId === subject.id && (c.status === "upcoming" || c.status === "live"));
  }, [liveClasses, subject.id]);

  const subjectRecordings = useMemo(() => {
    return liveClasses.filter(c => c.subjectId === subject.id && c.status === "ended");
  }, [liveClasses, subject.id]);

  // --- LIST OF CHAPTERS DYNAMIC GENERATION FOR NOTES ---
  const chaptersList = useMemo(() => {
    const chapters = new Set<string>();
    notesTabItems.forEach(n => {
      if (n.chapter) chapters.add(n.chapter);
    });
    return ["all", ...Array.from(chapters).sort()];
  }, [notesTabItems]);

  // --- SORT & FILTER MECHANISM FOR DIRECTORY NOTES ---
  const processedNotes = useMemo(() => {
    let result = [...notesTabItems];

    // Filter by chapter selection
    if (selectedChapter !== "all") {
      result = result.filter(n => n.chapter === selectedChapter);
    }

    // Filter by search search query
    if (noteSearchQuery.trim() !== "") {
      const q = noteSearchQuery.toLowerCase();
      result = result.filter(n => 
        n.title.toLowerCase().includes(q) || 
        n.description.toLowerCase().includes(q) || 
        (n.chapter && n.chapter.toLowerCase().includes(q))
      );
    }

    // Sort by date newest/oldest
    result.sort((a, b) => {
      const dateA = a.date || "";
      const dateB = b.date || "";
      return noteSortOrder === "newest" ? dateB.localeCompare(dateA) : dateA.localeCompare(dateB);
    });

    return result;
  }, [notesTabItems, selectedChapter, noteSearchQuery, noteSortOrder]);

  // Note notes grouped by Chapter
  const notesGroupedByChapter = useMemo(() => {
    const groups: Record<string, Note[]> = {};
    processedNotes.forEach(n => {
      const ch = n.chapter || "Unit General";
      if (!groups[ch]) groups[ch] = [];
      groups[ch].push(n);
    });
    return groups;
  }, [processedNotes]);

  // Simulated download trigger
  const handleDownloadFile = (note: Note) => {
    setDownloadingNoteId(note.id);
    setTimeout(() => {
      setDownloadingNoteId(null);
      const blob = new Blob([note.contentMarkdown || note.description], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = note.fileName;
      link.click();
      URL.revokeObjectURL(url);
    }, 1500);
  };

  const handleSendComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addDiscussionPost(subject.id, commentText);
    setCommentText("");
  };

  // --- LIVE CLASSES HANDLERS ---
  const handleScheduleClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClassTitle.trim()) return;
    createLiveClass({
      title: newClassTitle,
      subjectId: subject.id,
      date: newClassDate,
      time: newClassTime,
      durationMinutes: 60,
      divisions: newClassDivs,
      meetUrl: newClassMeet
    });
    // Reset inputs
    setNewClassTitle("");
    setNewClassMeet("");
    setNewClassDivs(["A"]);
    setIsScheduleClassOpen(false);
  };

  const handleJoinClick = (cls: any) => {
    setVerifyingClassId(cls.id);
    setGoogleEmailInput(currentUser?.email || "");
    setVerificationError(null);
    setIsGoogleVerifyOpen(true);
  };

  const handleVerifyGoogleAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyingClassId) return;
    const res = joinLiveClass(verifyingClassId, googleEmailInput);
    if (res.success) {
      const cls = liveClasses.find(c => c.id === verifyingClassId);
      if (cls) {
        // Find existing student specific record or keep it active
        setActiveLiveClassStream(cls);
      }
      setIsGoogleVerifyOpen(false);
      setVerifyingClassId(null);
      setVerificationError(null);
    } else {
      setVerificationError(res.error || "Google authorization error.");
    }
  };

  const handleLeaveStream = () => {
    if (!activeLiveClassStream) return;
    leaveLiveClass(activeLiveClassStream.id, currentUser.id);
    setActiveLiveClassStream(null);
  };

  const handleUploadRecordingSubmit = (e: React.FormEvent, cId: string) => {
    e.preventDefault();
    if (!recordingUrlInput.trim()) return;
    uploadRecording(cId, recordingUrlInput, recordingNotesInput, recordingAssignmentsInput);
    setTeacherSelectedClassId(null);
    setRecordingUrlInput("");
    setRecordingNotesInput("");
    setRecordingAssignmentsInput("");
    setActiveTab("class_recordings");
  };

  // --- TEACHER NOTES & ASSIGNMENTS CREATORS FROM INFO ("i") COMPONENT ---
  const handleTeacherCreateNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteTitle.trim()) return;

    addNote({
      title: newNoteTitle,
      description: newNoteContent.substring(0, 100) || "Material compile uploaded by instructor.",
      fileType: "notes",
      fileName: newNoteFileName || `${newNoteTitle.toLowerCase().replace(/\s+/g, "-")}.pdf`,
      fileSize: "2.4 MB",
      grade: subject.grade || "Grade 11",
      subjectId: subject.id,
      chapter: newNoteChapter || "General Handouts",
      isCustomContent: true,
      contentMarkdown: newNoteContent || `### Study Handout: ${newNoteTitle}\n\nReview this physical formulation note and study the examples listed. Ensure proper calculations are maintained.`,
      contentType: newNoteType,
      divisions: newNoteDivs,
      difficulty: "Medium"
    });

    // Reset inputs
    setNewNoteTitle("");
    setNewNoteChapter("");
    setNewNoteFileName("");
    setNewNoteContent("");
    setNewNoteDivs(["A"]);
    setIsTeacherHubOpen(false);
    
    // Route to proper tab
    if (newNoteType === "notes") setActiveTab("notes");
    else if (newNoteType === "question_bank") setActiveTab("question_bank");
    else if (newNoteType === "past_paper") setActiveTab("past_papers");
    else if (newNoteType === "resource") setActiveTab("resources");
  };

  const handleTeacherCreateAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAssignTitle.trim()) return;

    createAssignment({
      title: newAssignTitle,
      description: newAssignDesc || `Please execute workbook tasks on current subject. Ensure clear layouts and hand in prior to target time.`,
      dueDate: newAssignDate,
      subjectId: subject.id,
      grade: subject.grade || "Grade 11",
      points: Number(newAssignPoints) || 50,
      divisions: newAssignDivs,
      difficulty: "Standard",
      chapter: newAssignTopic || "Current Course Topic"
    });

    // Reset inputs
    setNewAssignTitle("");
    setNewAssignTopic("");
    setNewAssignDesc("");
    setNewAssignDivs(["A"]);
    setIsTeacherHubOpen(false);
    setActiveTab("assignments");
  };

  // Static external resource cards for side information
  const EXTERNAL_SITES = [
    { title: "MIT Physics & Math Classes", url: "https://ocw.mit.edu", type: "Video Guides" },
    { title: "Khan Academy BC Calculus Practice", url: "https://www.khanacademy.org", type: "Guided Practice" },
    { title: "OpenStax Academic Textbooks", url: "https://openstax.org", type: "E-Book Library" }
  ];

  return (
    <div className="space-y-6" id={`subject-workspace-${subject.id}`}>
      
      {/* HEADER CONTROLS BAR */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div className="flex items-center gap-3">
          <button 
            onClick={onBack}
            className="p-2.5 bg-white dark:bg-slate-905 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-500 hover:text-slate-800 dark:hover:text-slate-250 cursor-pointer transition-colors shrink-0"
            id="btn-back-home"
            title="Return to Dashboard"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-mono font-extrabold bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-305 px-2 py-0.5 rounded uppercase tracking-wider">
                {subject.code}
              </span>
              <span className="text-[10px] font-mono font-semibold text-slate-400 dark:text-slate-500 uppercase">
                {subject.grade}
              </span>
              {currentUser.role === "student" && (
                <span className="text-[10px] font-mono font-extrabold bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-305 px-2 py-0.5 rounded uppercase">
                  Class {currentUser.studentInfo?.division || "A"} Segment
                </span>
              )}
            </div>
            <h1 className="text-2xl font-black text-slate-950 dark:text-white tracking-tight truncate mt-0.5">
              {subject.name} Permanent Library
            </h1>
          </div>
        </div>

        {/* RAPID SUBJECT DIRECTORY SWITCHER */}
        <div className="flex items-center gap-2.5 font-sans self-start md:self-center">
          <span className="text-xs text-slate-450 font-semibold tracking-tight whitespace-nowrap">Explore:</span>
          <select
            value={currentSubjectId}
            onChange={(e) => {
              setCurrentSubjectId(e.target.value);
              // reset inline reading state when changing subject
              setReadingNote(null);
              setIsReadingMode(false);
            }}
            className="px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-850 dark:text-slate-205 cursor-pointer max-w-sm focus:ring-1 focus:ring-indigo-500 focus:outline-hidden"
            id="subject-navigation-select"
          >
            {subjects.map(s => (
              <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
            ))}
          </select>

          {currentUser.role === "teacher" && (
            <button
              onClick={() => {
                setIsTeacherHubOpen(true);
                setHubTab("info");
              }}
              type="button"
              className="p-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-450 dark:hover:bg-rose-950/60 rounded-xl border border-rose-200 dark:border-rose-900/40 transition-all flex items-center justify-center gap-1.5 font-extrabold text-xs shrink-0 cursor-pointer"
              title="Teacher Info & Actions Hub"
              id="teacher-command-hub-btn"
            >
              <Info className="h-4.5 w-4.5 text-rose-600 dark:text-rose-400" />
              <span>ⓘ Teacher Hub</span>
            </button>
          )}
        </div>
      </div>

      {/* DETAILED ACTIVE VIEW PORTAL */}
      {isReadingMode && readingNote ? (
        
        /* ------------------------------------------------------------- */
        /* --- INTEGRATED SIMULATED DOCUMENT / LECTURE EXAM READER ----- */
        /* ------------------------------------------------------------- */
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 space-y-6" id="notes-content-reader-canvas">
          
          {/* Header utilities inside reader */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-5">
            <button 
              onClick={() => {
                setReadingNote(null);
                setIsReadingMode(false);
              }}
              className="text-xs font-bold text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <ArrowLeft className="h-4 w-4" /> Go back to Subject Workspace
            </button>

            <div className="flex items-center gap-2 flex-wrap">
              {/* Size Zoom control */}
              <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-2 py-1 rounded-xl text-xs font-mono">
                <button 
                  onClick={() => setReaderZoom(prev => Math.max(70, prev - 10))}
                  className="px-1.5 py-0.5 hover:bg-slate-200 dark:hover:bg-slate-805 rounded"
                  title="Zoom Out"
                >
                  -
                </button>
                <span className="font-bold text-slate-500 select-none text-[11px]">{readerZoom}%</span>
                <button 
                  onClick={() => setReaderZoom(prev => Math.min(150, prev + 10))}
                  className="px-1.5 py-0.5 hover:bg-slate-200 dark:hover:bg-slate-805 rounded"
                  title="Zoom In"
                >
                  +
                </button>
              </div>

              {/* High contrast eye safety darkness toggle inside document */}
              <button
                onClick={() => setReaderDark(!readerDark)}
                className={`px-3 py-1 text-xs border rounded-xl font-bold cursor-pointer transition-all ${
                  readerDark 
                    ? "bg-slate-950 text-amber-400 border-yellow-500/35" 
                    : "bg-slate-50 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800"
                }`}
                title="Eye-Safety reading mode"
              >
                {readerDark ? "💡 Light Canvas" : "🕶️ Dark Canvas"}
              </button>

              <button
                onClick={() => toggleBookmark(readingNote.id)}
                className={`p-2 border rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer ${
                  bookmarks.includes(readingNote.id)
                    ? "text-amber-500 border-amber-500/25 bg-amber-50 dark:bg-amber-950/20"
                    : "text-slate-400 border-slate-200 dark:border-slate-800"
                }`}
                title={bookmarks.includes(readingNote.id) ? "Saved to Bookmarks" : "Save to Bookmarks"}
              >
                <Bookmark className={`h-4.5 w-4.5 ${bookmarks.includes(readingNote.id) ? "fill-amber-500" : ""}`} />
              </button>

              <button
                onClick={() => handleDownloadFile(readingNote)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer transition-colors shadow-sm"
              >
                {downloadingNoteId === readingNote.id ? (
                  <>⭐ Loading sync...</>
                ) : (
                  <>
                    <Download className="h-4 w-4" /> Download PDF ({readingNote.fileSize})
                  </>
                )}
              </button>
            </div>
          </div>

          {/* DOCUMENT GENERAL INFO BLOCK */}
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2 text-[10px] font-mono font-extrabold uppercase tracking-widest text-slate-400">
              <span className="bg-indigo-50 text-indigo-705 dark:bg-indigo-950/50 dark:text-indigo-305 px-2 py-0.5 rounded">
                CATEGORY: {readingNote.contentType ? readingNote.contentType.replace("_", " ").toUpperCase() : "GENERAL NOTE"}
              </span>
              <span className="bg-slate-100 dark:bg-slate-810 px-2 py-0.5 rounded">
                FORMAT: {readingNote.fileType.toUpperCase()}
              </span>
              <span className="bg-purple-100 text-purple-750 dark:bg-purple-950 dark:text-purple-305 px-2 py-0.5 rounded">
                CHAPTER: {readingNote.chapter}
              </span>
              {readingNote.difficulty && (
                <span className="bg-rose-105 text-rose-700 dark:bg-rose-950 dark:text-rose-300 px-2 py-0.5 rounded">
                  Difficulty: {readingNote.difficulty}
                </span>
              )}
            </div>

            <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
              {readingNote.title}
            </h2>

            <p className="text-xs text-slate-450 font-mono">
              Academic document compiled by <strong className="text-indigo-650 dark:text-indigo-400">{readingNote.createdByName}</strong> on {readingNote.date}. Authorized permanent source.
            </p>
          </div>

          {/* RENDERED CANVAS SCROLL SLATE OF PDF PREVIEW */}
          <div 
            className={`transition-all duration-300 border rounded-2xl p-6 md:p-8 overflow-x-auto select-none ${
              readerDark 
                ? "bg-slate-950 text-slate-300 border-slate-900 shadow-slate-950/30" 
                : "bg-slate-50 text-slate-800 border-slate-200/50 dark:bg-slate-950 dark:text-slate-300 dark:border-slate-800"
            }`}
            style={{ fontSize: `${(readerZoom / 100) * 14}px` }}
          >
            {/* DOCUMENT FLOATING CORNER SIMULATED CHANNELS */}
            <div className="pb-4 mb-6 border-b border-dashed border-slate-300 dark:border-slate-800 flex items-center justify-between text-xs font-mono text-slate-404">
              <span className="flex items-center gap-1.5"><FileSpreadsheet className="h-4 w-4 text-indigo-500 animate-pulse" /> {readingNote.fileName}</span>
              <span>EduHub Secure PDF Document Viewer v2.1</span>
            </div>

            {readingNote.contentMarkdown ? (
              <div className="whitespace-pre-line text-sm leading-relaxed font-sans max-w-4xl" id="document-body-renderer">
                {readingNote.contentMarkdown}
              </div>
            ) : (
              <div className="space-y-4 max-w-xl py-6 mx-auto text-center" id="empty-document-content-warning">
                <AlertOctagon className="h-12 w-12 text-indigo-505 mx-auto animate-pulse" />
                <h4 className="text-base font-black text-slate-900 dark:text-white">Active PDF Container Registered</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  The complete source file <strong>'{readingNote.fileName || "Note.pdf"}'</strong> has been fully registered inside the course database. In order to inspect worksheets, vector layouts, or offline calculations, click the Download button above.
                </p>
                <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-805 rounded-xl flex items-center justify-between text-left">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FileText className="h-8 w-8 text-indigo-500 shrink-0" />
                    <div className="truncate">
                      <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{readingNote.fileName}</p>
                      <p className="text-[10px] text-slate-400 font-mono">Format type: PDF File • Size: {readingNote.fileSize}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleDownloadFile(readingNote)}
                    className="p-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-950 dark:hover:bg-slate-800 rounded-lg text-slate-705 dark:text-slate-300 transition-colors cursor-pointer"
                  >
                    <Download className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            <div className="mt-12 pt-5 border-t border-dashed border-slate-300 dark:border-slate-820 flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span>Verified Class Division: {readingNote.divisions && readingNote.divisions.length > 0 ? `Only Class ${readingNote.divisions.join(", ")}` : "Entire Grade"}</span>
              <span>End of Study Document Manuscript</span>
            </div>
          </div>
          
        </div>
      ) : (
        
        /* ------------------------------------------------------------- */
        /* --- MAIN DYNAMIC workspace CATEGORIZED CHANNELS PANELS ----- */
        /* ------------------------------------------------------------- */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="subject-main-folder-dashboard">
          
          {/* LEFT 25% SIDE NAVIGATION RAIL: SUBJECT DIRECTORY OF 7 SECTIONS */}
          {!hideInternalSidebar && (
            <div className="lg:col-span-3 space-y-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-4 space-y-2">
              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-2xl">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Current Course</span>
                <p className="text-xs font-bold text-slate-850 dark:text-white truncate mt-0.5">{subject.name}</p>
              </div>

              <div className="space-y-1 pt-2 font-semibold text-xs" id="rail-tabs-list">
                <button
                  onClick={() => setActiveTab("notes")}
                  className={`w-full py-3 px-3.5 rounded-xl text-left flex items-center justify-between transition-all cursor-pointer ${
                    activeTab === "notes"
                      ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950 font-extrabold shadow-sm"
                      : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <span className="flex items-center gap-2"><BookOpen className="h-4 w-4" /> Shared Lecture Notes</span>
                  {notesTabItems.length > 0 && (
                    <span className="text-[10px] font-mono bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-305 px-1.5 py-0.5 rounded font-bold">{notesTabItems.length}</span>
                  )}
                </button>

                <button
                  onClick={() => setActiveTab("assignments")}
                  className={`w-full py-3 px-3.5 rounded-xl text-left flex items-center justify-between transition-all cursor-pointer ${
                    activeTab === "assignments"
                      ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950 font-extrabold shadow-sm"
                      : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <span className="flex items-center gap-2"><FileText className="h-4 w-4" /> Homework / Tasks</span>
                  {subjectAssignments.length > 0 && (
                    <span className="text-[10px] font-mono bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-305 px-1.5 py-0.5 rounded font-bold">{subjectAssignments.length}</span>
                  )}
                </button>

                <button
                  onClick={() => setActiveTab("announcements")}
                  className={`w-full py-3 px-3.5 rounded-xl text-left flex items-center justify-between transition-all cursor-pointer ${
                    activeTab === "announcements"
                      ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950 font-extrabold shadow-sm"
                      : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <span className="flex items-center gap-2"><Megaphone className="h-4 w-4" /> Flyers & Notices</span>
                  {subjectAnnouncements.length > 0 && (
                    <span className="text-[10px] font-mono bg-rose-100 dark:bg-rose-950/55 text-rose-700 dark:text-rose-303 px-1.5 py-0.5 rounded font-bold">{subjectAnnouncements.length}</span>
                  )}
                </button>

                <button
                  onClick={() => setActiveTab("question_bank")}
                  className={`w-full py-3 px-3.5 rounded-xl text-left flex items-center justify-between transition-all cursor-pointer ${
                    activeTab === "question_bank"
                      ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950 font-extrabold shadow-sm"
                      : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <span className="flex items-center gap-2"><SlidersHorizontal className="h-4 w-4" /> Question Bank</span>
                  {questionBankItems.length > 0 && (
                    <span className="text-[10px] font-mono bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-305 px-1.5 py-0.5 rounded font-bold">{questionBankItems.length}</span>
                  )}
                </button>

                <button
                  onClick={() => setActiveTab("past_papers")}
                  className={`w-full py-3 px-3.5 rounded-xl text-left flex items-center justify-between transition-all cursor-pointer ${
                    activeTab === "past_papers"
                      ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950 font-extrabold shadow-sm"
                      : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <span className="flex items-center gap-2"><FolderOpen className="h-4 w-4" /> Past Practice Papers</span>
                  {pastPapersItems.length > 0 && (
                    <span className="text-[10px] font-mono bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-305 px-1.5 py-0.5 rounded font-bold">{pastPapersItems.length}</span>
                  )}
                </button>

                <button
                  onClick={() => setActiveTab("videos")}
                  className={`w-full py-3 px-3.5 rounded-xl text-left flex items-center justify-between transition-all cursor-pointer ${
                    activeTab === "videos"
                      ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950 font-extrabold shadow-sm"
                      : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <span className="flex items-center gap-2"><Video className="h-4 w-4" /> Tutorials & Videos</span>
                  {videosItems.length > 0 && (
                    <span className="text-[10px] font-mono bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-305 px-1.5 py-0.5 rounded font-bold">{videosItems.length}</span>
                  )}
                </button>

                <button
                  onClick={() => setActiveTab("resources")}
                  className={`w-full py-3 px-3.5 rounded-xl text-left flex items-center justify-between transition-all cursor-pointer ${
                    activeTab === "resources"
                      ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950 font-extrabold shadow-sm"
                      : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <span className="flex items-center gap-2"><FileCode className="h-4 w-4" /> Course Resources</span>
                  {resourcesItems.length > 0 && (
                    <span className="text-[10px] font-mono bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-305 px-1.5 py-0.5 rounded font-bold">{resourcesItems.length}</span>
                  )}
                </button>

                <button
                  onClick={() => setActiveTab("discussion")}
                  className={`w-full py-3 px-3.5 rounded-xl text-left flex items-center justify-between transition-all cursor-pointer ${
                    activeTab === "discussion"
                      ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950 font-extrabold shadow-sm"
                      : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <span className="flex items-center gap-2"><MessageSquare className="h-4 w-4" /> Course Forum Discussions</span>
                  {subjectDiscussions.length > 0 && (
                    <span className="text-[10px] font-mono bg-teal-100 dark:bg-teal-950/60 text-teal-800 dark:text-teal-305 px-1.5 py-0.5 rounded font-bold">{subjectDiscussions.length}</span>
                  )}
                </button>

                <button
                  onClick={() => setActiveTab("live_classes")}
                  className={`w-full py-3 px-3.5 rounded-xl text-left flex items-center justify-between transition-all cursor-pointer ${
                    activeTab === "live_classes"
                      ? "bg-rose-600 text-white font-extrabold shadow-sm"
                      : "text-slate-505 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 hover:bg-rose-50/45 dark:hover:bg-rose-950/10"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Radio className="h-4 w-4 animate-pulse text-rose-500" /> Live Classes
                  </span>
                  {subjectLiveClasses.length > 0 && (
                    <span className="text-[10px] font-mono bg-rose-100 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 px-1.5 py-0.5 rounded font-black animate-pulse">
                      {subjectLiveClasses.length}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => setActiveTab("class_recordings")}
                  className={`w-full py-3 px-3.5 rounded-xl text-left flex items-center justify-between transition-all cursor-pointer ${
                    activeTab === "class_recordings"
                      ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950 font-extrabold shadow-sm"
                      : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <span className="flex items-center gap-2"><Tv className="h-4 w-4" /> Class Recordings</span>
                  {subjectRecordings.length > 0 && (
                    <span className="text-[10px] font-mono bg-indigo-100 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 px-1.5 py-0.5 rounded font-bold">
                      {subjectRecordings.length}
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* SYLLABUS DISCLOSURE BOX */}
            <div className="bg-gradient-to-br from-indigo-50/70 to-blue-50/50 dark:from-slate-900/60 dark:to-slate-950 border border-slate-200/60 dark:border-slate-850 p-4 rounded-3xl space-y-2">
              <span className="text-[9px] uppercase font-mono font-extrabold text-indigo-600 dark:text-indigo-400 tracking-wider flex items-center gap-1">
                <Sparkles className="h-3 w-3 animate-pulse" /> SYLLABUS FOCUS
              </span>
              <p className="text-[11px] text-slate-650 dark:text-slate-400 leading-relaxed font-sans">
                {subject.description || "Course details outline core curriculum milestones, syllabus topics, chapters, formulas, and homework."}
              </p>
            </div>
          </div>
          )}

          {/* MAIN COLUMN: SELECTED TAB ACTIVE SPACE PANEL (COL SPAN 9) */}
          <div className={`${hideInternalSidebar ? "lg:col-span-12" : "lg:col-span-9"} space-y-6`}>
            
            {/* ========================================================= */}
            {/* SUB-TAB 1: LECTURE STUDY NOTES SYSTEM (WITH ALL MODULE FILTERS) */}
            {/* ========================================================= */}
            {activeTab === "notes" && (
              <div className="space-y-6" id="notes-tab-workspace">
                
                {/* ELASTIC SEARCH & FILTER BENTO CONTROLS */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 space-y-4">
                  
                  {/* Notes search line */}
                  <div className="relative">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search lecture notes by title, unit chapter, content keywords..."
                      value={noteSearchQuery}
                      onChange={(e) => setNoteSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs text-slate-900 dark:text-white focus:outline-hidden font-sans placeholder:text-slate-400 focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>

                  {/* Dropdown controls for Chapters & Sorting order */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1.5 mb-1.5"><Filter className="h-3.5 w-3.5" /> Filter by Unit / Chapter</label>
                      <select
                        value={selectedChapter}
                        onChange={(e) => setSelectedChapter(e.target.value)}
                        className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-200 cursor-pointer"
                      >
                        <option value="all">📚 All Unit Chapters</option>
                        {chaptersList.filter(c => c !== "all").map(ch => (
                          <option key={ch} value={ch}>{ch}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1.5 mb-1.5"><ArrowUpDown className="h-3.5 w-3.5" /> Sort by Date Uploaded</label>
                      <select
                        value={noteSortOrder}
                        onChange={(e) => setNoteSortOrder(e.target.value as "newest" | "oldest")}
                        className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-200 cursor-pointer"
                      >
                        <option value="newest">📅 Newest Materials First</option>
                        <option value="oldest">📅 Oldest Materials First</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* NOTE MATERIALS TILES ACCORDION OR CHAPTER SECTIONS */}
                {Object.keys(notesGroupedByChapter).length === 0 ? (
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-12 text-center rounded-3xl space-y-3">
                    <FolderOpen className="h-10 w-10 text-slate-400 mx-auto animate-pulse" />
                    <h3 className="text-sm font-bold text-slate-800 dark:text-white">Scientific library folder is empty</h3>
                    <p className="text-xs text-slate-450 leading-relaxed max-w-sm mx-auto">
                      No lecture materials match active filters or search terms inside this course. Try expanding filters.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {Object.keys(notesGroupedByChapter).sort().map(chapterName => {
                      const chapterNotesArr = notesGroupedByChapter[chapterName];
                      return (
                        <div key={chapterName} className="space-y-3">
                          {/* Folder/Chapter Headline divider */}
                          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-850 pb-2.5">
                            <span className="p-1.5 bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-400 rounded-lg shrink-0">
                              <BookOpen className="h-4 w-4" />
                            </span>
                            <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider">
                              {chapterName}
                            </h3>
                            <span className="text-[9px] font-mono tracking-tight text-slate-400 border border-slate-200 dark:border-slate-800 px-2 py-0.5 rounded-sm shrink-0">
                              {chapterNotesArr.length} documents
                            </span>
                          </div>

                          {/* Cards listed under current chapter */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {chapterNotesArr.map(n => {
                              const isSaved = bookmarks.includes(n.id);
                              return (
                                <div 
                                  key={n.id}
                                  className="bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-805 p-5 rounded-3xl hover:shadow-lg transition-all flex flex-col justify-between text-left space-y-4"
                                >
                                  <div className="space-y-2">
                                    <div className="flex items-start justify-between">
                                      <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-750 dark:bg-indigo-950 dark:text-indigo-305 text-[8.5px] font-mono font-bold uppercase tracking-wider">
                                        {n.fileType.toUpperCase()}
                                      </span>
                                      
                                      {isSaved && (
                                        <span className="text-amber-500" title="Bookmarked">
                                          <BookMarked className="h-4 w-4 fill-amber-500" />
                                        </span>
                                      )}
                                    </div>

                                    <h4 className="text-sm font-black text-slate-900 dark:text-white leading-snug truncate" title={n.title}>
                                      {n.title}
                                    </h4>

                                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                                      {n.description}
                                    </p>

                                    <div className="flex items-center gap-2.5 text-[10px] text-slate-400 font-mono pt-1">
                                      <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {n.date}</span>
                                      <span>•</span>
                                      <span>{n.fileSize}</span>
                                    </div>
                                  </div>

                                  {/* Action row */}
                                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-805 mt-2">
                                    <button
                                      onClick={() => toggleBookmark(n.id)}
                                      className={`text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                                        isSaved ? "text-amber-550" : "text-slate-450 hover:text-indigo-600"
                                      }`}
                                    >
                                      <Bookmark className={`h-3.5 w-3.5 ${isSaved ? "fill-amber-500" : ""}`} />
                                      {isSaved ? "Saved" : "Save file"}
                                    </button>

                                    <div className="flex gap-2">
                                      <button
                                        onClick={() => handleDownloadFile(n)}
                                        className="p-2 bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-305 border border-slate-200 dark:border-slate-800 rounded-xl cursor-pointer"
                                        title="Download to Local Desk"
                                      >
                                        {downloadingNoteId === n.id ? (
                                          <span className="animate-spin text-xs inline-block">⏳</span>
                                        ) : (
                                          <Download className="h-3.5 w-3.5" />
                                        )}
                                      </button>

                                      <button
                                        onClick={() => {
                                          setReadingNote(n);
                                          setIsReadingMode(true);
                                        }}
                                        className="px-4 py-1.5 bg-slate-900 hover:bg-slate-805 dark:bg-slate-800 dark:hover:bg-slate-750 text-white rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                                      >
                                        <Eye className="h-3.5 w-3.5" /> View HTML
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ========================================================= */}
            {/* SUB-TAB 2: ASSIGNMENTS / SUBMITTED EXERCISE WORKFLOW ----- */}
            {/* ========================================================= */}
            {activeTab === "assignments" && (
              <div className="space-y-4" id="assignments-tab-workspace">
                {subjectAssignments.length === 0 ? (
                  <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 text-slate-400 text-xs space-y-2">
                    <CheckCircle className="h-10 w-10 text-indigo-500 mx-auto" />
                    <p className="font-bold text-slate-750 dark:text-white">All homework complete!</p>
                    <p className="text-[11px] text-slate-400">No official evaluations has been released under this subject.</p>
                  </div>
                ) : (
                  subjectAssignments.map((assign) => (
                    <div 
                      key={assign.id}
                      className="bg-white dark:bg-slate-900 border border-slate-200/80 p-5 rounded-3xl space-y-4 text-left hover:shadow-lg transition-all"
                    >
                      <div className="flex items-start justify-between flex-wrap gap-2">
                        <div>
                          <h4 className="text-base font-black text-slate-900 dark:text-white leading-snug">
                            {assign.title}
                          </h4>
                          <span className="text-[10px] font-mono font-extrabold uppercase bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-440 px-2 py-0.5 rounded inline-block mt-1">
                            ⏰ Submissions Closes: {assign.dueDate}
                          </span>
                        </div>
                        <span className="text-xs font-semibold px-3 py-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-500 shrink-0">
                          🎯 Scale: {assign.points} Marks
                        </span>
                      </div>

                      <p className="text-xs text-slate-650 dark:text-slate-350 leading-relaxed bg-slate-50 dark:bg-slate-955 p-3.5 rounded-2xl border border-slate-100 dark:border-slate-850">
                        {assign.description}
                      </p>

                      <div className="flex items-center justify-between text-[11px] font-mono pt-3 border-t border-slate-100 dark:border-slate-805">
                        <span className="text-slate-400 font-bold uppercase tracking-wide">Status Outline:</span>
                        {assign.gradeScore ? (
                          <span className="text-emerald-600 dark:text-emerald-450 font-black flex items-center gap-1">
                            <CheckCircle className="h-4 w-4" /> EVALUATED: {assign.gradeScore} ({assign.feedback || "Good job"})
                          </span>
                        ) : assign.submitted ? (
                          <span className="text-indigo-600 dark:text-indigo-400 font-extrabold flex items-center gap-1">
                            ✓ Solution Handed In (Awaiting Grading Verification)
                          </span>
                        ) : (
                          <span className="text-rose-500 font-bold flex items-center gap-1 animate-pulse">
                            ⏰ Answer Required
                          </span>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* ========================================================= */}
            {/* SUB-TAB 3: BULLETINS, ANNOUNCEMENTS & OFFICIAL FLYERS  --- */}
            {/* ========================================================= */}
            {activeTab === "announcements" && (
              <div className="space-y-4" id="announcements-tab-workspace">
                {subjectAnnouncements.length === 0 ? (
                  <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-205 text-slate-400 text-xs">
                    No active bulletins published under {subject.name}.
                  </div>
                ) : (
                  subjectAnnouncements.map((ann) => (
                    <div 
                      key={ann.id}
                      className="bg-white dark:bg-slate-900 border border-slate-200/80 p-5 rounded-3xl space-y-3 text-left relative overflow-hidden"
                    >
                      <div className="flex items-center justify-between gap-3 border-b border-slate-50 dark:border-slate-850 pb-3">
                        <div>
                          <h4 className="font-extrabold text-slate-900 dark:text-white text-base leading-tight">
                            {ann.title}
                          </h4>
                          <p className="text-[10px] text-slate-400 mt-1 font-mono">
                            Delivered by <strong>{ann.createdByName}</strong> on {new Date(ann.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        {ann.isPinned && (
                          <span className="p-1.5 bg-amber-50 text-amber-600 rounded-xl text-xs font-extrabold shrink-0 uppercase tracking-widest font-mono select-none">📌 Pinned Memo</span>
                        )}
                      </div>

                      <p className="text-xs text-slate-650 dark:text-slate-350 leading-relaxed whitespace-pre-line font-sans pt-1">
                        {ann.content}
                      </p>

                      {ann.attachmentName && (
                        <div className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 rounded-2xl flex items-center justify-between text-xs font-mono">
                          <span className="grow font-bold text-slate-700 dark:text-slate-310 truncate">📎 {ann.attachmentName}</span>
                          <button className="px-3.5 py-1.5 bg-indigo-50 hover:bg-indigo-120 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-305 font-bold rounded-xl text-[10px] cursor-pointer">
                            Inspect File
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {/* ========================================================= */}
            {/* SUB-TAB 4: QUESTION BANK RESOURCE SHEETS ---------------- */}
            {/* ========================================================= */}
            {activeTab === "question_bank" && (
              <div className="space-y-4" id="questionbank-tab-workspace">
                {questionBankItems.length === 0 ? (
                  <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-250 text-slate-400 text-xs space-y-2">
                    <SlidersHorizontal className="h-10 w-10 text-slate-405 mx-auto animate-pulse" />
                    <h3 className="text-sm font-bold text-slate-800 dark:text-white">Unified Question Bank holds zero active files</h3>
                    <p className="text-xs text-slate-450 leading-relaxed max-w-sm mx-auto">
                      Instructor verified evaluation datasets containing MCQs or free-response calculus grids are yet to be uploaded.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {questionBankItems.map((n) => (
                      <div 
                        key={n.id}
                        className="bg-white dark:bg-slate-900 border border-slate-205 p-5 rounded-3xl flex flex-col justify-between text-left space-y-4"
                      >
                        <div className="space-y-2">
                          <span className="bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-305 px-2 py-0.5 rounded text-[9px] font-mono tracking-wider font-extrabold uppercase">
                            Quiz Dataset
                          </span>
                          <h4 className="text-sm font-black text-slate-900 dark:text-white leading-snug">{n.title}</h4>
                          <p className="text-xs text-slate-500 dark:text-slate-450 line-clamp-2">{n.description}</p>
                          <div className="text-[10px] text-slate-400 font-mono">Chapter Focus: {n.chapter}</div>
                        </div>

                        <div className="flex items-center justify-between pt-3 border-t border-slate-50 dark:border-slate-805">
                          <span className="text-[10px] font-mono text-indigo-650 dark:text-indigo-405 font-bold uppercase">{n.fileSize} / {n.fileType}</span>
                          <div className="flex gap-2">
                            <button 
                              onClick={() => handleDownloadFile(n)}
                              className="p-2 bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-805 rounded-xl cursor-pointer"
                            >
                              <Download className="h-3.5 w-3.5" />
                            </button>
                            <button 
                              onClick={() => {
                                setReadingNote(n);
                                setIsReadingMode(true);
                              }}
                              className="px-4 py-1.5 bg-slate-900 hover:bg-slate-805 dark:bg-slate-800 dark:hover:bg-slate-750 text-white rounded-xl text-xs font-bold cursor-pointer"
                            >
                              Explore Exam Card
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ========================================================= */}
            {/* SUB-TAB 5: PAST PAPERS REPOSITORY ----------------------- */}
            {/* ========================================================= */}
            {activeTab === "past_papers" && (
              <div className="space-y-4" id="pastpapers-tab-workspace">
                {pastPapersItems.length === 0 ? (
                  <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 text-slate-400 text-xs space-y-2">
                    <FolderOpen className="h-10 w-10 text-slate-400 mx-auto" />
                    <h3 className="text-sm font-bold text-slate-800 dark:text-white">Past archives are empty</h3>
                    <p className="text-xs text-slate-450 leading-relaxed max-w-sm mx-auto">
                      Official scoring manuals and examination review datasets are not currently registered.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {pastPapersItems.map((n) => (
                      <div 
                        key={n.id}
                        className="bg-white dark:bg-slate-905 border border-slate-200/70 dark:border-slate-805 p-5 rounded-3xl flex flex-col justify-between text-left space-y-4"
                      >
                        <div className="space-y-2">
                          <span className="bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-305 px-2 py-0.5 rounded text-[9px] font-mono tracking-wider font-extrabold uppercase">
                            Archived Past Exam
                          </span>
                          <h4 className="text-sm font-black text-slate-900 dark:text-white leading-snug">{n.title}</h4>
                          <p className="text-xs text-slate-500 dark:text-slate-450 line-clamp-2">{n.description}</p>
                          <div className="text-[10px] text-slate-400 font-mono">Year Compiled: {n.date && n.date.includes("-") ? n.date.split("-")[0] : (n.date || "2026")}</div>
                        </div>

                        <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-850">
                          <span className="text-[10px] font-mono text-slate-450">{n.fileSize} / PDF</span>
                          <div className="flex gap-2">
                            <button 
                              onClick={() => handleDownloadFile(n)}
                              className="p-2 bg-slate-50 hover:bg-slate-105 dark:bg-slate-950 rounded-xl cursor-pointer font-bold"
                            >
                              <Download className="h-3.5 w-3.5" />
                            </button>
                            <button 
                              onClick={() => {
                                setReadingNote(n);
                                setIsReadingMode(true);
                              }}
                              className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white rounded-xl text-xs font-bold cursor-pointer"
                            >
                              Read Past Exam
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ========================================================= */}
            {/* SUB-TAB 6: VIDEOS AND MULTIMEDIA RECORDINGS ------------- */}
            {/* ========================================================= */}
            {activeTab === "videos" && (
              <div className="space-y-4" id="videos-tab-workspace">
                {videosItems.length === 0 ? (
                  <div className="p-12 text-center bg-white dark:bg-slate-905 rounded-3xl border border-slate-105 text-slate-400 text-xs space-y-2">
                    <Video className="h-10 w-10 text-slate-400 mx-auto" />
                    <h3 className="text-sm font-bold text-slate-800 dark:text-white">No scientific footage found</h3>
                    <p className="text-xs text-slate-450 leading-relaxed max-w-sm mx-auto">
                      Recorded class sessions or whiteboard diagrams visual streams have not been logged under this subjects folder.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {videosItems.map((n) => (
                      <div 
                        key={n.id}
                        className="bg-white dark:bg-slate-900 border border-slate-200/85 p-5 rounded-3xl flex flex-col justify-between text-left space-y-4"
                      >
                        <div className="space-y-2">
                          <span className="bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-305 px-2 py-0.5 rounded text-[9px] font-mono tracking-wider font-extrabold uppercase">
                            Class Recording Clip
                          </span>
                          <h4 className="text-sm font-black text-slate-900 dark:text-white leading-snug">{n.title}</h4>
                          <p className="text-xs text-slate-500 dark:text-slate-450 line-clamp-2">{n.description}</p>
                          <div className="text-[10px] text-slate-400 font-mono">Chapter: {n.chapter}</div>
                        </div>

                        <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800/80">
                          <span className="text-[10px] font-mono text-indigo-505 dark:text-indigo-405 font-bold">🎬 MP4 Video File</span>
                          <button 
                            onClick={() => {
                              setReadingNote(n);
                              setIsReadingMode(true);
                            }}
                            className="px-4 py-1.5 bg-slate-900 hover:bg-slate-805 dark:bg-slate-800 text-white rounded-xl text-xs font-bold cursor-pointer"
                          >
                            Play Video Guide
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ========================================================= */}
            {/* SUB-TAB 7: MISC TEXTBOOK AND SYLLABUS COURSE RESOURCES --- */}
            {/* ========================================================= */}
            {activeTab === "resources" && (
              <div className="space-y-4" id="resources-tab-workspace">
                
                {/* Dynamically uploaded resources */}
                {resourcesItems.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-450 text-left pl-1">Uploaded Class Resources</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {resourcesItems.map((n) => (
                        <div 
                          key={n.id}
                          className="bg-white dark:bg-slate-905 border border-slate-200 p-5 rounded-3xl flex flex-col justify-between text-left space-y-4"
                        >
                          <div className="space-y-2">
                            <span className="bg-purple-50 text-purple-700 dark:bg-purple-950 dark:text-purple-305 px-2 py-0.5 rounded text-[9px] font-mono font-extrabold uppercase">
                              Course Resource
                            </span>
                            <h4 className="text-sm font-black text-slate-900 dark:text-white leading-snug">{n.title}</h4>
                            <p className="text-xs text-slate-500 dark:text-slate-450 line-clamp-2">{n.description}</p>
                            <div className="text-[10px] text-slate-400 font-mono">Syllabus node: {n.chapter}</div>
                          </div>

                          <div className="flex items-center justify-between pt-3 border-t border-slate-50 dark:border-slate-805">
                            <span className="text-[10px] font-mono font-semibold text-slate-400">{n.fileSize} / Link</span>
                            <div className="flex gap-2">
                              <button 
                                onClick={() => handleDownloadFile(n)}
                                className="p-2 bg-slate-50 hover:bg-slate-105 dark:bg-slate-950 rounded-xl cursor-pointer"
                              >
                                <Download className="h-3.5 w-3.5" />
                              </button>
                              <button 
                                onClick={() => {
                                  setReadingNote(n);
                                  setIsReadingMode(true);
                                }}
                                className="px-4 py-1.5 bg-slate-900 hover:bg-slate-805 dark:bg-slate-805 text-white rounded-xl text-xs font-bold cursor-pointer"
                              >
                                Open Handbook
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Static recommendations */}
                <div className="space-y-3 pt-2">
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-450 text-left pl-1">Recommended External Channels</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {EXTERNAL_SITES.map((site, index) => (
                      <a 
                        href={site.url}
                        target="_blank"
                        rel="no-referrer"
                        key={index}
                        className="block p-4 bg-white dark:bg-slate-900 hover:bg-indigo-50/10 dark:hover:bg-indigo-950/20 border border-slate-200/80 dark:border-slate-800 rounded-3xl transition-all text-left space-y-2 group"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[9px] font-extrabold uppercase tracking-widest text-indigo-600 dark:text-indigo-405">
                            {site.type}
                          </span>
                          <ExternalLink className="h-3.5 w-3.5 text-slate-400 group-hover:text-indigo-600 transition-colors" />
                        </div>
                        <h4 className="font-extrabold text-xs text-slate-850 dark:text-slate-210 group-hover:underline">
                          {site.title}
                        </h4>
                        <p className="text-[10px] text-slate-405">Click to access free educational resource.</p>
                      </a>
                    ))}
                  </div>
                </div>

              </div>
            )}

            {/* ========================================================= */}
            {/* SUB-TAB 8: INTEGRATED DISCUSSION COURSE FORUM ------------ */}
            {/* ========================================================= */}
            {activeTab === "discussion" && (
              <div className="space-y-5" id="discussion-tab-workspace">
                
                {/* Comment box editor */}
                <form onSubmit={handleSendComment} className="flex gap-2" id="comment-add-form">
                  <input
                    type="text"
                    required
                    placeholder={`Compose peer advice, study cycle plans, or ask about ${subject.name} chapters...`}
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    className="flex-grow pl-4 pr-3 py-3.5 bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-805 rounded-2xl text-xs focus:outline-hidden text-slate-900 dark:text-white placeholder:text-slate-450 focus:ring-1 focus:ring-indigo-550"
                  />
                  <button
                    type="submit"
                    className="p-3.5 bg-indigo-600 hover:bg-indigo-755 text-white rounded-2xl shrink-0 transition-colors cursor-pointer"
                  >
                    <Send className="h-4.5 w-4.5" />
                  </button>
                </form>

                {/* Discussions feed listed */}
                <div className="space-y-3.5 max-h-[500px] overflow-y-auto pr-1">
                  {subjectDiscussions.length === 0 ? (
                    <div className="p-12 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl text-slate-400 text-xs">
                      No posts logged on the course forums. Introduce yourself!
                    </div>
                  ) : (
                    [...subjectDiscussions].reverse().map((disc) => {
                      const hasLiked = currentUser && disc.likes.includes(currentUser.id);
                      return (
                        <div 
                          key={disc.id}
                          className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-805 p-5 rounded-3xl space-y-3.5 text-xs text-left"
                        >
                          <div className="flex items-center gap-3">
                            <img
                              src={disc.authorAvatar}
                              alt={disc.authorName}
                              className="h-8 w-8 rounded-full border border-slate-200/80 shrink-0 object-cover"
                              referrerPolicy="no-referrer"
                            />
                            <div>
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-extrabold text-slate-900 dark:text-white leading-none">{disc.authorName}</span>
                                <span className="text-[8px] font-mono uppercase bg-slate-105 dark:bg-slate-815 text-slate-500 dark:text-slate-400 px-1.5 py-0.5 rounded font-extrabold leading-none">
                                  {disc.authorRole}
                                </span>
                              </div>
                              <span className="text-[9px] text-slate-405 font-mono mt-0.5 block">
                                Posted on {new Date(disc.createdAt).toLocaleDateString()} at {new Date(disc.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                          </div>

                          <p className="text-slate-705 dark:text-slate-310 leading-relaxed font-sans bg-slate-50 dark:bg-slate-950 p-3.5 rounded-2xl border border-slate-100 dark:border-slate-850">
                            {disc.content}
                          </p>

                          <div className="flex justify-end pt-1">
                            <button
                              onClick={() => toggleLikeDiscussion(disc.id)}
                              className={`p-1.5 px-3.5 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer text-[10px] ${
                                hasLiked 
                                  ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-305 font-bold" 
                                  : "hover:bg-slate-100/70 text-slate-450 dark:hover:bg-slate-850 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-805"
                              }`}
                            >
                              <ThumbsUp className={`h-3 w-3 ${hasLiked ? "fill-indigo-550 text-indigo-550" : ""}`} /> 
                              <span>Helpful Response</span>
                              <span className="font-mono bg-slate-205 dark:bg-slate-800 px-1.5 py-0.5 rounded leading-none text-[9px] font-extrabold text-slate-500">
                                {disc.likes.length}
                              </span>
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

              </div>
            )}

            {/* ========================================================= */}
            {/* SUB-TAB 9: LIVE CLASSES & WORKSPACE ACTIVE STREAM ------- */}
            {/* ========================================================= */}
            {activeTab === "live_classes" && (
              <div className="space-y-6 text-left animate-fadeIn" id="live-classes-tab">
                {activeLiveClassStream ? (
                  /* ================= LIVE CLASS STREAM INTERACTIVE MOCK ENVIRONMENT ================= */
                  <div className="bg-slate-900 border border-slate-950 rounded-3xl overflow-hidden p-6 md:p-8 text-white space-y-6 relative shadow-2xl">
                    {/* Glowing Live Banner */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
                      <div className="flex items-center gap-3">
                        <span className="flex h-3.5 w-3.5 relative">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-450 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-red-500"></span>
                        </span>
                        <div>
                          <p className="text-[10px] font-mono tracking-widest text-red-400 font-extrabold uppercase">
                            🔴 ARK SECURITY DIRECTORY INTRANET CONTEXT ACTIVE
                          </p>
                          <h3 className="text-base font-black text-white mt-1">
                            {activeLiveClassStream.title}
                          </h3>
                        </div>
                      </div>

                      <div className="bg-white/5 border border-white/10 p-2 sm:px-3.5 rounded-2xl flex items-center gap-2.5 font-mono text-[10px]">
                        <Clock className="h-4 w-4 text-rose-500 animate-spin" />
                        <span>Connected Duration: <strong>{streamMinutesElapsed} mins</strong></span>
                      </div>
                    </div>

                    {/* Conference Stage */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      <div className="lg:col-span-2 bg-slate-950 rounded-2xl aspect-video border border-white/5 relative overflow-hidden flex flex-col justify-between p-4">
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent z-10"></div>
                        <img 
                          src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=600&auto=format&fit=crop" 
                          alt="Teacher stream" 
                          className="absolute inset-0 w-full h-full object-cover opacity-85 hover:scale-102 transition-transform duration-700"
                        />
                        
                        <div className="z-20 self-start bg-slate-900/90 border border-white/10 px-2.5 py-1 rounded-lg text-[9px] font-mono font-bold flex items-center gap-1.5 backdrop-blur-xs">
                          <Users className="h-3.5 w-3.5 text-indigo-400" /> Host: {activeLiveClassStream.teacherName}
                        </div>

                        <div className="z-20 flex items-center justify-between pb-1">
                          <span className="bg-emerald-500 text-slate-950 font-black text-[9px] px-2 py-0.5 rounded uppercase font-mono tracking-wider">
                            Active Stream • HD 1080P
                          </span>
                          <span className="text-[9px] text-slate-350 font-mono flex items-center gap-1">
                            <span className="h-2 w-2 rounded-full bg-indigo-500 animate-ping"></span> Real-time Audio Enabled
                          </span>
                        </div>
                      </div>

                      {/* Participant interactive sidebar */}
                      <div className="bg-slate-955 border border-white/5 rounded-2xl p-4 flex flex-col justify-between space-y-4">
                        <div className="space-y-3">
                          <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 font-mono">
                            Verifiers Registry
                          </h4>
                          <div className="p-3 bg-white/5 rounded-xl border border-white/5 space-y-1.5">
                            <p className="text-[10px] text-slate-400 font-mono">My Account (Registered Student)</p>
                            <p className="text-xs font-bold font-mono text-indigo-300 truncate">{currentUser.name}</p>
                            <p className="text-[10px] text-indigo-400 font-mono truncate">{googleEmailInput}</p>
                          </div>
                          
                          <div className="space-y-2 max-h-[140px] overflow-y-auto">
                            <p className="text-[9px] uppercase font-mono text-slate-400 font-bold">Class Participants ({activeLiveClassStream.attendance.length + 1})</p>
                            
                            {/* Me Row */}
                            <div className="flex items-center justify-between text-xs p-1 pb-1.5 border-b border-white/5">
                              <span className="font-bold truncate text-slate-200">Alex Johnson (You)</span>
                              <span className="text-[8px] uppercase tracking-wider bg-indigo-950 border border-indigo-700 font-mono text-indigo-300 font-bold px-1.5 py-0.2 rounded shrink-0">
                                In Lobby
                              </span>
                            </div>

                            {activeLiveClassStream.attendance.map((att: any, i: number) => (
                              <div key={i} className="flex items-center justify-between text-xs p-1">
                                <span className="text-slate-300 truncate">{att.studentName}</span>
                                <span className="text-[8px] uppercase font-mono text-slate-400">Authenticated</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Leave stream call */}
                        <div className="pt-2 border-t border-white/5">
                          <button
                            onClick={handleLeaveStream}
                            type="button"
                            className="w-full py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-black transition-all cursor-pointer shadow-red-550/10 flex items-center justify-center gap-1.5"
                          >
                            ❌ Leave Session & Submit Logs
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Lesson notes placeholders */}
                    <div className="p-4 md:p-5 bg-white/5 border border-white/5 rounded-2xl grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
                      <div className="space-y-1">
                        <p className="text-indigo-300 font-bold font-mono text-[10px]">📖 WHITEBOARD DIRECTORY</p>
                        <p className="text-slate-300">Live whiteboard materials are actively synchronized.</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-indigo-300 font-bold font-mono text-[10px]">🛠️ LESSON ASSIGNMENTS</p>
                        <p className="text-slate-300 font-sans font-medium text-slate-400">Class notes will be published once stream concludes.</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* ================= STANDARD LIVE CLASS STREAM LISTINGS ================= */
                  <div className="space-y-6">
                    {/* Header Banner */}
                    <div className="bg-gradient-to-r from-red-600 to-rose-700 p-6 rounded-3xl text-white flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl shadow-red-650/10">
                      <div className="space-y-1 text-left">
                        <span className="bg-white/20 text-white font-extrabold px-2.5 py-0.5 rounded text-[9px] font-mono tracking-wider uppercase">
                          Academic Live Room
                        </span>
                        <h2 className="text-xl md:text-2xl font-black tracking-tight mt-1">
                          Secure Lectures Hub
                        </h2>
                        <p className="text-xs text-rose-100 max-w-xl font-medium leading-relaxed">
                          Students join lectures via verified registered school Google accounts only. System audits roll calls and tracks live participation.
                        </p>
                      </div>

                      {currentUser.role === "teacher" && (
                        <button
                          onClick={() => setIsScheduleClassOpen(!isScheduleClassOpen)}
                          type="button"
                          className="px-4 py-2 bg-white text-slate-900 font-extrabold hover:bg-slate-100 rounded-xl text-xs transition-colors shrink-0 flex items-center gap-1 shadow-md cursor-pointer"
                        >
                          <PlusCircle className="h-4 w-4 text-rose-600" /> Schedule Class
                        </button>
                      )}
                    </div>

                    {/* Scheduler inline form builder */}
                    {isScheduleClassOpen && currentUser.role === "teacher" && (
                      <form onSubmit={handleScheduleClass} className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-805 p-6 rounded-3xl space-y-4 animate-fadeIn">
                        <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider pb-2 border-b border-slate-100 dark:border-slate-800 flex items-center gap-1.5 text-left">
                          <Radio className="h-4.5 w-4.5 text-rose-500 animate-pulse" /> Schedule Course Live Lecture
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                          <div className="space-y-1">
                            <label className="text-[10px] uppercase font-mono tracking-wider font-extrabold text-slate-400 block">Class / Lecture Title *</label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. Kinetic Energy Principles Review"
                              value={newClassTitle}
                              onChange={(e) => setNewClassTitle(e.target.value)}
                              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:ring-1 focus:ring-rose-500 focus:outline-hidden text-slate-900 dark:text-white"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] uppercase font-mono tracking-wider font-extrabold text-slate-400 block">Google Meet Url (Optional)</label>
                            <input
                              type="url"
                              placeholder="e.g. https://meet.google.com/abc-defg-hij"
                              value={newClassMeet}
                              onChange={(e) => setNewClassMeet(e.target.value)}
                              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:ring-1 focus:ring-rose-500 focus:outline-hidden text-slate-900 dark:text-white"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] uppercase font-mono text-slate-400 block font-bold">Schedules Date *</label>
                            <input
                              type="date"
                              required
                              value={newClassDate}
                              onChange={(e) => setNewClassDate(e.target.value)}
                              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] uppercase font-mono text-slate-400 block font-bold">Schedules Time (e.g. HH:MM AM/PM) *</label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. 11:30 AM"
                              value={newClassTime}
                              onChange={(e) => setNewClassTime(e.target.value)}
                              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white"
                            />
                          </div>
                        </div>

                        {/* target divisions checklist */}
                        <div className="space-y-2 text-left">
                          <span className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400 block">Target Divisions (Restriction Guard Checkpoint)</span>
                          <div className="flex gap-2">
                            {["A", "B", "C"].map((div) => {
                              const included = newClassDivs.includes(div);
                              return (
                                <button
                                  type="button"
                                  key={div}
                                  onClick={() => {
                                    setNewClassDivs(prev => 
                                      included ? prev.filter(d => d !== div) : [...prev, div].sort()
                                    );
                                  }}
                                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                                    included 
                                      ? "bg-rose-550 text-white font-extrabold shadow-sm" 
                                      : "bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
                                  }`}
                                >
                                  Grade 11-{div}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="pt-2 flex justify-end gap-2.5">
                          <button
                            type="button"
                            onClick={() => setIsScheduleClassOpen(false)}
                            className="px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-600 dark:text-slate-400 cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
                          >
                            🔴 Publish Live Class
                          </button>
                        </div>
                      </form>
                    )}

                    {/* Teacher specific Attendance registry overlay */}
                    {teacherSelectedClassId && (
                      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl space-y-5 animate-fadeIn text-left">
                        {(() => {
                          const cls = liveClasses.find(c => c.id === teacherSelectedClassId);
                          if (!cls) return null;

                          // Helper: calculate absent / never joined lists
                          const matchingDivisions = cls.divisions.length > 0 ? cls.divisions : ["A", "B", "C"];
                          const studentRegistry = [
                            { id: "student1", name: "Alex Johnson", division: "A" },
                            { id: "student2", name: "Dmitri Vance", division: "A" },
                            { id: "student3", name: "Clara Sterling", division: "B" },
                            { id: "student4", name: "Marcus Brody", division: "B" },
                            { id: "student5", name: "Elena Rostova", division: "C" }
                          ];
                          const targetRoster = studentRegistry.filter(stu => matchingDivisions.includes(stu.division));
                          const joinedIds = cls.attendance.map(att => att.studentId);
                          const absentStudents = targetRoster.filter(stu => !joinedIds.includes(stu.id));

                          return (
                            <div className="space-y-4">
                              <div className="flex items-center justify-between border-b pb-3 border-slate-100 dark:border-slate-800">
                                <div>
                                  <h4 className="text-sm font-black text-slate-905 dark:text-white uppercase tracking-wider font-mono">
                                    Intranet Audits & Student Attendance Registers
                                  </h4>
                                  <p className="text-[11px] text-slate-450 mt-0.5 font-bold">Live Room: "{cls.title}"</p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setTeacherSelectedClassId(null)}
                                  className="text-[10px] font-mono bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 px-3 py-1 rounded text-slate-600 dark:text-slate-350 cursor-pointer"
                                >
                                  Close logs
                                </button>
                              </div>

                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-100 dark:border-slate-850">
                                <div className="space-y-0.5">
                                  <span className="text-[9px] uppercase font-mono text-slate-400 block font-bold">Class targets</span>
                                  <p className="text-xs font-black text-slate-905 dark:text-white">{cls.divisions.length > 0 ? `Grade 11-${cls.divisions.join(", ")}` : "All divisions"}</p>
                                </div>
                                <div className="space-y-0.5">
                                  <span className="text-[9px] uppercase font-mono text-slate-400 block font-bold">Joined / Present</span>
                                  <p className="text-xs font-black text-emerald-600">{cls.attendance.length} Students</p>
                                </div>
                                <div className="space-y-0.5">
                                  <span className="text-[9px] uppercase font-mono text-slate-400 block font-bold">Never Joined / Absent</span>
                                  <p className="text-xs font-black text-rose-500">{absentStudents.length} Students</p>
                                </div>
                                <div className="space-y-0.5">
                                  <span className="text-[9px] uppercase font-mono text-slate-400 block font-bold">Class Status</span>
                                  <p className="text-xs font-black text-indigo-505 dark:text-indigo-400 uppercase font-mono">{cls.status}</p>
                                </div>
                              </div>

                              {/* Registry Roster */}
                              <div className="space-y-2 pt-2">
                                <h5 className="text-[10px] font-black uppercase font-mono tracking-wider text-slate-400">Class Roll-Call Log</h5>
                                <div className="border border-slate-100 dark:border-slate-805 rounded-xl overflow-hidden bg-white dark:bg-slate-900 max-h-[160px] overflow-y-auto">
                                  <table className="w-full text-xs text-left">
                                    <thead className="bg-slate-50 dark:bg-slate-950 text-[9px] font-mono text-slate-550 uppercase">
                                      <tr>
                                        <th className="p-2.5 pl-4">Student</th>
                                        <th className="p-2.5">Registered Google Email</th>
                                        <th className="p-2.5">Duration</th>
                                        <th className="p-2.5 text-right pr-4">Status</th>
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-805">
                                      {cls.attendance.map((att: any, idx: number) => (
                                        <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-850">
                                          <td className="p-2.5 pl-4 font-bold text-slate-900 dark:text-white">{att.studentName}</td>
                                          <td className="p-2.5 font-mono text-[10px] text-zinc-500">{att.googleEmail}</td>
                                          <td className="p-2.5 font-bold font-mono text-indigo-600 dark:text-indigo-400">{att.durationMinutes ? `${att.durationMinutes} mins` : "In Session"}</td>
                                          <td className="p-2.5 text-right pr-4">
                                            <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${att.status === "Present" ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400" : "bg-amber-50 text-amber-700 font-bold"}`}>
                                              {att.status}
                                            </span>
                                          </td>
                                        </tr>
                                      ))}

                                      {/* Absent records */}
                                      {absentStudents.map((abs, idx) => (
                                        <tr key={`abs-${idx}`} className="bg-rose-50/10 dark:bg-rose-950/5 text-slate-400">
                                          <td className="p-2.5 pl-4 font-bold">{abs.name}</td>
                                          <td className="p-2.5 font-mono text-[10px] italic">No access records logged</td>
                                          <td className="p-2.5 font-mono">-</td>
                                          <td className="p-2.5 text-right pr-4">
                                            <span className="px-2 py-0.5 rounded text-[9px] uppercase bg-rose-50 dark:bg-rose-950/30 text-rose-600 font-bold">
                                              Absent
                                            </span>
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              </div>

                              {/* Ending Session Handout publication */}
                              {cls.status !== "ended" && (
                                <form 
                                  onSubmit={(e) => handleUploadRecordingSubmit(e, cls.id)}
                                  className="pt-4 border-t border-dashed border-slate-200 dark:border-slate-800 space-y-3 p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl"
                                >
                                  <h5 className="text-xs font-black uppercase text-rose-600 font-mono">
                                    📹 Publish Lecture Replay & Close Classroom Room
                                  </h5>
                                  <p className="text-[11px] text-slate-450 leading-relaxed">
                                    Provide the YouTube or Cloud Intranet video recording URLs and accompanying study recap slides below. 
                                  </p>

                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                      <label className="text-[9px] uppercase tracking-wider font-mono text-slate-450 block font-extrabold">Video Recording Link (YouTube / Drive Url) *</label>
                                      <input
                                        type="url"
                                        required
                                        placeholder="https://www.youtube.com/watch?v=physics-abc"
                                        value={recordingUrlInput}
                                        onChange={(e) => setRecordingUrlInput(e.target.value)}
                                        className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-805 rounded-xl text-xs text-slate-900 dark:text-white"
                                      />
                                    </div>

                                    <div>
                                      <label className="text-[9px] uppercase tracking-wider font-mono text-slate-450 block font-extrabold">Handout Slides Details (markdown)</label>
                                      <input
                                        type="text"
                                        placeholder="Chapter 8 Recap note, Page 20-25 homework"
                                        value={recordingNotesInput}
                                        onChange={(e) => setRecordingNotesInput(e.target.value)}
                                        className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-805 rounded-xl text-xs text-slate-900 dark:text-white"
                                      />
                                    </div>
                                  </div>

                                  <button
                                    type="submit"
                                    className="px-4 py-2 bg-slate-900 text-white dark:bg-white dark:text-slate-900 hover:opacity-90 rounded-xl text-xs font-black cursor-pointer flex items-center gap-1 mt-2"
                                  >
                                    <CloudUpload className="h-4 w-4" /> End Lecture & Sync Replays
                                  </button>
                                </form>
                              )}
                            </div>
                          );
                        })()}
                      </div>
                    )}

                    {/* Classes Feed results */}
                    <div className="space-y-3.5">
                      {subjectLiveClasses.length === 0 ? (
                        <div className="p-10 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl text-slate-400 text-xs">
                          No active or scheduled live sessions at this time.
                        </div>
                      ) : (
                        subjectLiveClasses.map((cls) => {
                          const isLive = cls.status === "live";
                          const studentDiv = currentUser.studentInfo?.division || "A";
                          const isInvited = cls.divisions.length === 0 || cls.divisions.includes(studentDiv);

                          return (
                            <div 
                              key={cls.id}
                              className={`p-5 bg-white dark:bg-slate-905 border rounded-3xl text-left flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all ${
                                isLive ? "border-rose-450 ring-1 ring-rose-200 dark:ring-rose-950/20 shadow-sm" : "border-slate-200 dark:border-slate-800"
                              }`}
                            >
                              <div className="space-y-2">
                                <div className="flex items-center gap-2 flex-wrap">
                                  {isLive ? (
                                    <span className="bg-rose-500 font-extrabold text-white text-[8px] tracking-wider uppercase px-2 py-0.5 rounded animate-pulse flex items-center gap-1 font-mono">
                                      <span className="h-1.5 w-1.5 rounded-full bg-white block animate-ping"></span> Live Now
                                    </span>
                                  ) : (
                                    <span className="bg-slate-100 dark:bg-slate-800 text-slate-450 dark:text-slate-400 text-[8px] tracking-wider uppercase px-2 py-0.5 rounded font-mono font-bold">
                                      📅 Scheduled Room
                                    </span>
                                  )}

                                  <div className="flex gap-1">
                                    {cls.divisions.length === 0 ? (
                                      <span className="text-[8px] border bg-slate-50 dark:bg-slate-950 px-2 py-0.2 text-slate-405 font-mono rounded">All Level</span>
                                    ) : (
                                      cls.divisions.map((d: string) => (
                                        <span key={d} className={`text-[8px] font-mono border px-2 py-0.2 rounded uppercase font-bold ${d === studentDiv ? "bg-indigo-50 border-indigo-200 text-indigo-700" : "bg-slate-50 border-slate-200 text-slate-400"}`}>
                                          Grade 11-{d}
                                        </span>
                                      ))
                                    )}
                                  </div>
                                </div>

                                <div className="space-y-0.5">
                                  <h4 className="text-sm font-black text-slate-900 dark:text-white leading-tight">{cls.title}</h4>
                                  <p className="text-xs text-slate-500 dark:text-slate-400">
                                    Taught by <strong className="text-slate-705 dark:text-slate-200">{cls.teacherName}</strong>
                                  </p>
                                </div>

                                <p className="font-mono text-[9.5px] text-slate-405">
                                  Coordinates: <strong>{cls.date}</strong> at <strong>{cls.time}</strong> ({cls.durationMinutes} mins timer)
                                </p>
                              </div>

                              <div className="sm:self-center shrink-0">
                                {currentUser.role === "teacher" ? (
                                  <button
                                    onClick={() => {
                                      setTeacherSelectedClassId(cls.id);
                                      setRecordingUrlInput("");
                                      setRecordingNotesInput("");
                                      setRecordingAssignmentsInput("");
                                    }}
                                    type="button"
                                    className="px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-200 rounded-xl text-xs font-bold transition-all cursor-pointer"
                                  >
                                    Audit Registry & End Class
                                  </button>
                                ) : (
                                  !isInvited ? (
                                    <span className="px-3.5 py-2 border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-400 text-xs rounded-xl font-bold font-mono tracking-tight flex items-center gap-1.5 select-none">
                                      <Lock className="h-3.5 w-3.5 dark:text-slate-600 shrink-0" /> Restricted to Div {cls.divisions.join(", ")}
                                    </span>
                                  ) : isLive ? (
                                    <button
                                      onClick={() => handleJoinClick(cls)}
                                      type="button"
                                      className="px-4.5 py-2.5 bg-rose-600 hover:bg-rose-700 font-extrabold text-white rounded-xl text-xs transition-transform hover:scale-102 cursor-pointer flex items-center gap-1"
                                    >
                                      🚀 Join Class Session
                                    </button>
                                  ) : (
                                    <span className="px-3.5 py-2 bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-440 font-bold font-mono text-[10px] rounded-xl flex items-center gap-1">
                                      🔒 Verified Join Active
                                    </span>
                                  )
                                )}
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ========================================================= */}
            {/* SUB-TAB 10: CLASS RECORDINGS & EXERCISES HANDOUTS --------- */}
            {/* ========================================================= */}
            {activeTab === "class_recordings" && (
              <div className="space-y-4 text-left animate-fadeIn" id="class-recordings-tab">
                {/* Header panel */}
                <div className="bg-gradient-to-r from-indigo-950 to-slate-900 p-6 rounded-3xl text-white space-y-1 shadow-md">
                  <span className="bg-white/20 text-indigo-200 font-extrabold px-2.5 py-0.5 rounded text-[9px] font-mono tracking-wide uppercase">
                    Stored Class Replays
                  </span>
                  <h3 className="text-lg md:text-xl font-black mt-1">Syllabus Video Replays Directory</h3>
                  <p className="text-xs text-slate-300 font-medium leading-relaxed">
                    Missing a physical lecture? Instantly stream complete lecture videos hand-outs, associated textbook formulas note files, and homework assignments.
                  </p>
                </div>

                {/* Listing of recorded lectures */}
                <div className="space-y-4">
                  {subjectRecordings.length === 0 ? (
                    <div className="p-12 text-center bg-white dark:bg-slate-900 border border-slate-200 rounded-3xl text-slate-400 text-xs">
                      No archived video recordings or study hand-outs published yet for this course.
                    </div>
                  ) : (
                    subjectRecordings.map((c) => (
                      <div 
                        key={c.id}
                        className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl space-y-4 flex flex-col md:flex-row md:items-start justify-between gap-5 text-xs text-slate-700 dark:text-slate-300"
                      >
                        <div className="flex-1 space-y-3">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="bg-green-50 text-green-700 dark:bg-green-950/40 dark:text-green-300 px-2 py-0.5 rounded text-[9px] uppercase tracking-wider font-mono font-bold">
                              🎬 Course Replay Published
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono">Lecturer: {c.teacherName} • Held on {c.date}</span>
                          </div>

                          <h4 className="text-sm font-black text-slate-900 dark:text-white leading-snug">
                            {c.title}
                          </h4>

                          <div className="space-y-2 pt-1.5 border-t border-slate-100 dark:border-slate-800 text-left">
                            {c.recordingNotes && (
                              <div className="flex items-start gap-2 leading-relaxed text-xs">
                                <span className="text-[10px] font-mono text-indigo-500 uppercase font-black shrink-0 mt-0.5">📚 Slides Recap:</span>
                                <p className="text-slate-600 dark:text-slate-350">{c.recordingNotes}</p>
                              </div>
                            )}

                            {c.recordingAssignments && (
                              <div className="flex items-start gap-2 leading-relaxed text-xs">
                                <span className="text-[10px] font-mono text-rose-500 uppercase font-black shrink-0 mt-0.5">📝 HW Worksheets:</span>
                                <p className="text-slate-600 dark:text-slate-350">{c.recordingAssignments}</p>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Video Replay controls */}
                        <div className="flex flex-col gap-2 shrink-0 md:self-center w-full md:w-auto">
                          <a 
                            href={c.recordingUrl}
                            target="_blank"
                            rel="no-referrer"
                            className="px-5 py-3 bg-indigo-600 hover:bg-indigo-750 text-white rounded-xl text-center text-xs font-bold shadow-md transition-all flex items-center justify-center gap-1.5"
                          >
                            <PlayCircle className="h-4.5 w-4.5" /> Watch Video Replay
                          </a>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* ========================================================= */}
            {/* GOOGLE SECURITY VERIFICATION MODAL OVERLAY --------------- */}
            {/* ========================================================= */}
            {isGoogleVerifyOpen && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-fadeIn" id="google-verify-dialog">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-md w-full text-slate-900 dark:text-white text-left space-y-4 shadow-2xl">
                  <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100 dark:border-slate-800">
                    <img 
                      src="https://upload.wikimedia.org/wikipedia/commons/c/c1/Google_G_logo.svg" 
                      alt="Google logo" 
                      className="h-5 w-5" 
                    />
                    <div>
                      <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white leading-none">
                        Google Workspace verification
                      </h3>
                      <p className="text-[10px] text-slate-400 font-mono mt-0.5">School Domain Protection Protocol</p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                    EduHub security standards require signing in with your authorized <strong>school Google account</strong> to access this conference room. 
                  </p>

                  <div className="p-3.5 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-850 text-xs text-slate-605 dark:text-slate-350 space-y-1 font-mono">
                    <p className="text-[10.5px] font-bold text-slate-450 uppercase tracking-wide">REQUIRED ROSTER INTAKE:</p>
                    <p className="text-indigo-600 dark:text-indigo-400 font-bold">Grade 11-A Invited Base</p>
                    <p className="text-[10px] text-slate-400">Allowed school domains: @school.edu / @eduhub.com / @eduhub.org</p>
                  </div>

                  <form onSubmit={handleVerifyGoogleAccount} className="space-y-3.5">
                    <div className="space-y-1">
                      <label className="text-[9px] uppercase tracking-wider font-mono text-slate-400 block font-extrabold">Your Authorized Google Account *</label>
                      <input
                        type="email"
                        required
                        placeholder="yourname@school.edu"
                        value={googleEmailInput}
                        onChange={(e) => setGoogleEmailInput(e.target.value)}
                        className="w-full px-3.5 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-1 focus:ring-indigo-500 font-mono"
                      />
                    </div>

                    {verificationError && (
                      <div className="p-3 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 rounded-xl text-xs leading-relaxed flex items-start gap-2 font-medium" id="verification-error-notification">
                        <AlertCircle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
                        <span>{verificationError}</span>
                      </div>
                    )}

                    <div className="pt-2 flex justify-end gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setIsGoogleVerifyOpen(false);
                          setVerifyingClassId(null);
                        }}
                        className="px-4.5 py-2.5 border border-slate-250 dark:border-slate-800 rounded-xl text-xs text-slate-500 dark:text-slate-400 font-bold cursor-pointer"
                      >
                        Cancel
                      </button>
                      
                      <button
                        type="submit"
                        className="px-5 py-2.5 bg-indigo-650 hover:bg-indigo-750 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-md shadow-indigo-600/10 hover:scale-102"
                      >
                        🔑 Verify & Join Room
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* ========================================================= */}
            {/* TEACHER ADMINISTRATIVE COMMAND & ACTIONS HUB (ⓘ MODAL) --- */}
            {/* ========================================================= */}
            {isTeacherHubOpen && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-fadeIn" id="teacher-command-hub-dialog">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-4xl w-full text-slate-900 dark:text-white text-left shadow-2xl flex flex-col md:flex-row overflow-hidden max-h-[90vh]">
                  
                  {/* HUB LEFT RAIL NAVIGATION (TABS) */}
                  <div className="md:w-64 bg-slate-50 dark:bg-slate-950 p-6 border-r border-slate-100 dark:border-slate-850 flex flex-col justify-between space-y-6 shrink-0">
                    <div className="space-y-5">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-rose-105 dark:bg-rose-955/50 rounded-xl text-rose-600 dark:text-rose-400">
                          <Info className="h-5 w-5" />
                        </div>
                        <div>
                          <h3 className="text-xs font-black uppercase tracking-wider text-slate-950 dark:text-white leading-none">
                            Teacher Admin Desk
                          </h3>
                          <p className="text-[10px] text-rose-500 font-mono tracking-wide mt-0.5">ⓘ Instructor Portal</p>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <p className="text-[9px] uppercase tracking-wider font-mono text-slate-400 font-bold">Workspace Tools</p>
                        <button
                          type="button"
                          onClick={() => setHubTab("info")}
                          className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                            hubTab === "info"
                              ? "bg-rose-600 text-white font-extrabold shadow-sm"
                              : "text-slate-650 hover:bg-slate-105 dark:text-slate-300 dark:hover:bg-slate-850"
                          }`}
                        >
                          <Info className="h-4 w-4 shrink-0 font-bold" />
                          <span>Guiding Info</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setHubTab("send_notes")}
                          className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                            hubTab === "send_notes"
                              ? "bg-rose-600 text-white font-extrabold shadow-sm"
                              : "text-slate-655 hover:bg-slate-105 dark:text-slate-300 dark:hover:bg-slate-850"
                          }`}
                        >
                          <BookOpen className="h-4 w-4 shrink-0 font-bold" />
                          <span>Send Study Notes</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setHubTab("make_assignment")}
                          className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                            hubTab === "make_assignment"
                              ? "bg-rose-600 text-white font-extrabold shadow-sm"
                              : "text-slate-655 hover:bg-slate-105 dark:text-slate-300 dark:hover:bg-slate-850"
                          }`}
                        >
                          <FileText className="h-4 w-4 shrink-0 font-bold" />
                          <span>Make Assignment</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setHubTab("take_attendance")}
                          className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                            hubTab === "take_attendance"
                              ? "bg-rose-600 text-white font-extrabold shadow-sm"
                              : "text-slate-655 hover:bg-slate-105 dark:text-slate-300 dark:hover:bg-slate-850"
                          }`}
                        >
                          <Users className="h-4 w-4 shrink-0 font-bold" />
                          <span>Take Attendance</span>
                        </button>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-1">
                      <span className="text-[9px] uppercase font-mono text-slate-400 block">Class Context</span>
                      <p className="text-xs font-bold truncate text-slate-750 dark:text-slate-300">{subject.name}</p>
                    </div>
                  </div>

                  {/* HUB RIGHT AREA CONTENT (SCROLLABLE) */}
                  <div className="flex-1 p-6 md:p-8 flex flex-col justify-between overflow-y-auto max-h-[80vh] md:max-h-none">
                    <div className="space-y-6">

                      {/* TABS 1: GUIDING INFO CHANNELS */}
                      {hubTab === "info" && (
                        <div className="space-y-4 animate-fadeIn">
                          <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider pb-2 border-b border-slate-100 dark:border-slate-800">
                            Academic Instructor Guidelines & Dashboard
                          </h4>
                          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-sans font-medium">
                            Welcome to the unified <strong>Course Management Command Hub</strong>. This interface streamlines syllabus administrative tasks for <strong className="text-rose-500">{subject.name}</strong>.
                          </p>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                            <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-850 space-y-2 text-left">
                              <span className="text-[10px] font-mono uppercase tracking-wider text-rose-500 font-extrabold block">📤 Sending Materials</span>
                              <p className="text-xs text-slate-500 dark:text-slate-400 font-sans font-medium leading-relaxed">
                                Upload detailed student study slides, sample papers, chapter formulas, or other resources to synchronize them across specific student divisions instantly.
                              </p>
                              <button
                                type="button"
                                onClick={() => setHubTab("send_notes")}
                                className="text-xs text-indigo-650 dark:text-indigo-400 font-bold hover:underline flex items-center gap-1 cursor-pointer"
                              >
                                Go Send Notes <ChevronRight className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <div className="p-4 bg-slate-50 dark:bg-slate-955 rounded-2xl border border-slate-100 dark:border-slate-855 space-y-2 text-left">
                              <span className="text-[10px] font-mono uppercase tracking-wider text-rose-500 font-extrabold block">📝 Homework Assignments</span>
                              <p className="text-xs text-slate-500 dark:text-slate-400 font-sans font-medium leading-relaxed">
                                Define required homework worksheets, schedule release gates, assign max performance point metrics, and target specific groups.
                              </p>
                              <button
                                type="button"
                                onClick={() => setHubTab("make_assignment")}
                                className="text-xs text-indigo-650 dark:text-indigo-400 font-bold hover:underline flex items-center gap-1 cursor-pointer"
                              >
                                Create Assignment <ChevronRight className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="p-4 bg-rose-50/50 dark:bg-rose-955/10 rounded-2xl border border-rose-200/40 space-y-2 text-xs text-left">
                            <span className="font-bold text-rose-600 dark:text-rose-450 uppercase tracking-widest font-mono text-[10px] block">👥 LIVE COMPASS DIGITAL ATTENDANCE</span>
                            <p className="text-slate-600 dark:text-slate-400 leading-relaxed font-sans font-medium">
                              Digital Workspace integration automatically records student roster log times inside streams. Always conclude webcasts by publishing replay recordings so absent students can recap seamlessly.
                            </p>
                          </div>
                        </div>
                      )}

                      {/* TABS 2: SEND / PUBLISH NOTES FORM */}
                      {hubTab === "send_notes" && (
                        <form onSubmit={handleTeacherCreateNote} className="space-y-4 animate-fadeIn">
                          <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider pb-2 border-b border-slate-100 dark:border-slate-850 flex items-center gap-1.5">
                            <BookOpen className="h-4.5 w-4.5 text-rose-500" /> Send Academic Study Notes
                          </h4>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
                            <div className="space-y-1">
                              <label className="text-[10px] uppercase font-mono tracking-wider font-extrabold text-slate-400 block">Note Title *</label>
                              <input
                                type="text"
                                required
                                placeholder="e.g. Chapter 6: Kinetic Energy Calculations"
                                value={newNoteTitle}
                                onChange={(e) => setNewNoteTitle(e.target.value)}
                                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-1 focus:ring-rose-500"
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="text-[10px] uppercase font-mono tracking-wider font-extrabold text-slate-400 block">Category Type *</label>
                              <select
                                value={newNoteType}
                                onChange={(e) => setNewNoteType(e.target.value as any)}
                                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden cursor-pointer"
                              >
                                <option value="notes">Lecture Notes</option>
                                <option value="question_bank">Question Bank</option>
                                <option value="past_paper">Past Practice Paper</option>
                                <option value="video">Interactive Video Info</option>
                                <option value="resource">Reference Resources</option>
                              </select>
                            </div>

                            <div className="space-y-1">
                              <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400 block">Syllabus Topic / Chapter *</label>
                              <input
                                type="text"
                                required
                                placeholder="e.g. Chapter 6: Energy & Work"
                                value={newNoteChapter}
                                onChange={(e) => setNewNoteChapter(e.target.value)}
                                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-1 focus:ring-rose-500"
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400 block">Simulated File Name (Optional)</label>
                              <input
                                type="text"
                                placeholder="e.g. kinetic-energy-formulas.pdf"
                                value={newNoteFileName}
                                onChange={(e) => setNewNoteFileName(e.target.value)}
                                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-1 focus:ring-rose-500"
                              />
                            </div>
                          </div>

                          <div className="space-y-1 text-left">
                            <label className="text-[10px] uppercase font-mono tracking-wider font-extrabold text-slate-400 block">Study Note Content (Markdown format)*</label>
                            <textarea
                              rows={4}
                              required
                              placeholder="Write key syllabus content, equation formulations, or general workbook guidelines in Markdown..."
                              value={newNoteContent}
                              onChange={(e) => setNewNoteContent(e.target.value)}
                              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs text-slate-900 dark:text-white focus:ring-1 focus:ring-rose-500 focus:outline-hidden font-mono"
                            ></textarea>
                          </div>

                          {/* Target Division Multiple Checks */}
                          <div className="space-y-2 text-left">
                            <span className="text-[10px] uppercase font-mono tracking-wider font-extrabold text-slate-400 block">Audited Target Divisions</span>
                            <div className="flex gap-2">
                              {["A", "B", "C"].map((div) => {
                                const included = newNoteDivs.includes(div);
                                return (
                                  <button
                                    type="button"
                                    key={div}
                                    onClick={() => {
                                      setNewNoteDivs(prev => 
                                        included ? prev.filter(d => d !== div) : [...prev, div].sort()
                                      );
                                    }}
                                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                                      included 
                                        ? "bg-rose-600 text-white font-extrabold shadow-sm" 
                                        : "bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-705 text-slate-600 dark:text-slate-300"
                                    }`}
                                  >
                                    Class 11-{div}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div className="pt-2 flex justify-end">
                            <button
                              type="submit"
                              className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-black transition-transform hover:scale-102 flex items-center gap-1.5 cursor-pointer"
                            >
                              🚀 Publish & Send Study Note
                            </button>
                          </div>
                        </form>
                      )}

                      {/* TABS 3: CREATE ASSIGNMENT FORM */}
                      {hubTab === "make_assignment" && (
                        <form onSubmit={handleTeacherCreateAssignment} className="space-y-4 animate-fadeIn">
                          <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider pb-2 border-b border-slate-100 dark:border-slate-800 flex items-center gap-1.5">
                            <FileText className="h-4.5 w-4.5 text-rose-500" /> Create Required Course Homework Assignment
                          </h4>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
                            <div className="space-y-1">
                              <label className="text-[10px] uppercase font-mono tracking-wider font-extrabold text-slate-400 block">Assignment Title *</label>
                              <input
                                type="text"
                                required
                                placeholder="e.g. Workbook Section 8: Conservation of Energy"
                                value={newAssignTitle}
                                onChange={(e) => setNewAssignTitle(e.target.value)}
                                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-1 focus:ring-rose-500"
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400 block">Deadlines Due Date *</label>
                              <input
                                type="date"
                                required
                                value={newAssignDate}
                                onChange={(e) => setNewAssignDate(e.target.value)}
                                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-1 focus:ring-rose-500"
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400 block">Course Topic / Chapter</label>
                              <input
                                type="text"
                                placeholder="e.g. Mechanical Power Systems"
                                value={newAssignTopic}
                                onChange={(e) => setNewAssignTopic(e.target.value)}
                                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-1 focus:ring-rose-500"
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="text-[10px] uppercase font-mono tracking-wider font-extrabold text-slate-400 block">Points Weight *</label>
                              <input
                                type="number"
                                required
                                placeholder="50"
                                value={newAssignPoints}
                                onChange={(e) => setNewAssignPoints(e.target.value)}
                                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-1 focus:ring-rose-500"
                              />
                            </div>
                          </div>

                          <div className="space-y-1 text-left">
                            <label className="text-[10px] uppercase font-mono tracking-wider font-extrabold text-slate-400 block">Detailed Worksheets / Guidelines *</label>
                            <textarea
                              rows={4}
                              required
                              placeholder="Write homework guidelines, workbook pages, and questions here..."
                              value={newAssignDesc}
                              onChange={(e) => setNewAssignDesc(e.target.value)}
                              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-1 focus:ring-rose-500"
                            ></textarea>
                          </div>

                          {/* Target Assignment Division Multi Checks */}
                          <div className="space-y-2 text-left">
                            <span className="text-[10px] uppercase font-mono tracking-wider font-extrabold text-slate-400 block">Target Classroom Divisions</span>
                            <div className="flex gap-2">
                              {["A", "B", "C"].map((div) => {
                                const included = newAssignDivs.includes(div);
                                return (
                                  <button
                                    type="button"
                                    key={div}
                                    onClick={() => {
                                      setNewAssignDivs(prev => 
                                        included ? prev.filter(d => d !== div) : [...prev, div].sort()
                                      );
                                    }}
                                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                                      included 
                                        ? "bg-rose-600 text-white font-extrabold shadow-sm" 
                                        : "bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
                                    }`}
                                  >
                                    Grade 11-{div}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div className="pt-2 flex justify-end">
                            <button
                              type="submit"
                              className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-black transition-transform hover:scale-102 flex items-center gap-1.5 cursor-pointer"
                            >
                              📝 Publish Assignment Block
                            </button>
                          </div>
                        </form>
                      )}

                      {/* TABS 4: TAKE ATTENDANCE LIST & TELEMETRY */}
                      {hubTab === "take_attendance" && (
                        <div className="space-y-5 animate-fadeIn text-left">
                          <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider pb-2 border-b border-slate-100 dark:border-slate-800 flex items-center gap-1.5">
                            <Users className="h-4.5 w-4.5 text-rose-500" /> Attendance registries & Live Logs
                          </h4>
                          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-sans font-medium">
                            The system automatically tracks classroom workspace log statuses for registered student accounts. Select a webcast room to view roll-call duration details, log absences manually, or mark statuses.
                          </p>

                          <div className="space-y-4">
                            {liveClasses.length === 0 ? (
                              <div className="p-8 text-center bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 rounded-2xl text-slate-400 text-xs font-sans">
                                No classroom lectures exist currently to take attendance. Create or schedule a lecture first!
                              </div>
                            ) : (
                              <div className="space-y-3.5">
                                {liveClasses.map((cl) => {
                                  // Find roster
                                  const matchingDivisions = cl.divisions.length > 0 ? cl.divisions : ["A", "B", "C"];
                                  const studentRegistry = [
                                    { id: "student1", name: "Alex Johnson", division: "A" },
                                    { id: "student2", name: "Dmitri Vance", division: "A" },
                                    { id: "student3", name: "Clara Sterling", division: "B" },
                                    { id: "student4", name: "Marcus Brody", division: "B" },
                                    { id: "student5", name: "Elena Rostova", division: "C" }
                                  ];
                                  const targetRoster = studentRegistry.filter(stu => matchingDivisions.includes(stu.division));

                                  return (
                                    <div key={cl.id} className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 rounded-2xl space-y-3 text-left">
                                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                        <div>
                                          <h5 className="text-xs font-bold text-slate-900 dark:text-white font-mono">
                                            {cl.title}
                                          </h5>
                                          <p className="text-[10px] text-zinc-500">Scheduled on: {cl.date} • {cl.time} ({cl.divisions.length > 0 ? `Div ${cl.divisions.join(", ")}` : "All Level"})</p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                          <span className={`text-[9px] uppercase font-mono font-bold px-2 py-0.5 rounded ${
                                            cl.status === "live" 
                                              ? "bg-rose-500 text-white animate-pulse" 
                                              : "bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                                          }`}>
                                            {cl.status}
                                          </span>
                                        </div>
                                      </div>

                                      <div className="border border-slate-100 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-900 max-h-[140px] overflow-y-auto">
                                        <table className="w-full text-xs">
                                          <thead className="bg-slate-50 dark:bg-slate-950 text-[9px] text-slate-500 font-mono text-left">
                                            <tr>
                                              <th className="p-2 pl-3">Student Name</th>
                                              <th className="p-2">Duration logged</th>
                                              <th className="p-2 text-right pr-3">Status / Action</th>
                                            </tr>
                                          </thead>
                                          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-left">
                                            {targetRoster.map((stu) => {
                                              const att = cl.attendance.find((a: any) => a.studentId === stu.id);
                                              const isPresent = !!att;
                                              const durationStr = att?.durationMinutes ? `${att.durationMinutes} mins` : (isPresent ? "Active" : "-");

                                              return (
                                                <tr key={stu.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/50">
                                                  <td className="p-2 pl-3 font-bold text-slate-900 dark:text-white">{stu.name}</td>
                                                  <td className="p-2 font-mono text-[10px] text-indigo-600 dark:text-indigo-400 font-bold">{durationStr}</td>
                                                  <td className="p-2 text-right pr-3 font-mono">
                                                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded select-none ${
                                                      isPresent 
                                                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400" 
                                                        : "bg-rose-100 text-rose-800 dark:bg-rose-955/30 dark:text-rose-450"
                                                    }`}>
                                                      {isPresent ? "Present (Verified)" : "Absent"}
                                                    </span>
                                                  </td>
                                                </tr>
                                              );
                                            })}
                                          </tbody>
                                        </table>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                    </div>

                    <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2.5">
                      <button
                        type="button"
                        onClick={() => setIsTeacherHubOpen(false)}
                        className="px-5 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-600 dark:text-slate-355 hover:bg-slate-50 dark:hover:bg-slate-850 cursor-pointer font-bold leading-none"
                      >
                        Close Hub Panel
                      </button>
                    </div>
                  </div>

                </div>
              </div>
            )}

          </div>

        </div>
      )}

    </div>
  );
};
