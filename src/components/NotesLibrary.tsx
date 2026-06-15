import React, { useState, useMemo } from "react";
import { useApp } from "../AppContext";
import { 
  Search, 
  BookOpen, 
  Bookmark, 
  Download, 
  ArrowLeft, 
  Clock, 
  FileText, 
  Layers, 
  FolderClosed, 
  Sparkles,
  Award,
  BookMarked,
  MessageSquare
} from "lucide-react";
import { Note } from "../types";

interface NotesLibraryProps {
  onSelectNoteInline?: (note: Note) => void;
}

export const NotesLibrary: React.FC<NotesLibraryProps> = () => {
  const { notes, subjects, bookmarks, toggleBookmark, currentUser, triggerMessengerRedirect } = useApp();

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGrade, setSelectedGrade] = useState<string>("all");
  const [selectedSubject, setSelectedSubject] = useState<string>("all");
  const [selectedFileType, setSelectedFileType] = useState<string>("all");
  
  // Active reading modal / panel note
  const [readingNote, setReadingNote] = useState<Note | null>(null);
  
  // Custom download state helper
  const [downloadingNoteId, setDownloadingNoteId] = useState<string | null>(null);

  // Filter notes array
  const filteredNotes = useMemo(() => {
    return notes.filter((note) => {
      const matchQuery = 
        note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        note.chapter.toLowerCase().includes(searchQuery.toLowerCase()) ||
        note.description.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchGrade = selectedGrade === "all" || note.grade === selectedGrade;
      const matchSubject = selectedSubject === "all" || note.subjectId === selectedSubject;
      const matchType = selectedFileType === "all" || note.fileType === selectedFileType;

      return matchQuery && matchGrade && matchSubject && matchType;
    });
  }, [notes, searchQuery, selectedGrade, selectedSubject, selectedFileType]);

  // Handle mock download
  const handleDownloadTrigger = (note: Note) => {
    setDownloadingNoteId(note.id);
    setTimeout(() => {
      setDownloadingNoteId(null);
      // Trigger a raw browser download challenge if text
      const blob = new Blob([note.contentMarkdown || note.description], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = note.fileName;
      link.click();
      URL.revokeObjectURL(url);
    }, 1800);
  };

  return (
    <div className="space-y-6" id="notes-library-workspace">
      
      {readingNote ? (
        /* INTERACTIVE INLINE NOTE READER SLATE */
        <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 rounded-3xl p-6 md:p-8 space-y-5" id="note-reader-canvas">
          
          {/* Back to list Row */}
          <div className="flex items-center justify-between border-b border-slate-105 dark:border-slate-800 pb-4">
            <button 
              onClick={() => setReadingNote(null)}
              className="text-xs font-bold text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" /> Exit Lecture Reader
            </button>

            <div className="flex items-center gap-1.5">
              {/* Bookmark state */}
              <button
                onClick={() => toggleBookmark(readingNote.id)}
                className={`p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer ${bookmarks.includes(readingNote.id) ? "text-amber-500" : "text-slate-450"}`}
              >
                <Bookmark className={`h-5 w-5 ${bookmarks.includes(readingNote.id) ? "fill-amber-500" : ""}`} />
              </button>

              {/* Ask About This Trigger */}
              <button
                onClick={() => {
                  triggerMessengerRedirect(
                    readingNote.subjectId || "sub-phys", 
                    `Hello, I would like to ask a question regarding notes sheet: "${readingNote.title}" ...`
                  );
                }}
                className="px-4 py-2 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-black rounded-xl text-xs flex items-center gap-1.5 cursor-pointer transition-colors shadow-sm"
              >
                <MessageSquare className="h-4 w-4" /> Ask About This
              </button>

              {/* Download state */}
              <button
                onClick={() => handleDownloadTrigger(readingNote)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                {downloadingNoteId === readingNote.id ? (
                  <span className="flex items-center gap-1">
                    ⚡ Preparing Sync...
                  </span>
                ) : (
                  <>
                    <Download className="h-4 w-4" /> Get File ({readingNote.fileSize})
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Heading parameters */}
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2 text-[10px] font-mono font-extrabold uppercase tracking-widest text-slate-400">
              <span className="bg-indigo-50 text-indigo-750 dark:bg-indigo-950 dark:text-indigo-300 px-2 py-0.5 rounded">
                {subjects.find(s => s.id === readingNote.subjectId)?.name || "Classroom"}
              </span>
              <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                {readingNote.grade}
              </span>
              <span className="bg-purple-100 text-purple-750 dark:bg-purple-950 dark:text-purple-300 px-2 py-0.5 rounded">
                Type: {readingNote.fileType.toUpperCase()}
              </span>
            </div>

            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-950 dark:text-white leading-tight">
              {readingNote.title}
            </h1>
            
            <p className="text-xs text-slate-400 font-mono">
              Unit: {readingNote.chapter} • Compiled by {readingNote.createdByName} on {readingNote.date}
            </p>
          </div>

          {/* Document Content Box */}
          <div className="p-6 bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-800 rounded-2xl max-w-4xl prose dark:prose-invert prose-slate">
            {readingNote.contentMarkdown ? (
              <div className="whitespace-pre-line text-sm leading-relaxed text-slate-705 dark:text-slate-300 font-sans" id="note-body-text">
                {readingNote.contentMarkdown}
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-slate-650 dark:text-slate-350 italic">
                  No online manuscript is available. However, this is a ready-to-use '{readingNote.fileType.toUpperCase()}' file titled '{readingNote.fileName}' which you can fetch locally.
                </p>
                <div className="p-4 bg-white dark:bg-slate-900 border border-indigo-200/50 rounded-xl flex items-center gap-3">
                  <FileText className="h-8 w-8 text-indigo-600" />
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">{readingNote.fileName}</p>
                    <p className="text-[10px] text-slate-400 font-mono">Doc Size: {readingNote.fileSize} • Click 'Get File' above to download.</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* CORE DIRECTORY SHEETS LIST */
        <div className="space-y-6" id="notes-directory-panel">
          
          {/* Header Title strip */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-black text-slate-950 dark:text-white tracking-tight flex items-center gap-2">
                <BookOpen className="h-6 w-6 text-indigo-500" /> Lesson Materials Library
              </h1>
              <p className="text-xs text-slate-450 mt-1">
                Access official PDFs, lecture outlines, math worksheets, and presentation files uploaded by your class instructors.
              </p>
            </div>
          </div>

          {/* SEARCH AND FILTER BENTO CONTROL SECTION */}
          <div className="bg-white dark:bg-slate-905 border border-slate-205 dark:border-slate-800 p-5 rounded-3xl space-y-4" id="filters-container">
            {/* Elastic Search input */}
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-slate-400" />
              <input
                type="text"
                placeholder="Elastic Search notes by title, unit chapters, or keywords..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs focus:outline-hidden text-slate-900 dark:text-white"
                id="search-notes-input"
              />
            </div>

            {/* Select Dropdowns */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400">Filter Grade</label>
                <select
                  value={selectedGrade}
                  onChange={(e) => setSelectedGrade(e.target.value)}
                  className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs"
                >
                  <option value="all">All Grades Combined</option>
                  <option value="Grade 11">Grade 11 (Junior)</option>
                  <option value="Grade 12">Grade 12 (Senior)</option>
                  <option value="Grade 10">Grade 10 (Sophomore)</option>
                  <option value="Grade 9">Grade 9 (Freshman)</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400">Filter Subject</label>
                <select
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold"
                >
                  <option value="all">All Courses</option>
                  {subjects.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400">Filter File Type</label>
                <select
                  value={selectedFileType}
                  onChange={(e) => setSelectedFileType(e.target.value)}
                  className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs"
                >
                  <option value="all">All File Formats</option>
                  <option value="pdf">PDF Document</option>
                  <option value="ppt">PowerPoint Slides</option>
                  <option value="worksheet">Student Worksheets</option>
                  <option value="notes">Text summaries</option>
                </select>
              </div>
            </div>
          </div>

          {/* NOTES GRID DISPLAY */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="notes-grid">
            {filteredNotes.length === 0 ? (
              <div className="col-span-1 md:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-12 text-center rounded-3xl space-y-2">
                <FolderClosed className="h-10 w-10 text-slate-400 mx-auto" />
                <p className="text-sm font-bold text-slate-700 dark:text-white">No materials match your query.</p>
                <p className="text-xs text-slate-450">Try broadening your subject filter or typing other terms.</p>
              </div>
            ) : (
              filteredNotes.map((note) => {
                const isSaved = bookmarks.includes(note.id);
                const subObj = subjects.find(s => s.id === note.subjectId);

                return (
                  <div 
                    key={note.id}
                    className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-805 p-5 rounded-3xl flex flex-col justify-between hover:shadow-lg hover:-translate-y-0.5 transition-all relative"
                  >
                    
                    {isSaved && (
                      <div className="absolute top-4 right-4 text-amber-500" title="Bookmarked">
                        <BookMarked className="h-4.5 w-4.5 fill-amber-500" />
                      </div>
                    )}

                    <div className="space-y-2 text-left">
                      <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider ${
                        subObj?.color === "indigo" ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300" :
                        subObj?.color === "emerald" ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300" :
                        "bg-purple-50 text-purple-700 dark:bg-purple-950 dark:text-purple-300"
                      }`}>
                        {subObj?.name || "General"}
                      </span>

                      <h4 className="text-base font-extrabold text-slate-900 dark:text-white pr-6 leading-tight">
                        {note.title}
                      </h4>

                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                        {note.description}
                      </p>

                      <div className="flex items-center gap-3.5 text-[10px] font-mono text-slate-400 pt-2">
                        <span className="flex items-center gap-1 font-semibold text-slate-450">
                          <Layers className="h-3.5 w-3.5 text-slate-350" /> {note.chapter}
                        </span>
                        <span>•</span>
                        <span>{note.fileSize} / {note.fileType.toUpperCase()}</span>
                      </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="flex items-center justify-between mt-5 pt-3 border-t border-slate-100 dark:border-slate-800">
                      <button
                        onClick={() => toggleBookmark(note.id)}
                        className={`text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer ${isSaved ? "text-amber-550" : "text-slate-450 hover:text-slate-800"}`}
                      >
                        <Bookmark className={`h-3.5 w-3.5 ${isSaved ? "fill-amber-500" : ""}`} /> 
                        {isSaved ? "Saved" : "Save"}
                      </button>

                      <div className="flex gap-1.5">
                        <button
                          onClick={() => handleDownloadTrigger(note)}
                          className="p-2.5 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 rounded-xl cursor-pointer"
                          title="Download Note File"
                        >
                          {downloadingNoteId === note.id ? (
                            <span className="animate-spin text-xs">🌀</span>
                          ) : (
                            <Download className="h-3.5 w-3.5" />
                          )}
                        </button>

                        <button
                          onClick={() => setReadingNote(note)}
                          className="px-4 py-2 bg-slate-900 hover:bg-slate-805 dark:bg-slate-800 dark:hover:bg-slate-750 text-white rounded-xl text-xs font-bold cursor-pointer"
                        >
                          View Note
                        </button>
                      </div>
                    </div>

                  </div>
                );
              })
            )}
          </div>

        </div>
      )}
    </div>
  );
};
