import React, { useState } from "react";
import { useApp } from "../AppContext";
import { 
  Briefcase, 
  UploadCloud, 
  FileText, 
  CheckSquare, 
  Megaphone, 
  Users, 
  Plus, 
  Trash2, 
  Pin, 
  Clock, 
  Sparkles, 
  Award, 
  Check, 
  BookOpen,
  Calendar,
  AlertCircle
} from "lucide-react";
import { Note, Assignment, Announcement, FileType } from "../types";

export const TeacherDashboard: React.FC = () => {
  const { 
    currentUser, 
    subjects, 
    notes, 
    addNote, 
    editNote,
    deleteNote,
    assignments, 
    createAssignment,
    editAssignment,
    deleteAssignment,
    gradeAssignment,
    submissions,
    gradeAssignmentTracked,
    announcements, 
    addAnnouncement, 
    editAnnouncement,
    deleteAnnouncement,
    users,
    updateProfile
  } = useApp();

  const [activeTab, setActiveTab] = useState<"notes" | "assignments" | "announcements" | "students">("notes");

  // EDIT ID TRACKERS
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editingAssignId, setEditingAssignId] = useState<string | null>(null);
  const [editingAnnId, setEditingAnnId] = useState<string | null>(null);

  // FORM STATES: Notes uploads
  const [noteTitle, setNoteTitle] = useState("");
  const [noteDesc, setNoteDesc] = useState("");
  const [noteType, setNoteType] = useState<FileType>("pdf");
  const [noteContentType, setNoteContentType] = useState<"notes" | "question_bank" | "past_paper" | "video" | "resource">("notes");
  const [noteSubjectId, setNoteSubjectId] = useState("subj-phys");
  const [noteGrade, setNoteGrade] = useState("Grade 11");
  const [noteChapter, setNoteChapter] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [noteDivisions, setNoteDivisions] = useState<string[]>([]);
  const [noteDifficulty, setNoteDifficulty] = useState<"Easy" | "Medium" | "Hard">("Medium");
  const [noteIsScheduled, setNoteIsScheduled] = useState(false);
  const [noteScheduleTime, setNoteScheduleTime] = useState("");

  // FORM STATES: Create assignments
  const [assignTitle, setAssignTitle] = useState("");
  const [assignDesc, setAssignDesc] = useState("");
  const [assignDueDate, setAssignDueDate] = useState("2026-06-25");
  const [assignSubjId, setAssignSubjId] = useState("subj-phys");
  const [assignPoints, setAssignPoints] = useState(50);
  const [assignChapter, setAssignChapter] = useState("");
  const [assignDifficulty, setAssignDifficulty] = useState<"Easy" | "Medium" | "Hard">("Medium");
  const [assignDivisions, setAssignDivisions] = useState<string[]>([]);
  const [assignIsScheduled, setAssignIsScheduled] = useState(false);
  const [assignScheduleTime, setAssignScheduleTime] = useState("");

  // FORM STATES: Create announcements
  const [annTitle, setAnnTitle] = useState("");
  const [annContent, setAnnContent] = useState("");
  const [annSubjId, setAnnSubjId] = useState(""); // empty means School Wide general
  const [annIsPinned, setAnnIsPinned] = useState(false);
  const [annIsScheduled, setAnnIsScheduled] = useState(false);
  const [annScheduleDate, setAnnScheduleDate] = useState("2026-06-25T09:00");
  const [annAttachName, setAnnAttachName] = useState("");
  const [annDivisions, setAnnDivisions] = useState<string[]>([]);

  // FEEDBACK GRADING STATES
  const [gradingAssignId, setGradingAssignId] = useState<string | null>(null);
  const [gradingScore, setGradingScore] = useState("");
  const [gradingFeedback, setGradingFeedback] = useState("");

  const [attendanceEditId, setAttendanceEditId] = useState<string | null>(null);
  const [attendanceValue, setAttendanceValue] = useState(90);

  if (!currentUser || currentUser.role !== "teacher") return null;

  // Filter notes/announcements uploaded by this teacher
  const teacherNotes = notes.filter(n => n.createdBy === currentUser.id);
  const teacherAnnouncements = announcements.filter(a => a.createdBy === currentUser.id);
  
  // Filter assignments submitted and needing grading
  const submittedAssignments = assignments.filter(a => a.submitted);
  
  // Enrolled students list from user base
  const enrolledStudents = users.filter(u => u.role === "student");

  // Submitting note upload / edit
  const handleNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle || !noteDesc || !noteChapter) {
      alert("Please fill in Note title, chapter, and basic summary.");
      return;
    }

    // Set mockup file size depending on type
    const sizes = { pdf: "1.8 MB", ppt: "4.5 MB", notes: "620 KB", worksheet: "920 KB" };
    const filenames = {
      pdf: `${noteTitle.replace(/\s+/g, "_")}_Notes.pdf`,
      ppt: `${noteTitle.replace(/\s+/g, "_")}_Slides.pptx`,
      notes: `${noteTitle.replace(/\s+/g, "_")}_Summary.txt`,
      worksheet: `${noteTitle.replace(/\s+/g, "_")}_Worksheet.pdf`
    };

    const notePayload = {
      title: noteTitle,
      description: noteDesc,
      fileType: noteType,
      contentType: noteContentType,
      fileName: filenames[noteType],
      fileSize: sizes[noteType],
      grade: noteGrade,
      subjectId: noteSubjectId,
      chapter: noteChapter,
      isCustomContent: true,
      contentMarkdown: noteContent || `## Lecture: ${noteTitle}\nChapter: ${noteChapter}\n\nThis is a custom file created by classroom teachers.\n\n### Summary\n${noteDesc}`,
      divisions: noteDivisions,
      difficulty: noteDifficulty,
      isScheduled: noteIsScheduled,
      scheduleTime: noteIsScheduled ? noteScheduleTime : undefined
    };

    if (editingNoteId) {
      editNote(editingNoteId, notePayload);
      setEditingNoteId(null);
      alert("Note successfully updated!");
    } else {
      addNote(notePayload);
      alert("Note successfully compiled and linked to online library!");
    }

    // Clear states
    setNoteTitle("");
    setNoteDesc("");
    setNoteChapter("");
    setNoteContent("");
    setNoteContentType("notes");
    setNoteDivisions([]);
    setNoteDifficulty("Medium");
    setNoteIsScheduled(false);
    setNoteScheduleTime("");
  };

  // Submitting assignment creation / edit
  const handleAssignmentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignTitle || !assignDesc) {
      alert("Please write an assignment title and description.");
      return;
    }
    
    // Find grade of subject
    const subj = subjects.find(s => s.id === assignSubjId);
    const grade = subj?.grade || "Grade 11";

    const assignPayload = {
      title: assignTitle,
      description: assignDesc,
      dueDate: assignDueDate,
      subjectId: assignSubjId,
      grade,
      points: Number(assignPoints),
      chapter: assignChapter,
      difficulty: assignDifficulty,
      divisions: assignDivisions,
      isScheduled: assignIsScheduled,
      scheduleTime: assignIsScheduled ? assignScheduleTime : undefined
    };

    if (editingAssignId) {
      editAssignment(editingAssignId, assignPayload);
      setEditingAssignId(null);
      alert("Assignment successfully updated!");
    } else {
      createAssignment(assignPayload);
      alert("Assignment successfully published to Student desks!");
    }

    setAssignTitle("");
    setAssignDesc("");
    setAssignChapter("");
    setAssignPoints(50);
    setAssignDifficulty("Medium");
    setAssignDivisions([]);
    setAssignIsScheduled(false);
    setAssignScheduleTime("");
  };

  // Submitting announcement creation / edit
  const handleAnnouncementSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle || !annContent) {
      alert("Please write a bulletin heading and content.");
      return;
    }

    const annPayload = {
      title: annTitle,
      content: annContent,
      subjectId: annSubjId || undefined,
      isPinned: annIsPinned,
      isScheduled: annIsScheduled,
      scheduleTime: annIsScheduled ? annScheduleDate : undefined,
      attachmentName: annAttachName || undefined,
      attachmentType: annAttachName ? "pdf" : undefined,
      divisions: annDivisions
    };

    if (editingAnnId) {
      editAnnouncement(editingAnnId, annPayload);
      setEditingAnnId(null);
      alert("Notice bulletin successfully updated!");
    } else {
      addAnnouncement(annPayload);
      alert("Notice successfully broadcasted across classroom channels!");
    }

    setAnnTitle("");
    setAnnContent("");
    setAnnAttachName("");
    setAnnIsPinned(false);
    setAnnIsScheduled(false);
    setAnnDivisions([]);
    setEditingAnnId(null);
  };

  // Grading execution
  const executeGrading = (id: string) => {
    if (!gradingScore.trim()) {
      alert("Please provide a running grade score (e.g. A, 45/50).");
      return;
    }
    gradeAssignment(id, gradingScore, gradingFeedback);
    setGradingAssignId(null);
    setGradingScore("");
    setGradingFeedback("");
    alert("Student report updated and grades published.");
  };

  const handleUpdateAttendance = (studentId: string) => {
    const studentUser = enrolledStudents.find(s => s.id === studentId);
    if (studentUser && studentUser.studentInfo) {
      const updatedInfo = {
        ...studentUser.studentInfo,
        attendance: Number(attendanceValue)
      };
      updateProfile(studentId, { studentInfo: updatedInfo });
      setAttendanceEditId(null);
    }
  };

  return (
    <div className="space-y-6" id="teacher-dashboard">
      
      {/* BRAND HEADER BANNER */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="h-12 w-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-650 dark:text-indigo-400 flex items-center justify-center">
            <Briefcase className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold bg-indigo-50 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300 px-2 py-0.5 rounded-md uppercase tracking-wider">
                Staff Credentials
              </span>
              <span className="text-[10px] text-slate-400 font-mono">
                {currentUser.teacherInfo?.department || "Science Dept"}
              </span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Staff Console: {currentUser.name}
            </h1>
          </div>
        </div>

        {/* STATS STRIP */}
        <div className="flex flex-wrap gap-4 text-xs font-sans">
          <div className="px-3.5 py-2 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200/50 dark:border-slate-800">
            <span className="text-slate-405 dark:text-slate-500 block font-mono">My Notes</span>
            <span className="text-base font-bold text-slate-800 dark:text-slate-100 font-mono">{teacherNotes.length} files</span>
          </div>
          <div className="px-3.5 py-2 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200/50 dark:border-slate-800">
            <span className="text-slate-405 dark:text-slate-400 block font-mono font-semibold">Unmarked Papers</span>
            <span className="text-base font-bold text-emerald-600 dark:text-emerald-450 font-mono">
              {assignments.filter(a => a.submitted && !a.gradeScore).length} pending
            </span>
          </div>
        </div>
      </div>

      {/* DASHBOARD HORIZONTAL TABS */}
      <div className="flex overflow-x-auto gap-1 border-b border-slate-200 dark:border-slate-800 pb-px" id="teacher-nav-tabs">
        <button
          onClick={() => setActiveTab("notes")}
          className={`px-5 py-3 text-xs font-bold whitespace-nowrap border-b-2 flex items-center gap-2 transition-all cursor-pointer ${activeTab === "notes" ? "border-emerald-600 text-emerald-600 dark:text-emerald-400 font-extrabold" : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-250"}`}
        >
          <UploadCloud className="h-4 w-4" /> Share Study Notes & PDFs
        </button>

        <button
          onClick={() => setActiveTab("assignments")}
          className={`px-5 py-3 text-xs font-bold whitespace-nowrap border-b-2 flex items-center gap-2 transition-all cursor-pointer ${activeTab === "assignments" ? "border-emerald-600 text-emerald-600 dark:text-emerald-400 font-extrabold" : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-250"}`}
        >
          <CheckSquare className="h-4 w-4" /> Homework & Grading
        </button>

        <button
          onClick={() => setActiveTab("announcements")}
          className={`px-5 py-3 text-xs font-bold whitespace-nowrap border-b-2 flex items-center gap-2 transition-all cursor-pointer ${activeTab === "announcements" ? "border-emerald-600 text-emerald-600 dark:text-emerald-400 font-extrabold" : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-250"}`}
        >
          <Megaphone className="h-4 w-4" /> Bulletins & Announcements
        </button>

        <button
          onClick={() => setActiveTab("students")}
          className={`px-5 py-3 text-xs font-bold whitespace-nowrap border-b-2 flex items-center gap-2 transition-all cursor-pointer ${activeTab === "students" ? "border-emerald-600 text-emerald-600 dark:text-emerald-400 font-extrabold" : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-250"}`}
        >
          <Users className="h-4 w-4" /> Student Roster & Roll Call
        </button>
      </div>

      {/* TAB CONTENTS PANEL */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">

        {/* 1. SHARE NOTES & FILES PANEL */}
        {activeTab === "notes" && (
          <>
            {/* Left Upload Form */}
            <div className="xl:col-span-8 bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 p-6 rounded-3xl space-y-4" id="notes-uploader-card">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-emerald-500" />
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Upload New Course Material</h3>
              </div>
              
              <form onSubmit={handleNoteSubmit} className="space-y-4 font-sans text-sm">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                      Subject Directory
                    </label>
                    <select
                      value={noteSubjectId}
                      onChange={(e) => setNoteSubjectId(e.target.value)}
                      className="w-full mt-1.5 px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                    >
                      {subjects.map(s => (
                        <option key={s.id} value={s.id}>{s.name} ({s.grade})</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                      Grade Level Restriction
                    </label>
                    <select
                      value={noteGrade}
                      onChange={(e) => setNoteGrade(e.target.value)}
                      className="w-full mt-1.5 px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                    >
                      <option value="Grade 11">Grade 11</option>
                      <option value="Grade 12">Grade 12</option>
                      <option value="Grade 10">Grade 10</option>
                      <option value="Grade 9">Grade 9</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                      Document / Worksheet Title
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g., Electromagnetic Flux & Induction Laws"
                      value={noteTitle}
                      onChange={(e) => setNoteTitle(e.target.value)}
                      className="w-full mt-1.5 px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                      Format Type
                    </label>
                    <select
                      value={noteType}
                      onChange={(e) => setNoteType(e.target.value as FileType)}
                      className="w-full mt-1.5 px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                    >
                      <option value="pdf">PDF Document File</option>
                      <option value="ppt">PowerPoint Presentation</option>
                      <option value="worksheet">Student Worksheet (PDF)</option>
                      <option value="notes">Text / Markdown summary</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider font-bold text-indigo-600 dark:text-indigo-400">
                      Library Workspace Tab
                    </label>
                    <select
                      value={noteContentType}
                      onChange={(e) => setNoteContentType(e.target.value as any)}
                      className="w-full mt-1.5 px-3 py-2.5 bg-indigo-50/50 dark:bg-slate-950 border border-slate-200 dark:border-indigo-900/60 rounded-xl text-slate-900 dark:text-white font-bold"
                    >
                      <option value="notes">📚 Shared Lecture Notes</option>
                      <option value="question_bank">❓ Question Bank Dataset</option>
                      <option value="past_paper">📄 Past Archives Exam</option>
                      <option value="video">🎥 Classroom Recording</option>
                      <option value="resource">🔗 Core Course Resource</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                      Academic Chapter / Unit Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g., Chapter 7: Electrodynamics"
                      value={noteChapter}
                      onChange={(e) => setNoteChapter(e.target.value)}
                      className="w-full mt-1.5 px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                      Brief Description
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Set of 10 derivation questions with detailed equations..."
                      value={noteDesc}
                      onChange={(e) => setNoteDesc(e.target.value)}
                      className="w-full mt-1.5 px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                {/* Class Division Selection & Tagging */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4.5 bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800 rounded-2xl">
                  <div>
                    <span className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-2">
                      Assign to Divisions
                    </span>
                    <div className="flex gap-3">
                      {["A", "B", "C"].map((div) => {
                        const isSelected = noteDivisions.includes(div);
                        return (
                          <button
                            key={div}
                            type="button"
                            onClick={() => {
                              if (isSelected) {
                                setNoteDivisions(noteDivisions.filter(d => d !== div));
                              } else {
                                setNoteDivisions([...noteDivisions, div]);
                              }
                            }}
                            className={`px-3 py-1.5 rounded-xl border font-bold text-xs cursor-pointer transition-all ${
                              isSelected
                                ? "bg-emerald-600 border-emerald-600 text-white"
                                : "bg-white dark:bg-slate-900 border-slate-200 text-slate-600 hover:bg-slate-50"
                            }`}
                          >
                            Class {div}
                          </button>
                        );
                      })}
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1.5 leading-none">
                      {noteDivisions.length === 0 ? "🌍 All Divisions (Full Grade)" : `Selected: Division ${noteDivisions.sort().join(", ")}`}
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-2">
                      Difficulty Level Tag
                    </label>
                    <select
                      value={noteDifficulty}
                      onChange={(e) => setNoteDifficulty(e.target.value as any)}
                      className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-xl text-xs text-slate-805 dark:text-slate-100"
                    >
                      <option value="Easy">🟢 Easy (Conceptual)</option>
                      <option value="Medium">🟡 Medium (Intermediate Analysis)</option>
                      <option value="Hard">🔴 Hard (Advanced Quantitative)</option>
                    </select>
                  </div>
                </div>

                {/* Future Post Scheduling */}
                <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800 rounded-2xl space-y-3">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={noteIsScheduled}
                      onChange={(e) => setNoteIsScheduled(e.target.checked)}
                      className="h-4 w-4 text-emerald-600 rounded"
                    />
                    <div className="text-left leading-tight">
                      <span className="text-xs font-bold text-slate-705 dark:text-slate-300">Schedule Post (Future Publishing)</span>
                      <p className="text-[10px] text-slate-400 mt-0.5">Release study notes automatically at a set datetime</p>
                    </div>
                  </label>

                  {noteIsScheduled && (
                    <div className="pt-2">
                      <label className="block text-[10px] text-slate-450 uppercase font-mono font-bold mb-1">Specify Publish Datetime</label>
                      <input
                        type="datetime-local"
                        required={noteIsScheduled}
                        value={noteScheduleTime}
                        onChange={(e) => setNoteScheduleTime(e.target.value)}
                        className="p-2 border border-slate-200 bg-white dark:bg-slate-900 rounded-lg text-xs text-slate-800 max-w-sm"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                    Lecture Content / Course notes markdown (Optional)
                  </label>
                  <textarea
                    rows={5}
                    placeholder="## Introduction to Electromagnetic Flux... Type notes text here. Latex equations supported."
                    value={noteContent}
                    onChange={(e) => setNoteContent(e.target.value)}
                    className="w-full mt-1.5 p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white text-xs font-mono"
                  />
                </div>

                <div className="flex gap-2.5">
                  <button
                    type="submit"
                    className="flex-grow py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-xs"
                  >
                    <UploadCloud className="h-4 w-4" /> {editingNoteId ? "💾 Save Document Changes" : "🚀 Compile & Broadcast Course Material"}
                  </button>
                  
                  {editingNoteId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingNoteId(null);
                        setNoteTitle("");
                        setNoteDesc("");
                        setNoteChapter("");
                        setNoteContent("");
                        setNoteDivisions([]);
                        setNoteDifficulty("Medium");
                        setNoteIsScheduled(false);
                        setNoteScheduleTime("");
                      }}
                      className="px-4 py-3 bg-slate-105 bg-slate-102 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* Right Active library stats */}
            <div className="xl:col-span-4 bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 p-6 rounded-3xl space-y-4">
              <h3 className="text-sm font-extrabold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                <BookOpen className="h-4 w-4" /> My Active Shared Files ({teacherNotes.length})
              </h3>

              {teacherNotes.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-xs">
                  No materials uploaded yet. Use the left form to compile notes.
                </div>
              ) : (
                <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
                  {teacherNotes.map(note => {
                    const sub = subjects.find(s => s.id === note.subjectId);
                    return (
                      <div 
                        key={note.id}
                        className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800/80 rounded-xl flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-bold text-slate-905 dark:text-white truncate">
                            {note.title}
                          </p>
                          <div className="flex items-center gap-1.5 mt-0.5 whitespace-nowrap overflow-hidden">
                            <span className="text-[9px] font-mono font-bold bg-slate-200 dark:bg-slate-850 px-1 rounded text-slate-500">
                              {sub?.code || "PHYS"}
                            </span>
                            <span className="text-[10px] text-slate-400 truncate">
                              • {note.chapter}
                            </span>
                          </div>
                          <div className="flex gap-1 mt-1">
                            {note.divisions && note.divisions.map(d => (
                              <span key={d} className="px-1 text-[8px] bg-indigo-50 border text-indigo-600 rounded font-bold font-mono">D-{d}</span>
                            ))}
                            {(!note.divisions || note.divisions.length === 0) && (
                              <span className="px-1 text-[8px] bg-sky-50 text-sky-600 rounded font-normal font-mono">ALL</span>
                            )}
                            <span className={`px-1 text-[8px] rounded font-bold uppercase ${
                              note.difficulty === "Easy" ? "bg-emerald-50 text-emerald-600" : note.difficulty === "Hard" ? "bg-rose-50 text-rose-600" : "bg-amber-50 text-amber-600"
                            }`}>{note.difficulty || "Medium"}</span>
                            {note.isScheduled && (
                              <span className="text-[8px] font-mono bg-amber-100 text-amber-705 px-1 rounded font-bold">⏰ Scheduled</span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={() => {
                              setNoteTitle(note.title);
                              setNoteDesc(note.description);
                              setNoteChapter(note.chapter);
                              setNoteContent(note.contentMarkdown || "");
                              setNoteSubjectId(note.subjectId);
                              setNoteGrade(note.grade);
                              setNoteType(note.fileType);
                              setNoteContentType(note.contentType || "notes");
                              setNoteDivisions(note.divisions || []);
                              setNoteDifficulty((note.difficulty as any) || "Medium");
                              setNoteIsScheduled(!!note.isScheduled);
                              setNoteScheduleTime(note.scheduleTime || "");
                              setEditingNoteId(note.id);
                            }}
                            className="p-1.5 text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/20 rounded-lg transition-colors cursor-pointer text-xs"
                            title="Edit details"
                          >
                            ✏️
                          </button>
                          <button
                            onClick={() => deleteNote(note.id)}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg transition-colors cursor-pointer"
                            title="Delete Note"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
        {/* 2. CREATING ASSIGNMENTS & EVALUATING PAPERS PANEL */}
        {activeTab === "assignments" && (
          <>
            {/* Left Homework publisher form */}
            <div className="xl:col-span-6 bg-white dark:bg-slate-900 border border-slate-200/75 dark:border-slate-800 p-6 rounded-3xl space-y-4">
              <div className="flex items-center gap-1.5 justify-between">
                <div className="flex items-center gap-1.5">
                  <Plus className="h-4 w-4 text-emerald-500" />
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {editingAssignId ? "✏️ Edit Assignment Parameters" : "Publish New Homework"}
                  </h3>
                </div>
                {editingAssignId && (
                  <span className="px-2 py-0.5 bg-amber-100 text-amber-800 text-[10px] font-bold rounded">Edit Mode Active</span>
                )}
              </div>

              <form onSubmit={handleAssignmentSubmit} className="space-y-4 text-sm font-sans">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                      Associated Course / Subject
                    </label>
                    <select
                      value={assignSubjId}
                      onChange={(e) => setAssignSubjId(e.target.value)}
                      className="w-full mt-1.5 px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                    >
                      {subjects.map(s => (
                        <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                      Assignment Unit Chapter
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Chapter 4: Gravity Forces"
                      value={assignChapter}
                      onChange={(e) => setAssignChapter(e.target.value)}
                      className="w-full mt-1.5 px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                    Homework / Assessment Heading
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Thermodynamics Problem Set 4"
                    value={assignTitle}
                    onChange={(e) => setAssignTitle(e.target.value)}
                    className="w-full mt-1.5 px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                      Submission Deadline
                    </label>
                    <input
                      type="date"
                      required
                      value={assignDueDate}
                      onChange={(e) => setAssignDueDate(e.target.value)}
                      className="w-full mt-1.5 px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                      Maximum Mark Scale
                    </label>
                    <input
                      type="number"
                      required
                      value={assignPoints}
                      onChange={(e) => setAssignPoints(Number(e.target.value))}
                      className="w-full mt-1.5 px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white font-mono"
                    />
                  </div>
                </div>

                {/* Class Division Selection & Tagging */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4.5 bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800 rounded-2xl">
                  <div>
                    <span className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-2">
                      Assign to Divisions
                    </span>
                    <div className="flex gap-2">
                      {["A", "B", "C"].map((div) => {
                        const isSelected = assignDivisions.includes(div);
                        return (
                          <button
                            key={div}
                            type="button"
                            onClick={() => {
                              if (isSelected) {
                                setAssignDivisions(assignDivisions.filter(d => d !== div));
                              } else {
                                setAssignDivisions([...assignDivisions, div]);
                              }
                            }}
                            className={`px-3 py-1 bg-white dark:bg-slate-900 border text-xs font-bold rounded-lg cursor-pointer transition-all ${
                              isSelected
                                ? "bg-emerald-600 border-emerald-600 text-white"
                                : "border-slate-200 text-slate-600 hover:bg-slate-50"
                            }`}
                          >
                            Class {div}
                          </button>
                        );
                      })}
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1.5">
                      {assignDivisions.length === 0 ? "🌍 All divisions (Full Grade)" : `Selected: Division ${assignDivisions.sort().join(", ")}`}
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-2">
                      Difficulty Level Tag
                    </label>
                    <select
                      value={assignDifficulty}
                      onChange={(e) => setAssignDifficulty(e.target.value as any)}
                      className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-xl text-xs font-bold text-slate-800"
                    >
                      <option value="Easy">🟢 Easy (Conceptual)</option>
                      <option value="Medium">🟡 Medium (Intermediate Analysis)</option>
                      <option value="Hard">🔴 Hard (Advanced Quantitative)</option>
                    </select>
                  </div>
                </div>

                {/* Future Post Scheduling */}
                <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800 rounded-2xl space-y-3">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={assignIsScheduled}
                      onChange={(e) => setAssignIsScheduled(e.target.checked)}
                      className="h-4 w-4 text-emerald-600 rounded"
                    />
                    <div className="text-left leading-tight">
                      <span className="text-xs font-bold text-slate-705 dark:text-slate-300">Schedule Homework (Future Release)</span>
                      <p className="text-[10px] text-slate-400 mt-0.5">Automate post publication on student calendars later</p>
                    </div>
                  </label>

                  {assignIsScheduled && (
                    <div className="pt-2">
                      <label className="block text-[10px] text-slate-450 uppercase font-mono font-bold mb-1">Specify Publish Datetime</label>
                      <input
                        type="datetime-local"
                        required={assignIsScheduled}
                        value={assignScheduleTime}
                        onChange={(e) => setAssignScheduleTime(e.target.value)}
                        className="p-2 border border-slate-200 bg-white dark:bg-slate-900 rounded-lg text-xs"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                    Detailed Assignment Prompt
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Outline specific assessment targets, questions, word counts & formats expected from students structure..."
                    value={assignDesc}
                    onChange={(e) => setAssignDesc(e.target.value)}
                    className="w-full mt-1.5 p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white text-xs leading-relaxed"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-grow py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs cursor-pointer transition-colors"
                  >
                    {editingAssignId ? "💾 Save Homework Changes" : "🚀 Publish to Student Desks"}
                  </button>

                  {editingAssignId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingAssignId(null);
                        setAssignTitle("");
                        setAssignDesc("");
                        setAssignChapter("");
                        setAssignPoints(50);
                        setAssignDivisions([]);
                        setAssignDifficulty("Medium");
                        setAssignIsScheduled(false);
                        setAssignScheduleTime("");
                      }}
                      className="px-4 py-3 bg-slate-100 dark:bg-slate-850 text-slate-700 dark:text-slate-350 font-bold rounded-xl text-xs cursor-pointer"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* Right Homework submitted desk */}
            <div className="xl:col-span-6 bg-white dark:bg-slate-900 border border-slate-200/75 dark:border-slate-800 p-6 rounded-3xl space-y-6">
              
              {/* Part 1: Individual Submissions stack */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b pb-2 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <CheckSquare className="h-5 w-5 text-indigo-500" />
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">Tracked Student Hand-Ins ({submissions.length})</h3>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-full">
                    {submissions.filter(s => s.status === "Pending").length} Unmarked
                  </span>
                </div>

                {submissions.length === 0 ? (
                  <div className="text-center py-6 bg-slate-50 dark:bg-slate-950 rounded-2xl text-slate-400 text-xs">
                    No active student submissions received in database yet.
                  </div>
                ) : (
                  <div className="space-y-3.5 max-h-[360px] overflow-y-auto pr-1">
                    {submissions.map((subm) => (
                      <div 
                        key={subm.id}
                        className="bg-slate-50 dark:bg-slate-950 border border-slate-250/60 dark:border-slate-850 p-4 rounded-2xl space-y-3"
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-[10px] font-black text-slate-850 dark:text-slate-200">
                                {subm.studentName}
                              </span>
                              <span className="text-[8px] font-mono font-bold bg-indigo-150 bg-indigo-100 text-indigo-705 px-1.5 py-0.5 rounded">
                                Div {subm.division || "A"}
                              </span>
                              {subm.isLate && (
                                <span className="text-[8px] font-mono font-black bg-rose-100 text-rose-700 px-1.5 py-0.5 rounded animate-pulse">
                                  🚨 LATE SUBMISSION
                                </span>
                              )}
                            </div>
                            <h4 className="text-xs font-bold text-slate-500 mt-1">
                              Task: {subm.assignmentTitle}
                            </h4>
                          </div>

                          <span className={`text-[10px] font-mono font-black uppercase px-2 py-0.5 rounded ${
                            subm.status === "Graded" ? "bg-emerald-50 text-emerald-700" : "bg-indigo-50 text-indigo-705"
                          }`}>
                            {subm.status === "Graded" ? `Graded: ${subm.gradeScore}` : "Awaiting Evaluation"}
                          </span>
                        </div>

                        {/* Submitted solution text */}
                        <div className="p-2.5 bg-white dark:bg-slate-900 border border-slate-200/50 rounded-xl leading-relaxed">
                          <p className="text-xs text-slate-700 dark:text-slate-300 italic font-medium">
                            "{subm.submissionText}"
                          </p>
                        </div>

                        {/* Submit grade input form */}
                        {subm.status === "Pending" ? (
                          <div className="p-3 bg-white dark:bg-slate-900 border border-slate-100 rounded-xl space-y-2">
                            <span className="text-[9px] uppercase font-bold text-slate-400">Evaluate Student Work</span>
                            <div className="grid grid-cols-2 gap-2">
                              <input
                                type="text"
                                placeholder="Mark (e.g., 42/50)"
                                id={`rating-score-${subm.id}`}
                                className="p-1.5 border border-slate-200 rounded text-xs bg-slate-50"
                              />
                              <input
                                type="text"
                                placeholder="Review notes..."
                                id={`rating-comment-${subm.id}`}
                                className="p-1.5 border border-slate-200 rounded text-xs bg-slate-50"
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                const scNode = document.getElementById(`rating-score-${subm.id}`) as HTMLInputElement;
                                const coNode = document.getElementById(`rating-comment-${subm.id}`) as HTMLInputElement;
                                const rating = scNode?.value || "N/A";
                                const summary = coNode?.value || "Completed evaluation.";
                                gradeAssignmentTracked(subm.id, rating, summary);
                                alert(`Hand-In graded for ${subm.studentName}: ${rating}!`);
                              }}
                              className="w-full py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition-all"
                            >
                              Confirm Assessment Score
                            </button>
                          </div>
                        ) : (
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 bg-emerald-50/20 p-2 border border-emerald-100 border-dotted rounded-xl">
                            <strong>My Feedback:</strong> "{subm.feedback || 'None provided.'}"
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Part 2: Edit/Delete Active Published Homework */}
              <div className="space-y-4 border-t border-slate-150 pt-5">
                <div className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-emerald-600" />
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">Active Published Assignments ({assignments.length})</h3>
                </div>

                <div className="space-y-2.5 max-h-[240px] overflow-y-auto pr-1">
                  {assignments.map(assign => {
                    const sub = subjects.find(s => s.id === assign.subjectId);
                    return (
                      <div 
                        key={assign.id}
                        className="p-3 bg-slate-50 dark:bg-slate-955 border border-slate-200/50 rounded-xl flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 dark:text-white truncate">{assign.title}</p>
                          <div className="flex items-center gap-1.5 text-[9px] text-slate-400 mt-0.5">
                            <span className="font-bold">{sub?.code || "PHYS"}</span>
                            <span>•</span>
                            <span>Due: {assign.dueDate}</span>
                            <span>•</span>
                            <span>Difficulty: {assign.difficulty || "Medium"}</span>
                          </div>
                          <div className="flex gap-1 mt-1 flex-wrap">
                            {assign.divisions && assign.divisions.map(d => (
                              <span key={d} className="px-1 text-[8px] bg-indigo-50 border text-indigo-600 rounded font-bold">Class {d}</span>
                            ))}
                            {(!assign.divisions || assign.divisions.length === 0) && (
                              <span className="px-1 text-[8px] bg-sky-50 text-sky-600 rounded">Full Grade</span>
                            )}
                            {assign.isScheduled && (
                              <span className="text-[8px] font-mono bg-amber-100 text-amber-705 px-1 rounded font-bold">⏰ Scheduled</span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setAssignTitle(assign.title);
                              setAssignDesc(assign.description);
                              setAssignDueDate(assign.dueDate);
                              setAssignSubjId(assign.subjectId);
                              setAssignPoints(assign.points);
                              setAssignChapter(assign.chapter || "");
                              setAssignDifficulty((assign.difficulty as any) || "Medium");
                              setAssignDivisions(assign.divisions || []);
                              setAssignIsScheduled(!!assign.isScheduled);
                              setAssignScheduleTime(assign.scheduleTime || "");
                              setEditingAssignId(assign.id);
                            }}
                            className="p-1.5 text-amber-600 hover:bg-amber-100 transition-colors rounded-lg text-xs font-bold"
                            title="Edit Assignment"
                          >
                            ✏️
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (confirm("Are you sure you want to delete this homework?")) {
                                deleteAssignment(assign.id);
                                alert("Homework assignment was removed.");
                              }
                            }}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                            title="Delete Assignment"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </>
        )}

                    {/* 3. BROADCAST ANNOUNCEMENTS NOTICE PANEL */}
        {activeTab === "announcements" && (
          <>
            {/* Left Notice creator */}
            <div className="xl:col-span-7 bg-white dark:bg-slate-900 border border-slate-200/75 dark:border-slate-800 p-6 rounded-3xl space-y-4">
              <div className="flex items-center gap-1.5 justify-between">
                <div className="flex items-center gap-1.5">
                  <Megaphone className="h-4 w-4 text-emerald-500" />
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {editingAnnId ? "✏️ Edit Critical Bulletin" : "Broadcast New Classroom Notice"}
                  </h3>
                </div>
                {editingAnnId && (
                  <span className="px-2 py-0.5 bg-amber-100 text-amber-805 text-[10px] font-bold rounded">Edit Active</span>
                )}
              </div>

              <form onSubmit={handleAnnouncementSubmit} className="space-y-4 text-sm font-sans">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                      Subject Scope
                    </label>
                    <select
                      value={annSubjId}
                      onChange={(e) => setAnnSubjId(e.target.value)}
                      className="w-full mt-1.5 px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                    >
                      <option value="">General (School Wide)</option>
                      {subjects.map(s => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                      Include Attachment File (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Homework_Fomulas.pdf"
                      value={annAttachName}
                      onChange={(e) => setAnnAttachName(e.target.value)}
                      className="w-full mt-1.5 px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                    Notice Title
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Chemistry Double Block Scheduled for Lab A"
                    value={annTitle}
                    onChange={(e) => setAnnTitle(e.target.value)}
                    className="w-full mt-1.5 px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                    Broadcasting details
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Describe specific rules, times, shifts, and homework details..."
                    value={annContent}
                    onChange={(e) => setAnnContent(e.target.value)}
                    className="w-full mt-1.5 p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white text-xs leading-relaxed"
                  />
                </div>

                {/* Class Division Multi-choice selectors for notices */}
                <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200/60 rounded-2xl">
                  <span className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-2">Assign Bulletin To Divisions</span>
                  <div className="flex gap-2.5">
                    {["A", "B", "C"].map(div => {
                      const isSelected = annDivisions.includes(div);
                      return (
                        <button
                          key={div}
                          type="button"
                          onClick={() => {
                            if (isSelected) {
                              setAnnDivisions(annDivisions.filter(d => d !== div));
                            } else {
                              setAnnDivisions([...annDivisions, div]);
                            }
                          }}
                          className={`px-3 py-1 bg-white dark:bg-slate-905 border text-xs font-bold rounded-lg cursor-pointer transition-all ${
                            isSelected ? "bg-emerald-600 border-emerald-600 text-white" : "border-slate-200 text-slate-600 hover:bg-slate-55"
                          }`}
                        >
                          Class {div}
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1">
                    {annDivisions.length === 0 ? "🌍 Dispatched School-wide (all classes)" : `Selected scope: Class ${annDivisions.sort().join(", ")}`}
                  </p>
                </div>

                {/* Pinning & Scheduling Switches */}
                <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-2xl">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={annIsPinned}
                      onChange={(e) => setAnnIsPinned(e.target.checked)}
                      className="h-4 w-4 text-emerald-600 rounded"
                    />
                    <div className="text-left">
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-350 flex items-center gap-1">
                        <Pin className="h-3 w-3 fill-emerald-500" /> Pin Important
                      </span>
                      <p className="text-[9px] text-slate-400">Locks notice to top of desk</p>
                    </div>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={annIsScheduled}
                      onChange={(e) => setAnnIsScheduled(e.target.checked)}
                      className="h-4 w-4 text-emerald-600 rounded"
                    />
                    <div className="text-left">
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-350 flex items-center gap-1">
                        <Clock className="h-3 w-3" /> Schedule Notice
                      </span>
                      <p className="text-[9px] text-slate-400">Postpone upload release</p>
                    </div>
                  </label>
                </div>

                {annIsScheduled && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                      Choose Future Release Datetime
                    </label>
                    <input
                      type="datetime-local"
                      required={annIsScheduled}
                      value={annScheduleDate}
                      onChange={(e) => setAnnScheduleDate(e.target.value)}
                      className="w-full mt-1.5 px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-905 dark:text-white font-mono"
                    />
                  </div>
                )}

                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-grow py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs cursor-pointer transition-colors"
                  >
                    {editingAnnId ? "💾 Save Changes" : "Broadcast Bulletin Immediately"}
                  </button>
                  {editingAnnId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingAnnId(null);
                        setAnnTitle("");
                        setAnnContent("");
                        setAnnAttachName("");
                        setAnnIsPinned(false);
                        setAnnIsScheduled(false);
                        setAnnDivisions([]);
                      }}
                      className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-705 font-bold rounded-xl text-xs cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* Right bulletin history list */}
            <div className="xl:col-span-12 xl:col-span-5 bg-white dark:bg-slate-900 border border-slate-200/75 dark:border-slate-800 p-6 rounded-3xl space-y-4">
              <h3 className="text-sm font-extrabold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                <Megaphone className="h-4 w-4" /> Bulletins I've Dispatched ({teacherAnnouncements.length})
              </h3>

              {teacherAnnouncements.length === 0 ? (
                <text className="block text-center text-slate-400 text-xs py-10">
                  No bulletins sent. Broadcast notices using the left manager.
                </text>
              ) : (
                <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                  {teacherAnnouncements.map((ann) => (
                    <div 
                      key={ann.id}
                      className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200/40 rounded-xl relative flex justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900 dark:text-white truncate">
                          {ann.title}
                        </p>
                        <p className="text-[10px] text-slate-450 mt-1">
                          Posted: {new Date(ann.createdAt).toLocaleDateString()} {ann.isPinned && "• 📌 Pinned"}
                        </p>
                        <div className="flex items-center gap-1.5 mt-1">
                          {ann.divisions && ann.divisions.map(d => (
                            <span key={d} className="px-1 text-[8px] bg-indigo-50 border border-indigo-200 text-indigo-700 rounded font-bold">Class {d}</span>
                          ))}
                          {(!ann.divisions || ann.divisions.length === 0) && (
                            <span className="px-1 text-[8px] bg-sky-50 text-sky-600 rounded">Full Grade</span>
                          )}
                          {ann.isScheduled && (
                            <span className="text-[8px] font-mono bg-amber-100 text-amber-705 px-1 rounded font-bold">⏰ Scheduled</span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => {
                            setAnnTitle(ann.title);
                            setAnnContent(ann.content);
                            setAnnSubjId(ann.subjectId || "");
                            setAnnAttachName(ann.attachmentName || "");
                            setAnnIsPinned(!!ann.isPinned);
                            setAnnIsScheduled(!!ann.isScheduled);
                            setAnnScheduleDate(ann.scheduleTime || "2026-06-25T09:00");
                            setAnnDivisions(ann.divisions || []);
                            setEditingAnnId(ann.id);
                          }}
                          className="p-1.5 text-amber-600 hover:bg-amber-50 rounded-lg text-xs"
                          title="Edit bulletin"
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() => deleteAnnouncement(ann.id)}
                          className="text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 p-1.5 rounded-lg"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {/* 4. ROSTER & ATTENDANCE PANEL */}
        {activeTab === "students" && (
          <div className="xl:col-span-12 bg-white dark:bg-slate-900 border border-slate-200/75 dark:border-slate-800 p-6 rounded-3xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Users className="h-5 w-5 text-emerald-500" />
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Active Class Enrolled Students</h3>
              </div>
              <span className="text-[11px] bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md font-mono text-slate-500">
                Grade 11 Database
              </span>
            </div>

            <div className="overflow-x-auto" id="students-roster-table">
              <table className="w-full text-left border-collapse text-xs font-sans">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-extrabold uppercase tracking-wider text-[10px]">
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Roll Number</th>
                    <th className="py-3 px-4">Subj Level</th>
                    <th className="py-3 px-4">Academic GPA</th>
                    <th className="py-3 px-4">Attendance Rate</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                  {enrolledStudents.map((student) => {
                    const info = student.studentInfo;
                    const isEditing = attendanceEditId === student.id;

                    return (
                      <tr key={student.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/20 text-slate-700 dark:text-slate-300">
                        <td className="py-3.5 px-4 flex items-center gap-3">
                          <img
                            src={student.avatar}
                            alt={student.name}
                            className="h-8 w-8 rounded-full border border-slate-100 shrink-0"
                          />
                          <div>
                            <p className="font-bold text-slate-950 dark:text-white">{student.name}</p>
                            <p className="text-[10px] text-slate-400 font-mono">{student.email}</p>
                          </div>
                        </td>

                        <td className="py-3.5 px-4 font-mono font-semibold text-slate-900 dark:text-slate-350">
                          {info?.rollNumber || "EH-2026-N/A"}
                        </td>

                        <td className="py-3.5 px-4">
                          <span className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold px-2 py-0.5 rounded text-[10px]">
                            {info?.grade || "Grade 11"}
                          </span>
                        </td>

                        <td className="py-3.5 px-4 font-mono font-bold text-slate-950 dark:text-slate-100">
                          {info?.gpa.toFixed(2) || "4.00"}
                        </td>

                        <td className="py-3.5 px-4 font-mono">
                          {isEditing ? (
                            <div className="flex items-center gap-1.5" id="attendance-editor-unit">
                              <input
                                type="number"
                                step="0.1"
                                value={attendanceValue}
                                onChange={(e) => setAttendanceValue(Number(e.target.value))}
                                className="w-16 p-1 bg-slate-100 rounded border border-slate-300 font-bold"
                              />
                              <button
                                onClick={() => handleUpdateAttendance(student.id)}
                                className="p-1 bg-emerald-600 text-white rounded hover:bg-emerald-700 cursor-pointer"
                                title="Save"
                              >
                                <Check className="h-3 w-3" />
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5">
                              <span className={`font-bold ${info && info.attendance < 85 ? "text-rose-600" : "text-slate-900 dark:text-slate-100"}`}>
                                {info?.attendance || 100}%
                              </span>
                              {info && info.attendance < 90 && (
                                <AlertCircle className="h-3.5 w-3.5 text-amber-500" title="Attendance warning" />
                              )}
                            </div>
                          )}
                        </td>

                        <td className="py-3.5 px-4 text-right">
                          <button
                            onClick={() => {
                              setAttendanceEditId(student.id);
                              setAttendanceValue(info?.attendance || 90);
                            }}
                            className="text-xs text-indigo-600 dark:text-indigo-400 font-bold hover:underline cursor-pointer"
                          >
                            Update Attendance
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
