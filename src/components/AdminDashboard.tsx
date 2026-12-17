import React, { useState } from "react";
import { useApp } from "../AppContext";
import { 
  Shield, 
  Users, 
  Megaphone, 
  Database, 
  Plus, 
  BookOpen, 
  Award, 
  UserPlus, 
  AlertTriangle,
  FileCheck,
  CheckCircle,
  Clock,
  Trash2,
  Bus
} from "lucide-react";
import { User, UserRole } from "../types";
import { Student360ProfileView } from "./Student360ProfileView";
import { AdminERPView } from "./AdminERPView";
import { EcosystemAdminCenter } from "./EcosystemAdminCenter";

interface AdminDashboardProps {
  onNavigate?: (view: string, targetId?: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigate }) => {
  const { currentUser, users, notes, announcements, addAnnouncement, deleteAnnouncement, triggerPushSimulation } = useApp();

  const [filterRole, setFilterRole] = useState<"all" | UserRole>("all");
  const [adminTab, setAdminTab] = useState<"overview" | "ecosystem" | "erp">("overview");
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [alertTitle, setAlertTitle] = useState("");
  const [alertContent, setAlertContent] = useState("");
  const [isPinned, setIsPinned] = useState(true);

  if (!currentUser || currentUser.role !== "admin") return null;

  const totalStudents = users.filter(u => u.role === "student").length;
  const totalTeachers = users.filter(u => u.role === "teacher").length;
  const totalParents = users.filter(u => u.role === "parent").length;

  const filteredUsers = filterRole === "all" 
    ? users 
    : users.filter(u => u.role === filterRole);

  const handlePublishAlert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!alertTitle || !alertContent) {
      triggerPushSimulation("⚠️ Missing alert Body", "Please fill in notice title and body text.");
      return;
    }

    addAnnouncement({
      title: "🏫 [ADMIN ALERT] " + alertTitle,
      content: alertContent,
      isPinned: isPinned,
      isScheduled: false
    });

    setAlertTitle("");
    setAlertContent("");
    triggerPushSimulation("🏫 Administrative Broadcast", "Official administrative alert broadcasted to all terminals!");
  };

  return (
    <div className="space-y-6" id="admin-dashboard">
      
      {/* HEADER HERO */}
      <div className="bg-linear-to-r from-purple-700 to-fuchsia-700 text-white rounded-3xl p-6 md:p-8 flex flex-col md:flex-row justify-between items-start md:items-center relative overflow-hidden shadow-md">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-2xl -mr-16 -mt-16"></div>
        <div className="space-y-1.5 z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 rounded-full text-xs font-semibold uppercase tracking-wider">
            <Shield className="h-4 w-4 text-purple-200" /> Admin Command Center
          </div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight font-sans">
            System Overseer: {currentUser.name}
          </h1>
          <p className="text-sm text-purple-100 max-w-lg">
            Manage student databases, monitor system sharing storage files, coordinate course materials, and broadcast urgent school safety alerts.
          </p>
        </div>

        <div className="mt-4 md:mt-0 px-4 py-3 bg-white/10 border border-white/15 rounded-2xl z-10 font-sans">
          <span className="text-[10px] uppercase font-bold tracking-widest text-purple-200 block">Authority Tier</span>
          <span className="text-base font-extrabold text-white flex items-center gap-1.5">
            <Shield className="h-4 w-4 text-purple-200" /> {currentUser.ecosystemContext?.adminLevel || "SUPER_ADMIN"}
          </span>
          <span className="text-[10px] text-purple-150 font-mono mt-0.5 block">Role Verification &amp; Audit Control</span>
        </div>
      </div>

      {/* ADMIN PERSPECTIVE NAVIGATION */}
      <div className="flex flex-wrap bg-slate-100 dark:bg-slate-950 p-1.5 rounded-2xl w-max max-w-full border border-slate-200/60 dark:border-slate-800 gap-1">
        <button
          onClick={() => { setAdminTab("overview"); setSelectedStudentId(null); }}
          className={`px-5 py-2 font-sans text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
            adminTab === "overview"
              ? "bg-white dark:bg-slate-900 text-purple-700 dark:text-purple-400 shadow-xs"
              : "text-slate-500 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-105"
          }`}
        >
          📣 Overview & Broadcasts
        </button>
        <button
          onClick={() => { setAdminTab("ecosystem"); setSelectedStudentId(null); }}
          className={`px-5 py-2 font-sans text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
            adminTab === "ecosystem"
              ? "bg-white dark:bg-slate-900 text-purple-700 dark:text-purple-400 shadow-xs"
              : "text-slate-500 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-105"
          }`}
        >
          🛡️ Verification &amp; Ecosystem Control
        </button>
        <button
          onClick={() => { setAdminTab("erp"); setSelectedStudentId(null); }}
          className={`px-5 py-2 font-sans text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center gap-2 relative ${
            adminTab === "erp"
              ? "bg-white dark:bg-slate-900 text-purple-700 dark:text-purple-400 shadow-xs"
              : "text-slate-500 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-105"
          }`}
        >
          💼 Operational ERP Console
          <span className="absolute -top-1 -right-1 bg-purple-500 text-[8px] text-white px-1.5 py-0.5 rounded-full uppercase scale-85 font-black animate-bounce">
            Active
          </span>
        </button>
        {onNavigate && (
          <button
            type="button"
            onClick={() => onNavigate("bus")}
            className="px-5 py-2 font-sans text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center gap-2 text-slate-600 hover:text-purple-700 dark:text-slate-300 dark:hover:text-purple-300 whitespace-nowrap shrink-0"
          >
            <Bus className="h-4 w-4 text-amber-500" /> School Bus Fleet Dispatch
          </button>
        )}
      </div>

      {adminTab === "erp" ? (
        <AdminERPView />
      ) : adminTab === "ecosystem" ? (
        <EcosystemAdminCenter />
      ) : (
        <>
          {/* CORE SCHOOL SHARING STATS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4" id="admin-stats-summary">
        {/* TOTAL MEMBERS */}
        <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 p-4 rounded-2xl">
          <span className="text-slate-400 text-xs font-bold uppercase block">Enrolled Users</span>
          <span className="text-2xl font-black text-slate-950 dark:text-white font-mono mt-1 block">
            {users.length} profiles
          </span>
          <span className="text-[10px] text-slate-450 mt-1 block font-mono">
            {totalStudents} Std • {totalTeachers} Tea • {totalParents} Par
          </span>
        </div>

        {/* MATERIALS OVERLOOK */}
        <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 p-4 rounded-2xl">
          <span className="text-slate-400 text-xs font-bold uppercase block">SHARED PAPERS</span>
          <span className="text-2xl font-black text-slate-950 dark:text-white font-mono mt-1 block">
            {notes.length} uploaded
          </span>
          <span className="text-[10px] text-slate-450 mt-1 block font-mono">
            PDF, PPT, Text summaries
          </span>
        </div>

        {/* RUNNING ALERTS */}
        <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 p-4 rounded-2xl">
          <span className="text-slate-400 text-xs font-bold uppercase block">ACTIVE FLYERS</span>
          <span className="text-2xl font-black text-slate-950 dark:text-white font-mono mt-1 block">
            {announcements.length} notices
          </span>
          <span className="text-[10px] text-slate-450 mt-1 block font-mono">
            Coordinated notifications
          </span>
        </div>

        {/* SECURITY INTEGRATIONS */}
        <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 p-4 rounded-2xl">
          <span className="text-slate-400 text-xs font-bold uppercase block">ENFORCED RULES</span>
          <span className="text-2xl font-black text-emerald-600 font-mono mt-1 block">
            Fortified
          </span>
          <span className="text-[10px] text-slate-450 mt-1 block font-mono">
            Zero-Trust access policies
          </span>
        </div>
      </div>

      {/* ADMIN LEVEL STUDENT 360 DRILL-DOWN WRAPPER */}
      {selectedStudentId && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 rounded-3xl space-y-4 shadow-sm" id="admin-360-inspect">
          <div className="flex items-center justify-between pb-3 border-b border-indigo-100 dark:border-slate-800">
            <span className="text-xs text-purple-600 dark:text-purple-400 font-extrabold uppercase tracking-wide">
              🛡️ Administrative Master Control • Student 360 Account View
            </span>
            <button 
              onClick={() => setSelectedStudentId(null)}
              className="text-xs bg-slate-100 hover:bg-slate-150 dark:bg-slate-800 dark:hover:bg-slate-750 px-3 py-1 text-slate-705 dark:text-slate-100 rounded-lg cursor-pointer font-bold transition-all"
            >
              Close Account View ✕
            </button>
          </div>
          <Student360ProfileView studentId={selectedStudentId} onBack={() => setSelectedStudentId(null)} />
        </div>
      )}

      {/* MAIN TWO PANELS: USER ROLES CHECK + ADMINISTRATIVE DISPATCH */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        
        {/* User database management list */}
        <div className="xl:col-span-7 bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 p-6 rounded-3xl space-y-4" id="admin-user-directory">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Users className="h-5 w-5 text-purple-600" /> Administrative User Directory ({filteredUsers.length})
            </h3>

            {/* Role filtering buttons */}
            <div className="flex flex-wrap gap-1 bg-slate-100 dark:bg-slate-950/80 p-1 rounded-xl text-[10px] font-extrabold font-sans">
              {(["all", "student", "teacher", "parent", "driver", "admin"] as const).map((role) => (
                <button
                  key={role}
                  onClick={() => setFilterRole(role)}
                  className={`px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer capitalize ${filterRole === role ? "bg-white dark:bg-slate-800 text-purple-600 dark:text-purple-400 font-black shadow-xs" : "text-slate-500 hover:text-slate-900"}`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-850 max-h-[480px] overflow-y-auto pr-1">
            {filteredUsers.map((user) => {
              const details = 
                user.role === "student" ? `Roll call: ${user.studentInfo?.rollNumber || "EH-N/A"} • GPA: ${user.studentInfo?.gpa}` :
                user.role === "teacher" ? `Faculty: ${user.teacherInfo?.department || "Core Sciences"}` :
                user.role === "parent" ? `Child guardian of: ${user.parentInfo?.childName || "Alex"}` :
                `Admin permissions: [${user.adminInfo?.permissions.join(", ")}]`;

              return (
                <div key={user.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                  <div className="flex items-center gap-3">
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="h-8 w-8 rounded-full border border-slate-100"
                    />
                    <div>
                      <p className="font-bold text-slate-950 dark:text-white flex items-center gap-1.5">
                        {user.name}
                        <span className={`px-1.5 py-0.5 rounded-sm uppercase font-mono text-[8px] font-bold ${
                          user.role === "student" ? "bg-indigo-50 text-indigo-750 dark:bg-indigo-950 dark:text-indigo-300" :
                          user.role === "teacher" ? "bg-emerald-50 text-emerald-750 dark:bg-emerald-950 dark:text-emerald-300" :
                          user.role === "parent" ? "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300" :
                          "bg-purple-100 text-purple-750"
                        }`}>
                          {user.role}
                        </span>
                      </p>
                      <p className="text-[10px] text-slate-400 font-mono mt-0.5 truncate max-w-sm">
                        {user.email} • {details}
                      </p>
                    </div>
                  </div>
                  {user.role === "student" && (
                    <button
                      onClick={() => setSelectedStudentId(user.id)}
                      className="px-2.5 py-1 bg-purple-50 hover:bg-purple-100 dark:bg-purple-950/40 text-[10px] text-purple-650 dark:text-purple-400 font-extrabold uppercase rounded-md cursor-pointer shrink-0 transition-all border border-purple-100/20"
                    >
                      360 Profile
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Administrative bulletin creator */}
        <div className="xl:col-span-12 bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 p-6 rounded-3xl space-y-4" id="admin-notice-publisher">
            <div className="flex items-center gap-1.5">
              <Megaphone className="h-4 w-4 text-purple-600" />
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Broadcast Emergency School Notice</h3>
            </div>

            <form onSubmit={handlePublishAlert} className="space-y-4 text-xs font-sans">
              <div>
                <label className="block font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                  Emergency Alert Subject
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Inclement Weather Alert: Virtual Classes"
                  value={alertTitle}
                  onChange={(e) => setAlertTitle(e.target.value)}
                  className="w-full mt-1.5 px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                  Bulletin Specific Details
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="Provide directions, emergency routes, safety drills, or calendar changes expected..."
                  value={alertContent}
                  onChange={(e) => setAlertContent(e.target.value)}
                  className="w-full mt-1.5 p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white leading-relaxed"
                />
              </div>

              <label className="flex items-center gap-2 p-3.5 bg-purple-50 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900 rounded-2xl cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPinned}
                  onChange={(e) => setIsPinned(e.target.checked)}
                  className="h-4 w-4 text-purple-600 rounded"
                />
                <div className="text-left">
                  <span className="text-xs font-bold text-slate-705 dark:text-slate-300">Pin Alert To Screen Headers</span>
                  <p className="text-[10px] text-slate-400">Forces alert to stay visible on homepages</p>
                </div>
              </label>

              <button
                type="submit"
                className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-xs"
              >
                <Shield className="h-4 w-4" /> Broadcast Administrative Notice
              </button>
            </form>
          </div>

        </div>
      </>
    )}
  </div>
  );
};
