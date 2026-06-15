import React from "react";
import { useApp } from "../AppContext";
import { 
  Users, 
  TrendingUp, 
  Calendar, 
  Clock, 
  GraduationCap, 
  Award, 
  CheckCircle,
  AlertCircle,
  FileCheck,
  Megaphone,
  BookOpen
} from "lucide-react";

export const ParentDashboard: React.FC = () => {
  const { currentUser, users, assignments, subjects, announcements } = useApp();

  if (!currentUser || currentUser.role !== "parent") return null;

  const parentProfile = currentUser.parentInfo;
  
  // Find child user profile
  const childEmail = parentProfile?.childEmail || "student@eduhub.com";
  const childUser = users.find(u => u.email === childEmail);
  const childInfo = childUser?.studentInfo;

  // Filter child's assignment stats
  const childAssignments = assignments;
  const childPending = childAssignments.filter(a => !a.submitted);
  const childGraded = childAssignments.filter(a => a.gradeScore);

  return (
    <div className="space-y-6" id="parent-dashboard">
      
      {/* HEADER HERO */}
      <div className="bg-linear-to-r from-amber-600 to-orange-600 text-white rounded-3xl p-6 md:p-8 flex flex-col md:flex-row justify-between items-start md:items-center relative overflow-hidden shadow-md">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-2xl -mr-16 -mt-16"></div>
        <div className="space-y-1.5 z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 rounded-full text-xs font-semibold uppercase tracking-wider">
            <Users className="h-4 w-4 text-amber-200" /> Family Overview
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight font-sans">
            Welcome, {currentUser.name}!
          </h1>
          <p className="text-sm text-amber-100 max-w-lg">
            Monitor your child's academic progress, attendance percentages, assignment deadlines, and latest teacher communications.
          </p>
        </div>

        <div className="mt-4 md:mt-0 px-4 py-3.5 bg-white/10 border border-white/15 rounded-2xl z-10 font-sans" id="parent-child-identity">
          <span className="text-[10px] uppercase font-bold tracking-widest text-amber-200 block">Enrolled Student</span>
          <span className="text-base font-extrabold text-white block">{parentProfile?.childName || "Alex Johnson"}</span>
          <span className="text-xs text-amber-100/90 font-mono mt-0.5 block">{childInfo?.grade || "Grade 11"} • {childInfo?.rollNumber || "EH-2026-089"}</span>
        </div>
      </div>

      {/* STATS STRIP: STUDENT ACADEMICS FOR PARENT */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="parent-stats-board">
        {/* GPA */}
        <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 p-5 rounded-2xl flex items-center gap-4">
          <div className="p-3.5 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-450 rounded-2xl">
            <Award className="h-6 w-6" />
          </div>
          <div>
            <span className="text-slate-400 text-xs block font-semibold uppercase tracking-wider">Report GPA</span>
            <span className="text-2xl font-black font-mono text-slate-900 dark:text-white mt-1 block">
              {childInfo?.gpa.toFixed(2) || "3.82"}
            </span>
          </div>
        </div>

        {/* ATTENDANCE */}
        <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 p-5 rounded-2xl flex items-center gap-4">
          <div className="p-3.5 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-2xl">
            <CheckCircle className="h-6 w-6" />
          </div>
          <div>
            <span className="text-slate-400 text-xs block font-semibold uppercase tracking-wider font-sans">Attendance Rate</span>
            <span className="text-2xl font-black font-mono text-slate-900 dark:text-white mt-1 block">
              {childInfo?.attendance || "94.2"}%
            </span>
          </div>
        </div>

        {/* WORK PROGRESS */}
        <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 p-5 rounded-2xl flex items-center gap-4">
          <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-450 rounded-2xl">
            <FileCheck className="h-6 w-6" />
          </div>
          <div>
            <span className="text-slate-400 text-xs block font-semibold uppercase tracking-wider font-sans">Pending Tasks</span>
            <span className="text-2xl font-black font-mono text-slate-900 dark:text-white mt-1 block">
              {childPending.length} homework dues
            </span>
          </div>
        </div>
      </div>

      {/* HISTORIC SUBMISSIONS & BULLETINS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Child's assignment grades track */}
        <div className="lg:col-span-7 space-y-4" id="child-grades-overview">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-amber-500" /> Recent Graded Achievements
          </h3>

          {childGraded.length === 0 ? (
            <div className="p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-center text-slate-400 text-xs">
              No assignments evaluated yet. Grades will display immediately when published.
            </div>
          ) : (
            <div className="space-y-3">
              {childGraded.map((assign) => {
                const sub = subjects.find(s => s.id === assign.subjectId);
                return (
                  <div 
                    key={assign.id}
                    className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-805 p-4 rounded-2xl text-xs space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="px-2 py-0.5 rounded-sm bg-slate-100 dark:bg-slate-800 font-bold uppercase text-[9px]">
                          {sub?.name || "General"}
                        </span>
                        <h4 className="text-sm font-extrabold text-slate-850 dark:text-white mt-1 leading-tight">
                          {assign.title}
                        </h4>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-black text-emerald-600 dark:text-emerald-450 bg-emerald-100/30 px-2 py-1 rounded">
                          ★ Score: {assign.gradeScore}
                        </span>
                      </div>
                    </div>

                    <p className="text-slate-500 dark:text-slate-400 italic line-clamp-1 bg-slate-50 dark:bg-slate-950 p-2 rounded-lg border border-slate-100 dark:border-slate-900 pr-4">
                      Submitted response: "{assign.submissionText}"
                    </p>

                    {assign.feedback && (
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 text-slate-500">
                        <span className="font-bold text-[9px] uppercase text-amber-600 dark:text-amber-500 block">Instructor Assessment Comments:</span>
                        <p className="mt-0.5 font-sans">"{assign.feedback}"</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Latest Announcements */}
        <div className="lg:col-span-5 space-y-4" id="child-school-notices">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Megaphone className="h-5 w-5 text-indigo-500" /> Key School Bulletins
          </h3>

          <div className="space-y-3">
            {announcements.filter(a => !a.subjectId).slice(0, 3).map((ann) => (
              <div 
                key={ann.id}
                className="bg-white dark:bg-slate-900 border border-slate-200/60 p-4 rounded-2xl text-xs space-y-2.5 shadow-xs"
              >
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white leading-tight">
                    {ann.title}
                  </h4>
                  <span className="text-[10px] text-slate-400 font-mono">
                    By {ann.createdByName} • Admin Office
                  </span>
                </div>
                <p className="text-slate-505 dark:text-slate-400 leading-relaxed block line-clamp-2">
                  {ann.content}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
