import React, { useState, useMemo } from "react";
import { useApp } from "../AppContext";
import { 
  FileText, 
  CheckCircle, 
  Clock, 
  MessageSquare, 
  ChevronDown, 
  ChevronUp, 
  Search, 
  Check, 
  Inbox, 
  Award 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export const AssignmentsView: React.FC = () => {
  const { 
    currentUser, 
    assignments, 
    subjects, 
    submitAssignment, 
    triggerMessengerRedirect,
    triggerPushSimulation
  } = useApp();

  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"pending" | "completed">("pending");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [submissionId, setSubmissionId] = useState<string | null>(null);
  const [solutionText, setSolutionText] = useState("");

  if (!currentUser) return null;
  const isStudent = currentUser.role === "student";
  const studentDivision = currentUser.studentInfo?.division || "A";

  // Filter assignments based on division
  const eligibleAssignments = useMemo(() => {
    return assignments.filter(a => {
      // If student, filter by division
      if (isStudent && a.divisions && a.divisions.length > 0) {
        return a.divisions.includes(studentDivision);
      }
      return true;
    });
  }, [assignments, isStudent, studentDivision]);

  // Split pending and completed
  const pendingAssignments = useMemo(() => {
    return eligibleAssignments.filter(a => !a.submitted && (searchQuery.trim() === "" || a.title.toLowerCase().includes(searchQuery.toLowerCase()) || a.chapter.toLowerCase().includes(searchQuery.toLowerCase())));
  }, [eligibleAssignments, searchQuery]);

  const completedAssignments = useMemo(() => {
    return eligibleAssignments.filter(a => a.submitted && (searchQuery.trim() === "" || a.title.toLowerCase().includes(searchQuery.toLowerCase()) || a.chapter.toLowerCase().includes(searchQuery.toLowerCase())));
  }, [eligibleAssignments, searchQuery]);

  const activeList = activeTab === "pending" ? pendingAssignments : completedAssignments;

  const handleHandIn = (id: string) => {
    if (!solutionText.trim()) {
      triggerPushSimulation("⚠️ Missing Submission Details", "Please write down your homework coordinates or explanation first!");
      return;
    }
    submitAssignment(id, solutionText);
    setSolutionText("");
    setSubmissionId(null);
    triggerPushSimulation("🎉 Homework Submitted", "Your assignment solution has been uploaded securely!");
  };

  return (
    <div className="space-y-6 text-left font-sans" id="assignments-workspace">
      {/* HEADER ROW */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <span className="text-[10px] font-mono font-bold bg-rose-50 dark:bg-rose-950/45 text-rose-700 dark:text-rose-450 px-2.5 py-1 rounded-md uppercase tracking-wider">
            Academic Planner
          </span>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white mt-1.5 tracking-tight leading-none">
            Homework & Assignments
          </h1>
        </div>

        {/* Mini tabs selector */}
        <div className="flex bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200/40 dark:border-slate-850 self-start">
          <button
            onClick={() => {
              setActiveTab("pending");
              setExpandedId(null);
            }}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              activeTab === "pending"
                ? "bg-white dark:bg-slate-900 text-indigo-650 dark:text-indigo-400 shadow-sm"
                : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-250"
            }`}
          >
            Pending ({pendingAssignments.length})
          </button>
          <button
            onClick={() => {
              setActiveTab("completed");
              setExpandedId(null);
            }}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              activeTab === "completed"
                ? "bg-white dark:bg-slate-900 text-indigo-650 dark:text-indigo-400 shadow-sm"
                : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-250"
            }`}
          >
            Completed ({completedAssignments.length})
          </button>
        </div>
      </div>

      {/* UNIVERSAL SEARCH BAR FOR NO NAVIGATION COMPLEXITY */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
        <input
          type="text"
          placeholder="Search for assignment topic, sheet or unit description..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs text-slate-900 dark:text-white focus:ring-1 focus:ring-indigo-500 focus:outline-hidden font-sans placeholder-slate-400 shadow-xs"
        />
      </div>

      {/* BODY CONTENT LIST */}
      {activeList.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center space-y-3">
          <Inbox className="h-10 w-10 text-slate-300 dark:text-slate-700 mx-auto stroke-[1.5]" />
          <div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">No Assignments Found</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              {searchQuery.trim() !== "" 
                ? "No items match your active search filter. Clear or update your query." 
                : activeTab === "pending" 
                  ? "Great job! All outstanding assignments are fully submitted. High stars earned."
                  : "No historic completed assignments found."}
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {activeList.map((assign) => {
              const subObj = subjects.find(s => s.id === assign.subjectId);
              const isExpanded = expandedId === assign.id;
              const isResponding = submissionId === assign.id;

              return (
                <motion.div
                  key={assign.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-4.5 transition-all shadow-xs"
                >
                  {/* COMPACT TRIGGER ZONE */}
                  <div 
                    onClick={() => setExpandedId(isExpanded ? null : assign.id)}
                    className="flex items-center justify-between gap-4 cursor-pointer group select-none text-left"
                  >
                    <div className="min-w-0 flex-grow">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold tracking-tight uppercase ${
                          subObj?.color === "indigo" ? "bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-400" :
                          subObj?.color === "emerald" ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400" :
                          subObj?.color === "purple" ? "bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-400" :
                          subObj?.color === "rose" ? "bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-400" :
                          "bg-amber-100 dark:bg-amber-955 text-amber-900 dark:text-amber-300"
                        }`}>
                          {subObj?.name || "General"}
                        </span>
                        <span className="text-[10px] font-mono font-semibold text-slate-400">
                          {assign.chapter}
                        </span>
                      </div>
                      <h3 className="text-sm font-black text-slate-805 dark:text-slate-100 mt-2 group-hover:text-indigo-650 dark:group-hover:text-indigo-400 transition-colors">
                        {assign.title}
                      </h3>
                      <div className="flex items-center gap-3 mt-1.5 text-[11px] font-mono text-slate-450 dark:text-slate-500">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3 text-slate-400 shrink-0" />
                          Due: <strong className={activeTab === "pending" ? "text-rose-600 dark:text-rose-400" : "text-emerald-600"}>{assign.dueDate}</strong>
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1 text-slate-500">
                          <Award className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
                          Weight: <strong className="text-slate-800 dark:text-slate-200">{assign.points} Marks</strong>
                        </span>
                      </div>
                    </div>

                    <div className="text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-350 transition-colors">
                      {isExpanded ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                    </div>
                  </div>

                  {/* PROGRESSIVE DISCLOSURE COLLAPSE PANEL */}
                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="border-t border-slate-100 dark:border-slate-800/60 mt-4 pt-4 space-y-4 text-left"
                    >
                      <div className="space-y-1">
                        <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">Assignment Criteria & Tasks</h4>
                        <p className="text-xs text-slate-650 dark:text-slate-400 leading-relaxed max-w-2xl">
                          {assign.description}
                        </p>
                      </div>

                      {/* Submitted status logs if historic completed */}
                      {assign.submitted && (
                        <div className="bg-emerald-50/50 dark:bg-emerald-950/10 border border-emerald-150 dark:border-emerald-950/30 p-3 rounded-xl flex items-center gap-2">
                          <CheckCircle className="h-4.5 w-4.5 text-emerald-500 shrink-0" />
                          <div className="text-[11px] leading-tight text-emerald-805 dark:text-emerald-305">
                            <span className="font-bold">Homework turned in on: {assign.submittedAt || "Recently"}</span>
                            {assign.gradeResult && (
                              <p className="mt-1 font-mono text-slate-500 dark:text-slate-400">
                                Exam Grading: <strong className="text-emerald-600">{assign.gradeResult}</strong> • Feedback: {assign.feedback || "Splendid submission paper."}
                              </p>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Solve interactive forms */}
                      {!assign.submitted && isStudent && (
                        <div className="space-y-3 pt-1">
                          {isResponding ? (
                            <div className="space-y-2" id="solve-assignment-box">
                              <label className="block text-[10px] font-bold text-slate-400 uppercase">Write Your Submission Paper / Solutions</label>
                              <textarea
                                rows={3}
                                value={solutionText}
                                onChange={(e) => setSolutionText(e.target.value)}
                                placeholder="Paste your answers, notebook notes, formula derivations or Google Doc file link here..."
                                className="w-full p-3 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white focus:ring-1 focus:ring-indigo-500 focus:outline-hidden"
                              />
                              <div className="flex justify-end gap-2 text-xs">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSolutionText("");
                                    setSubmissionId(null);
                                  }}
                                  className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-850 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold rounded-xl"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleHandIn(assign.id)}
                                  className="px-4 py-1.5 bg-indigo-650 hover:bg-indigo-700 text-white font-bold rounded-xl cursor-pointer shadow-sm"
                                >
                                  Hand In Answers
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex flex-col sm:flex-row gap-2">
                              <button
                                onClick={() => {
                                  setSubmissionId(assign.id);
                                  setSolutionText("");
                                }}
                                className="flex-1 py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer text-center"
                              >
                                Solve and Hand In Paper
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  triggerMessengerRedirect(
                                    assign.subjectId || "subj-phys",
                                    `Hello! I am preparing my answers for "${assign.title}". Could I get high-level assistance or general checkpoints to verify?`
                                  );
                                  // Switch view dynamically via custom click
                                  const navBtn = document.getElementById("sidebar-messenger");
                                  if (navBtn) navBtn.click();
                                }}
                                className="px-4 py-2.5 bg-teal-50 dark:bg-teal-950/20 text-teal-700 dark:text-teal-400 border border-teal-200 dark:border-teal-900/40 hover:bg-teal-100/80 dark:hover:bg-teal-900/30 text-xs font-extrabold rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                              >
                                <MessageSquare className="h-4 w-4" />
                                Ask Teacher
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </motion.div>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};
