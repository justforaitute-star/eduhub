import React, { useState } from "react";
import { useApp } from "../AppContext";
import { 
  Megaphone, 
  Pin, 
  CheckCircle2, 
  ThumbsUp, 
  Smile, 
  Clock, 
  Paperclip, 
  Check, 
  Award,
  AlertCircle
} from "lucide-react";

export const AnnouncementsHub: React.FC = () => {
  const { 
    currentUser, 
    announcements, 
    subjects, 
    addReaction, 
    readAnnouncements, 
    markAnnouncementAsRead 
  } = useApp();

  const [activeFilter, setActiveFilter] = useState<"all" | "unread" | "pinned">("all");

  if (!currentUser) return null;

  // Filter list depending on current active selectors
  const filteredAnnouncements = announcements.filter((ann) => {
    const isRead = readAnnouncements.includes(ann.id);
    const matchRead = activeFilter === "all" || (activeFilter === "unread" && !isRead);
    const matchPinned = activeFilter !== "pinned" || ann.isPinned;
    return matchRead && matchPinned;
  });

  const handleMarkRead = (id: string) => {
    markAnnouncementAsRead(id);
  };

  // Emojis list to react with
  const EMOJI_OPTIONS = ["👍", "❤️", "🙏", "🔥", "😮"];

  return (
    <div className="space-y-6" id="announcements-workspace">
      
      {/* BRAND NOTICE HEADER */}
      <div>
        <h1 className="text-2xl font-black text-slate-950 dark:text-white tracking-tight flex items-center gap-2">
          <Megaphone className="h-6 w-6 text-indigo-500" /> School Notice Broadcast
        </h1>
        <p className="text-xs text-slate-450 mt-1">
          Review critical term timetables, sports announcements, double periods, lab requirements, and academic updates.
        </p>
      </div>

      {/* FILTER BUTTONS */}
      <div className="flex bg-slate-100 dark:bg-slate-950/80 p-1 rounded-xl self-start max-w-xs" id="bulletin-filter-tabs">
        <button
          onClick={() => setActiveFilter("all")}
          className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${activeFilter === "all" ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs" : "text-slate-500"}`}
        >
          All Notices
        </button>
        <button
          onClick={() => setActiveFilter("unread")}
          className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${activeFilter === "unread" ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs" : "text-slate-500"}`}
        >
          Unread
        </button>
        <button
          onClick={() => setActiveFilter("pinned")}
          className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${activeFilter === "pinned" ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs" : "text-slate-500"}`}
        >
          📌 Pinned
        </button>
      </div>

      {/* ANNOUNCEMENT LISTING */}
      <div className="space-y-4" id="bulletins-feed-list">
        {filteredAnnouncements.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-12 text-center rounded-3xl text-slate-450 text-xs">
            No bulletin notices matching this category. All clear!
          </div>
        ) : (
          filteredAnnouncements.map((ann) => {
            const hasReviewed = readAnnouncements.includes(ann.id);
            const courseObj = subjects.find(s => s.id === ann.subjectId);
            
            return (
              <div 
                key={ann.id}
                className={`bg-white dark:bg-slate-900 border p-5 rounded-3xl space-y-3 relative transition-all ${
                  ann.isPinned 
                    ? "border-emerald-300 dark:border-emerald-950 shadow-xs ring-4 ring-emerald-500/5" 
                    : "border-slate-200/60 dark:border-slate-805"
                } ${hasReviewed ? "opacity-75" : "opacity-100"}`}
              >
                {/* Pinned visual flag */}
                {ann.isPinned && (
                  <div className="absolute top-5 right-5 flex items-center gap-1 text-[10px] font-extrabold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded">
                    <Pin className="h-3 w-3 fill-emerald-500 rotate-45" /> Essential Alert
                  </div>
                )}

                {/* Author Info */}
                <div className="flex items-center gap-3 text-left">
                  <div className="h-9 w-9 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-450 rounded-full flex items-center justify-center font-black text-sm">
                    {ann.createdByName.charAt(0)}
                  </div>
                  <div>
                    <h4 className="text-sm font-extrabold text-slate-900 dark:text-white leading-tight">
                      {ann.createdByName}
                    </h4>
                    <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                      {courseObj ? `Course Instructor: ${courseObj.name}` : "School Directorate"} • {new Date(ann.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {/* Notice text heading & content */}
                <div className="space-y-1.5 text-left">
                  <h3 className="text-base font-black text-slate-900 dark:text-white pr-28 leading-snug">
                    {ann.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-350 leading-relaxed font-sans">
                    {ann.content}
                  </p>
                </div>

                {/* Attachment file */}
                {ann.attachmentName && (
                  <div className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 rounded-2xl flex items-center gap-2 text-xs">
                    <Paperclip className="h-3.5 w-3.5 text-slate-400" />
                    <span className="font-bold text-slate-700 dark:text-slate-350 grow">Attached Outline: {ann.attachmentName}</span>
                    <span className="text-[10px] font-mono text-slate-400">Preview Attachment</span>
                  </div>
                )}

                {/* Interactions Row: Reaction Emojis & Mark as Read checkbox */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                  
                  {/* Reaction list */}
                  <div className="flex items-center gap-1.5">
                    {EMOJI_OPTIONS.map((emoji) => {
                      const usersReacted = Object.entries(ann.reactions)
                        .filter(([_, v]) => v === emoji)
                        .map(([uid, _]) => uid);
                      const active = usersReacted.includes(currentUser.id);

                      return (
                        <button
                          key={emoji}
                          onClick={() => addReaction(ann.id, emoji)}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                            active 
                              ? "bg-indigo-50 dark:bg-indigo-950 text-indigo-650" 
                              : "bg-slate-50 dark:bg-slate-950 text-slate-500 hover:bg-slate-105"
                          }`}
                        >
                          <span>{emoji}</span>
                          {usersReacted.length > 0 && (
                            <span className="font-mono bg-slate-200/50 dark:bg-slate-850 text-[10px] px-1 rounded-sm">
                              {usersReacted.length}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Mark as Reviewed checklist */}
                  <div className="flex items-center gap-2 self-end sm:self-auto font-sans">
                    {hasReviewed ? (
                      <span className="text-[11px] font-bold text-slate-450 dark:text-slate-500 flex items-center gap-1 leading-none bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 rounded-xl border border-slate-100 dark:border-slate-850">
                        <Check className="h-4 w-4 text-emerald-500" /> Completed Bulletin Review
                      </span>
                    ) : (
                      <button
                        onClick={() => handleMarkRead(ann.id)}
                        className="px-3.5 py-1.5 bg-slate-900 text-white rounded-xl text-[11px] font-bold flex items-center gap-1 hover:bg-slate-800 dark:bg-slate-800 transition-colors cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Mark Notice As Read
                      </button>
                    )}
                  </div>

                </div>

              </div>
            );
          })
        )}
      </div>

    </div>
  );
};
