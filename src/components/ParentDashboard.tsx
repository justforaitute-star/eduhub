import React, { useCallback, useEffect, useState } from "react";
import { useApp } from "../AppContext";
import { auth, authFetch } from "../firebase";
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
  BookOpen,
  CreditCard,
  FileText,
  Eye,
  Printer,
  X,
  Bus,
  MapPin,
  Link2,
  Plus
} from "lucide-react";
import { Student360ProfileView } from "./Student360ProfileView";
import { ERPInvoice, ERPReportCard } from "../types";

interface ParentDashboardProps {
  onNavigate?: (view: string, targetId?: string) => void;
}

export const ParentDashboard: React.FC<ParentDashboardProps> = ({ onNavigate }) => {
  const { 
    currentUser, 
    users, 
    assignments, 
    subjects, 
    announcements,
    erpInvoices,
    erpReportCards,
    payERPInvoice,
    triggerPushSimulation,
    busRoutes,
    busVehicles,
    studentBusAssignments,
    firebaseUser
  } = useApp();
  
  const [show360, setShow360] = useState(false);
  const [dashboardSubTab, setDashboardSubTab] = useState<"academics" | "billing" | "transcripts">("academics");
  const [activeTranscript, setActiveTranscript] = useState<ERPReportCard | null>(null);
  
  // Multi-Child & Link Request States
  const [linkedChildren, setLinkedChildren] = useState<any[]>([]);
  const [selectedChildIdx, setSelectedChildIdx] = useState(0);
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [linkStudentIdentifier, setLinkStudentIdentifier] = useState("");
  const [linkRelationship, setLinkRelationship] = useState("Mother");
  const [linkStatusMsg, setLinkStatusMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [isSubmittingLink, setIsSubmittingLink] = useState(false);

  // Invoice Payment Processing State
  const [payInvoice, setPayInvoice] = useState<ERPInvoice | null>(null);
  const [payMethod, setPayMethod] = useState<"Credit Card" | "Bank Transfer" | "Digital Wallet">("Credit Card");

  const loadLinkedChildren = useCallback(async () => {
    if (!auth.currentUser) return;
    try {
      const res = await authFetch("/api/ecosystem/parent/children");
      if (res.ok) {
        const list = await res.json();
        if (Array.isArray(list)) {
          setLinkedChildren(list);
        }
      }
    } catch {
      // Fall back smoothly to local parent context when previewing in demo mode
    }
  }, []);

  useEffect(() => {
    if (firebaseUser || auth.currentUser) {
      void loadLinkedChildren();
    }
  }, [firebaseUser, loadLinkedChildren]);

  useEffect(() => {
    const onRealtime = () => {
      if (auth.currentUser) {
        void loadLinkedChildren();
      }
    };
    window.addEventListener("eduhub-realtime", onRealtime);
    return () => window.removeEventListener("eduhub-realtime", onRealtime);
  }, [loadLinkedChildren]);

  if (!currentUser || currentUser.role !== "parent") return null;

  const parentProfile = currentUser.parentInfo;
  const activeCloudChild = linkedChildren[selectedChildIdx] || linkedChildren[0] || null;

  // Find child user profile
  const childEmail = parentProfile?.childEmail || "student@eduhub.com";
  const childUser =
    (activeCloudChild
      ? users.find((u) => u.name === activeCloudChild.fullName || u.arkId === activeCloudChild.arkId)
      : undefined) || users.find((u) => u.email === childEmail);
  const childInfo = activeCloudChild
    ? {
        grade: `${activeCloudChild.grade}${activeCloudChild.division ? ` ${activeCloudChild.division}` : ""}`,
        division: activeCloudChild.division || "A",
        rollNumber: activeCloudChild.rollNumber || activeCloudChild.arkId || "EH-2026-089",
        gpa: Number(activeCloudChild.gpa ?? 3.85),
        attendance: Number(activeCloudChild.attendanceRate ?? 96.4),
      }
    : childUser?.studentInfo;
  const activeChildName = activeCloudChild?.fullName || parentProfile?.childName || "Alex Johnson";

  // Filter child's invoices and report cards
  const childInvoices = erpInvoices.filter((i) => i.studentId === childUser?.id || i.studentName === activeChildName);
  const childReportCards = erpReportCards.filter((rc) => rc.studentId === childUser?.id || rc.studentName === activeChildName);

  // Filter child's assignment stats
  const childAssignments = activeCloudChild?.assignments?.length
    ? activeCloudChild.assignments.map((a: any) => ({
        id: a.id,
        title: a.title,
        description: a.description,
        dueDate: a.dueDate,
        subjectId: a.subjectId,
        grade: activeCloudChild.grade,
        points: a.points,
        submitted: false,
      }))
    : assignments;
  const childPending = childAssignments.filter((a: any) => !a.submitted);
  const childGraded = childAssignments.filter((a: any) => a.gradeScore);

  const handleSubmitLinkRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setLinkStatusMsg(null);
    if (!auth.currentUser) {
      setLinkStatusMsg({
        type: "err",
        text: "Sign in with your verified Firebase Parent account to submit a PostgreSQL guardianship request.",
      });
      return;
    }
    setIsSubmittingLink(true);
    try {
      const res = await authFetch("/api/ecosystem/parent/link-request", {
        method: "POST",
        body: JSON.stringify({
          studentIdentifier: linkStudentIdentifier.trim(),
          relationship: linkRelationship,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLinkStatusMsg({ type: "err", text: data.error || "Could not submit link request." });
        return;
      }
      setLinkStatusMsg({
        type: "ok",
        text: `Verification request submitted for ${data.studentName}. An administrator will review and approve access.`,
      });
      setLinkStudentIdentifier("");
      triggerPushSimulation("Link Request Submitted", `Pending Admin approval for ${data.studentName}.`);
    } catch (err: any) {
      setLinkStatusMsg({ type: "err", text: err?.message || "Failed to send request." });
    } finally {
      setIsSubmittingLink(false);
    }
  };

  if (show360 && childUser) {
    return (
      <div className="space-y-6" id="parent-360-overlay">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider">🔒 Secure Parent Portal Access</h2>
          <button 
            onClick={() => setShow360(false)}
            className="text-xs bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 px-3 py-1.5 rounded-xl font-bold cursor-pointer transition-all text-slate-705 dark:text-slate-200"
          >
            ← Return to Dashboard
          </button>
        </div>
        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-805 rounded-3xl">
          <Student360ProfileView studentId={childUser.id} readOnly={true} />
        </div>
      </div>
    );
  }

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

        <div className="mt-4 md:mt-0 px-4 py-3.5 bg-white/10 border border-white/15 rounded-2xl z-10 font-sans min-w-[240px]" id="parent-child-identity">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] uppercase font-bold tracking-widest text-amber-200 block">Enrolled Student</span>
            <button
              type="button"
              onClick={() => {
                setLinkStatusMsg(null);
                setShowLinkModal(true);
              }}
              className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-white/20 hover:bg-white/30 text-white flex items-center gap-1 cursor-pointer"
            >
              <Plus className="h-3 w-3" /> Link Child
            </button>
          </div>
          {linkedChildren.length > 1 ? (
            <select
              value={selectedChildIdx}
              onChange={(e) => setSelectedChildIdx(Number(e.target.value))}
              className="mt-1 w-full bg-amber-900/50 border border-white/20 rounded-lg px-2 py-1 text-sm font-extrabold text-white"
            >
              {linkedChildren.map((ch, idx) => (
                <option key={ch.linkId || ch.studentId} value={idx} className="text-slate-900">
                  {ch.fullName} ({ch.grade} {ch.division})
                </option>
              ))}
            </select>
          ) : (
            <span className="text-base font-extrabold text-white block">{activeChildName}</span>
          )}
          <span className="text-xs text-amber-100/90 font-mono mt-0.5 block">{childInfo?.grade || "Grade 11"} • {childInfo?.rollNumber || "EH-2026-089"}</span>
          <button 
            onClick={() => setShow360(true)}
            className="w-full mt-2 py-1.5 px-3 bg-white hover:bg-amber-50 text-amber-900 rounded-xl text-[10px] font-black transition-all cursor-pointer text-center"
          >
            🔍 View 360 Student Dossier
          </button>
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

      {/* LIVE SCHOOL BUS TRANSIT CARD */}
      {(() => {
        const busAssign = studentBusAssignments.find(
          (a) => a.parentEmail === currentUser.email || a.studentId === childUser?.id
        ) || studentBusAssignments[0];
        const busVehicle = busVehicles.find((v) => v.id === busAssign?.busId);
        const busRoute = busRoutes.find((r) => r.id === busAssign?.routeId);
        const busStop = busRoute?.stops.find((s) => s.id === busAssign?.stopId);
        if (!busAssign || !busVehicle) return null;
        return (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 md:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="p-3 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 rounded-xl shrink-0">
                <Bus className="h-5 w-5" />
              </div>
              <div className="space-y-0.5">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
                  <span className="font-bold text-slate-900 dark:text-white">{busVehicle.busNumber}</span>
                  <span>·</span>
                  <span>{busRoute?.name}</span>
                  <span>·</span>
                  <span className="font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                    ETA {busVehicle.etaMinutes} min
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" />
                  Pickup Stop: {busStop?.name || "Main Stop"} · Status: <strong>{busAssign.boardingStatus}</strong>
                </p>
              </div>
            </div>

            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate("bus")}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl cursor-pointer whitespace-nowrap shrink-0 transition-colors"
              >
                Track Live Bus Map
              </button>
            )}
          </div>
        );
      })()}

      {/* PARENT SUB-TABS NAVIGATION */}
      <div className="flex flex-wrap items-center gap-2 p-1 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl">
        <button
          onClick={() => setDashboardSubTab("academics")}
          className={`flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer ${
            dashboardSubTab === "academics"
              ? "bg-amber-600 text-white shadow-md shadow-amber-900/15"
              : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
          }`}
        >
          <GraduationCap className="h-4 w-4" /> Academic Progress
        </button>
        <button
          onClick={() => setDashboardSubTab("billing")}
          className={`flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer ${
            dashboardSubTab === "billing"
              ? "bg-amber-600 text-white shadow-md shadow-amber-900/15"
              : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
          }`}
        >
          <CreditCard className="h-4 w-4" /> Fee Statements ({childInvoices.length})
        </button>
        <button
          onClick={() => setDashboardSubTab("transcripts")}
          className={`flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer ${
            dashboardSubTab === "transcripts"
              ? "bg-amber-600 text-white shadow-md shadow-amber-900/15"
              : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
          }`}
        >
          <Award className="h-4 w-4" /> Official Transcripts ({childReportCards.length})
        </button>
      </div>

      {/* 1. ACADEMICS TAB */}
      {dashboardSubTab === "academics" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in" id="academics-workspace">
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
                        <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 text-slate-505">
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
      )}

      {/* 2. TUITION FEES BILLING TAB */}
      {dashboardSubTab === "billing" && (
        <div className="space-y-4 animate-fade-in" id="billing-workspace">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-amber-500" /> Active Fee Invoices & Receipts
          </h3>

          {childInvoices.length === 0 ? (
            <div className="p-12 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl space-y-2">
              <CheckCircle className="h-10 w-10 text-emerald-500 mx-auto" />
              <h4 className="text-sm font-bold text-slate-800 dark:text-white">All Fee Invoices Fully Settled</h4>
              <p className="text-xs text-slate-450 max-w-sm mx-auto">
                There are currently no outstanding bills or ledger balances associated with your child's student account.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {childInvoices.map((inv) => (
                <div 
                  key={inv.id} 
                  className={`p-5 rounded-2xl border bg-white dark:bg-slate-900 flex flex-col justify-between gap-4 transition-all ${
                    inv.status === "Paid"
                      ? "border-emerald-150 dark:border-emerald-950/40"
                      : "border-slate-200 dark:border-slate-800"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[9px] bg-slate-100 dark:bg-slate-800 font-mono font-bold px-2 py-0.5 rounded uppercase">
                        Invoice: {inv.id}
                      </span>
                      <h4 className="text-sm font-black text-slate-900 dark:text-white mt-2 flex items-center gap-1.5">
                        <FileText className="h-4 w-4 text-amber-500" /> {inv.category} Statement
                      </h4>
                      <p className="text-[10px] text-slate-400 mt-1">
                        Issued Date: {inv.issuedDate} • <strong className="font-mono text-orange-500">Due: {inv.dueDate}</strong>
                      </p>
                    </div>

                    <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider ${
                      inv.status === "Paid"
                        ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-450"
                        : "bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-450"
                    }`}>
                      {inv.status}
                    </span>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-805 pt-3">
                    <div>
                      <span className="text-[9px] text-slate-400 block font-bold uppercase">Total Billed Amount</span>
                      <strong className="text-xl font-mono font-black text-slate-900 dark:text-white block mt-0.5">
                        ${inv.amount.toLocaleString()} USD
                      </strong>
                    </div>

                    {inv.status !== "Paid" ? (
                      <button
                        onClick={() => setPayInvoice(inv)}
                        className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-md shadow-amber-900/20 uppercase"
                      >
                        Process Payment
                      </button>
                    ) : (
                      <div className="text-right">
                        <span className="text-[9px] text-slate-450 block font-mono">Paid via {inv.paymentMethod}</span>
                        <span className="text-[9px] font-mono text-emerald-600 dark:text-emerald-400 font-bold block mt-0.5">Ref: {inv.transactionId}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. REPORT CARDS TRANSCRIPTS TAB */}
      {dashboardSubTab === "transcripts" && (
        <div className="space-y-4 animate-fade-in" id="transcripts-workspace">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Award className="h-5 w-5 text-amber-500" /> Compiled Term Transcripts & Roster GPA
          </h3>

          {childReportCards.length === 0 ? (
            <div className="p-12 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl space-y-2">
              <GraduationCap className="h-10 w-10 text-slate-400 mx-auto" />
              <h4 className="text-sm font-bold text-slate-800 dark:text-white">Transcripts Pending Compiler</h4>
              <p className="text-xs text-slate-450 max-w-sm mx-auto">
                Scholastic board gradebooks are compiled at mid-term or end-of-year periods. No official cards published yet.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {childReportCards.map((rc) => (
                <div key={rc.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl flex flex-col justify-between gap-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[9px] bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-400 font-mono font-bold px-2 py-0.5 rounded">
                        Term ID: {rc.id?.toUpperCase()}
                      </span>
                      <h4 className="text-sm font-black text-slate-900 dark:text-white mt-2">
                        {rc.term} Official Transcript Report
                      </h4>
                      <p className="text-[10px] text-slate-400 mt-1">
                        Compiled courses: {(rc.courses || []).length} subjects • Released: {rc.publishedAt}
                      </p>
                    </div>

                    <div className="bg-amber-500 text-white font-mono font-black text-xs px-2.5 py-1 rounded-full shadow">
                      {(rc.cumulativeGPA ?? rc.gpa ?? 0).toFixed(2)} GPA
                    </div>
                  </div>

                  <p className="text-xs text-slate-500 italic bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-100 dark:border-slate-850 leading-relaxed">
                    "{rc.remarks ?? rc.principalRemarks ?? "Satisfactory academic progress."}"
                  </p>

                  <div className="border-t border-slate-100 dark:border-slate-805 pt-3 flex justify-end">
                    <button
                      onClick={() => setActiveTranscript(rc)}
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-850 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-350 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all"
                    >
                      <Eye className="h-4 w-4" /> View / Print Gradebook
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* COMPREHENSIVE OFFICIAL PRINT TRANSCRIPT MODAL OVERLAY */}
      {activeTranscript && (
        <div className="fixed inset-0 bg-slate-900/70 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in" id="parent-transcript-overlay">
          <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-3xl p-6 w-full max-w-3xl shadow-2xl relative max-h-[90vh] overflow-y-auto" id="transcript-printable-document">
            
            {/* CLOSE ACTION BUTTONS */}
            <div className="absolute top-4 right-4 flex items-center gap-2 no-print">
              <button
                onClick={() => {
                  window.print();
                  triggerPushSimulation("🖨️ Document Sent", "Transcript sent to the offline printer queue.");
                }}
                className="p-2 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 dark:bg-indigo-950 dark:text-indigo-400 rounded-xl text-xs font-black uppercase flex items-center gap-1 cursor-pointer"
              >
                <Printer className="h-4 w-4" /> Print PDF
              </button>
              <button
                onClick={() => setActiveTranscript(null)}
                className="p-2 bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-700 dark:text-slate-300 rounded-xl cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* TRANSCRIPTS OFFICIAL DOCUMENT CORP LAYOUT */}
            <div className="space-y-6 pt-2 border border-slate-200 dark:border-slate-800 p-8 rounded-2xl bg-white dark:bg-slate-950" id="official-gradesheet">
              
              {/* BRAND EMBLEM & REGISTRATION ROW */}
              <div className="flex items-center justify-between border-b-4 border-double border-slate-300 dark:border-slate-800 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-slate-900 text-amber-500 rounded-xl flex items-center justify-center text-xl font-black italic shadow">
                    EH
                  </div>
                  <div>
                    <h1 className="text-sm font-black tracking-widest text-slate-900 dark:text-white uppercase">
                      EduHub Academy of Core Sciences
                    </h1>
                    <span className="text-[9px] text-slate-400 font-mono tracking-widest block">
                      OFFICIAL BOARD OF REGISTRARS AND SCHOLASTIC ARCHIVE
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="inline-flex bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-400 font-mono font-black text-[10px] uppercase px-3 py-1 rounded tracking-widest">
                    OFFICIAL TRANSCRIPT
                  </span>
                  <span className="text-[9px] font-mono text-slate-400 block mt-1">Ref: {activeTranscript.id?.toUpperCase()}</span>
                </div>
              </div>

              {/* STUDENT BIO METADATA INFO */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50 dark:bg-slate-900 p-4 rounded-xl border border-slate-150 dark:border-slate-800 text-xs text-slate-650">
                <div>
                  <span className="text-[8px] uppercase font-black text-slate-400 block tracking-wider">Student Name</span>
                  <strong className="text-slate-900 dark:text-white mt-0.5 block">{activeTranscript.studentName}</strong>
                </div>
                <div>
                  <span className="text-[8px] uppercase font-black text-slate-400 block tracking-wider">Registrar Grade & Division</span>
                  <strong className="text-slate-900 dark:text-white mt-0.5 block">{activeTranscript.grade} • Sec {activeTranscript.division}</strong>
                </div>
                <div>
                  <span className="text-[8px] uppercase font-black text-slate-400 block tracking-wider">Scholastic Roll Number</span>
                  <strong className="text-slate-900 dark:text-white mt-0.5 block font-mono">{activeTranscript.rollNumber}</strong>
                </div>
                <div>
                  <span className="text-[8px] uppercase font-black text-slate-400 block tracking-wider">Academic Term</span>
                  <strong className="text-slate-900 dark:text-white mt-0.5 block">{activeTranscript.term}</strong>
                </div>
              </div>

              {/* COUURSWORK SCORES TABLE */}
              <div className="border border-slate-250 dark:border-slate-800 rounded-xl overflow-hidden">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-900 text-slate-505 font-black text-[9px] uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
                      <th className="py-2.5 px-4">Subject Module</th>
                      <th className="py-2.5 px-4 text-center">Classwork (20%)</th>
                      <th className="py-2.5 px-4 text-center">Midterms (30%)</th>
                      <th className="py-2.5 px-4 text-center">Final Exams (50%)</th>
                      <th className="py-2.5 px-4 text-center">Weighted Marks</th>
                      <th className="py-2.5 px-4 text-center">Letter Grade</th>
                      <th className="py-2.5 px-4 text-right">GPA Margin</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150 dark:divide-slate-850 font-mono">
                    {(activeTranscript.courses || []).map((c) => (
                      <tr key={c.subjectId} className="hover:bg-slate-50/20">
                        <td className="py-3 px-4 font-sans font-extrabold text-slate-800 dark:text-slate-150">
                          {c.subjectName} <span className="text-[9px] text-slate-400 block font-mono font-medium mt-0.5">{c.subjectCode}</span>
                        </td>
                        <td className="py-3 px-4 text-center text-slate-500">{c.classTestsScore}%</td>
                        <td className="py-3 px-4 text-center text-slate-500">{c.midtermScore}%</td>
                        <td className="py-3 px-4 text-center text-slate-500">{c.finalExamScore}%</td>
                        <td className="py-3 px-4 text-center text-slate-900 dark:text-white font-black">{c.weightedOverall}%</td>
                        <td className="py-3 px-4 text-center font-sans">
                          <span className="inline-flex bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-400 font-black text-xs px-2 py-0.5 rounded">
                            {c.letterGrade}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right font-black text-slate-900 dark:text-white">{(c.gpaPoints ?? 0).toFixed(1)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* COMPOSITE RESULTS STRIP */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-amber-500/5 dark:bg-amber-550/10 border border-amber-500/10 p-5 rounded-2xl">
                <div className="space-y-1 max-w-md">
                  <span className="text-[8px] uppercase font-black text-amber-700 dark:text-amber-400 tracking-widest block">Registrar advisory report card remarks</span>
                  <p className="text-xs text-slate-700 dark:text-slate-300 italic font-medium leading-relaxed">
                    "{activeTranscript.remarks ?? activeTranscript.principalRemarks ?? "Satisfactory academic progress."}"
                  </p>
                </div>

                <div className="bg-amber-550 text-white rounded-2xl px-6 py-4 text-center md:shrink-0 shadow shadow-amber-900/30">
                  <span className="text-[8px] uppercase font-black tracking-widest block opacity-90">Cumulative GPA Score</span>
                  <span className="text-3xl font-black font-mono block mt-0.5">{(activeTranscript.cumulativeGPA ?? activeTranscript.gpa ?? 0).toFixed(2)}</span>
                  <span className="text-[9px] block opacity-80 mt-1 font-semibold uppercase">EduHub Board Compliant</span>
                </div>
              </div>

              {/* OFFICIAL SIGNATURE BLOCK */}
              <div className="flex items-end justify-between pt-12">
                <div className="text-center">
                  <div className="w-16 h-16 border border-slate-250 dark:border-slate-800 rounded-full flex items-center justify-center text-[10px] text-slate-400 font-mono uppercase tracking-widest scale-95 opacity-80 select-none">
                    SEAL
                  </div>
                  <span className="text-[8px] text-slate-450 block mt-2">OFFICIAL ACADEMY STAMP</span>
                </div>

                <div className="text-center space-y-1">
                  <span className="font-serif italic text-sm text-slate-800 dark:text-white block select-none">Dr. Cassandra Sterling</span>
                  <div className="w-48 h-0.5 bg-slate-300 dark:bg-slate-800 mx-auto"></div>
                  <span className="text-[8px] uppercase tracking-wider text-slate-400 block font-bold">Principal Cassandra Sterling</span>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* PROCESS PAYMENT OVERLAY MODAL */}
      {payInvoice && (
        <div className="fixed inset-0 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in" id="parent-payment-console">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-805 rounded-3xl p-6 w-full max-w-md shadow-2xl relative">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider mb-2">
              💳 Family Billing Portal
            </h3>
            <p className="text-xs text-slate-550 mb-4">
              Completing fee settlement for <strong className="text-slate-800 dark:text-slate-200">{parentProfile?.childName}</strong>'s {payInvoice.category}. Funds are securely wire-transferred.
            </p>

            <form 
              onSubmit={(e) => {
                e.preventDefault();
                const txnId = `TXN-${Math.floor(100000000 + Math.random() * 900000000)}`;
                payERPInvoice(payInvoice.id, payMethod, txnId);
                setPayInvoice(null);
                triggerPushSimulation("💸 Fees Paid Successfully", `Secured transaction ${txnId} for $${payInvoice.amount} tuition credit.`);
              }} 
              className="space-y-4"
            >
              <div className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-850 rounded-xl">
                <span className="text-[10px] text-slate-400 uppercase font-black block">Bill Summary</span>
                <span className="text-xs text-slate-750 dark:text-slate-200 block font-semibold mt-1">{payInvoice.category}</span>
                <span className="text-xl font-black font-mono text-emerald-600 mt-1 block">${payInvoice.amount} USD</span>
              </div>

              <div>
                <label className="text-[10px] text-slate-400 font-bold block mb-1">Select Ledger Channel</label>
                <select
                  value={payMethod}
                  onChange={(e) => setPayMethod(e.target.value as any)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 dark:bg-slate-950 dark:border-slate-800 rounded-lg text-xs font-semibold"
                >
                  <option value="Credit Card">Visa/Mastercard Credit Card</option>
                  <option value="Bank Transfer">ACH Bank Transfer</option>
                  <option value="Digital Wallet">Digital Wallet (Google/Apple Pay)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-805">
                <button
                  type="button"
                  onClick={() => setPayInvoice(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-205 dark:bg-slate-850 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold shadow-md cursor-pointer uppercase transition-all"
                >
                  Authorize Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PARENT-STUDENT LINKING REQUEST MODAL */}
      {showLinkModal && (
        <div className="fixed inset-0 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-md shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Link2 className="h-4 w-4 text-amber-600" /> Request Child Account Link
              </h3>
              <button
                type="button"
                onClick={() => setShowLinkModal(false)}
                className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Enter your child&apos;s school username, email, or Student ID (for example <span className="font-mono font-bold">STU-10234</span>). Your child&apos;s password is never requested; an administrator verifies guardianship before granting access.
            </p>
            {linkStatusMsg && (
              <div
                className={`p-3 rounded-xl text-xs font-semibold ${
                  linkStatusMsg.type === "ok"
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-rose-50 text-rose-700 border border-rose-200"
                }`}
              >
                {linkStatusMsg.text}
              </div>
            )}
            <form onSubmit={handleSubmitLinkRequest} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-600 dark:text-slate-300 block mb-1">
                  Child Username, Email, or Student ID
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. STU-10234 or alex.johnson"
                  value={linkStudentIdentifier}
                  onChange={(e) => setLinkStudentIdentifier(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                />
              </div>
              <div>
                <label className="font-bold text-slate-600 dark:text-slate-300 block mb-1">
                  Relationship
                </label>
                <select
                  value={linkRelationship}
                  onChange={(e) => setLinkRelationship(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                >
                  <option value="Mother">Mother</option>
                  <option value="Father">Father</option>
                  <option value="Guardian">Legal Guardian</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowLinkModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 font-bold text-slate-600 dark:text-slate-300 cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingLink}
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold cursor-pointer disabled:opacity-60"
                >
                  {isSubmittingLink ? "Submitting..." : "Submit Link Request"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
