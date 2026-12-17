import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useApp } from "../AppContext";
import { auth, authFetch } from "../firebase";
import {
  ShieldCheck,
  UserCheck,
  Users,
  Bus,
  BookOpen,
  ClipboardList,
  CheckCircle2,
  XCircle,
  MessageSquareWarning,
  Plus,
  RefreshCw,
  ShieldAlert,
  Link2,
  ArrowRight,
  Lock,
} from "lucide-react";

type SubSection = "registrations" | "parent_links" | "academics" | "transport" | "admins" | "audit";

export const EcosystemAdminCenter: React.FC = () => {
  const { currentUser, firebaseUser, triggerPushSimulation } = useApp();
  const [section, setSection] = useState<SubSection>("registrations");
  const [loading, setLoading] = useState(false);
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");

  const [overview, setOverview] = useState<any>(null);
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [parentLinks, setParentLinks] = useState<any[]>([]);
  const [directory, setDirectory] = useState<any>({
    profiles: [],
    students: [],
    teachers: [],
    drivers: [],
    classes: [],
    subjects: [],
  });
  const [transportSnap, setTransportSnap] = useState<any>({
    buses: [],
    routes: [],
    trips: [],
    drivers: [],
    studentAssignments: [],
  });

  // Registration review state
  const [reviewNotesMap, setReviewNotesMap] = useState<Record<string, string>>({});
  const [classOverrideMap, setClassOverrideMap] = useState<Record<string, string>>({});
  const [regFilter, setRegFilter] = useState<string>("PENDING");

  // Create class form
  const [newClassCode, setNewClassCode] = useState("");
  const [newClassGrade, setNewClassGrade] = useState("Grade 9");
  const [newClassDivision, setNewClassDivision] = useState("A1");
  const [newClassTeacherId, setNewClassTeacherId] = useState("");

  // Assign teacher to class form
  const [assignTeacherId, setAssignTeacherId] = useState("");
  const [assignClassId, setAssignClassId] = useState("");
  const [assignSubjectId, setAssignSubjectId] = useState("");
  const [assignIsClassTeacher, setAssignIsClassTeacher] = useState(true);

  // Reassign student class form
  const [reassignStuId, setReassignStuId] = useState("");
  const [reassignTargetClassId, setReassignTargetClassId] = useState("");

  // Register Bus form
  const [busNumber, setBusNumber] = useState("");
  const [plateNumber, setPlateNumber] = useState("");
  const [busCapacity, setBusCapacity] = useState("40");
  const [busDriverId, setBusDriverId] = useState("");
  const [busRouteId, setBusRouteId] = useState("");

  // Student Transport Workflow: STUDENT -> BUS -> ROUTE -> PICKUP -> DROP-OFF
  const [trStudentId, setTrStudentId] = useState("");
  const [trBusId, setTrBusId] = useState("");
  const [trRouteId, setTrRouteId] = useState("");
  const [trPickupStopId, setTrPickupStopId] = useState("");
  const [trDropoffStopId, setTrDropoffStopId] = useState("");

  // Create Admin (Super Admin only)
  const [admFullName, setAdmFullName] = useState("");
  const [admUsername, setAdmUsername] = useState("");
  const [admEmail, setAdmEmail] = useState("");
  const [admDepartment, setAdmDepartment] = useState("Academic Governance");
  const [admLevel, setAdmLevel] = useState<"ACADEMIC_ADMIN" | "CLASS_ADMIN" | "TRANSPORT_ADMIN" | "SUPER_ADMIN">("ACADEMIC_ADMIN");

  const isFirebaseSessionActive = Boolean(firebaseUser || auth.currentUser);

  const loadAllEcosystemData = useCallback(async () => {
    if (!auth.currentUser) return;
    setLoading(true);
    setActionError("");
    try {
      const [ovRes, regRes, linkRes, dirRes, trRes] = await Promise.all([
        authFetch("/api/ecosystem/admin/overview"),
        authFetch("/api/ecosystem/admin/registrations"),
        authFetch("/api/ecosystem/admin/parent-links"),
        authFetch("/api/ecosystem/admin/directory"),
        authFetch("/api/ecosystem/transport/snapshot"),
      ]);
      if (ovRes.ok) setOverview(await ovRes.json());
      if (regRes.ok) setRegistrations(await regRes.json());
      if (linkRes.ok) setParentLinks(await linkRes.json());
      if (dirRes.ok) setDirectory(await dirRes.json());
      if (trRes.ok) setTransportSnap(await trRes.json());
    } catch (err: any) {
      setActionError(err?.message || "Unable to load verification records.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isFirebaseSessionActive) {
      void loadAllEcosystemData();
    }
  }, [isFirebaseSessionActive, loadAllEcosystemData]);

  useEffect(() => {
    const onRealtime = () => {
      if (auth.currentUser) {
        void loadAllEcosystemData();
      }
    };
    window.addEventListener("eduhub-realtime", onRealtime);
    return () => window.removeEventListener("eduhub-realtime", onRealtime);
  }, [loadAllEcosystemData]);

  const filteredRegistrations = useMemo(() => {
    if (regFilter === "ALL") return registrations;
    return registrations.filter((r) => r.status === regFilter);
  }, [registrations, regFilter]);

  const selectedRouteForAssign = useMemo(
    () => (transportSnap.routes || []).find((r: any) => r.id === trRouteId),
    [transportSnap.routes, trRouteId]
  );

  const handleBusChangeForStudent = (newBusId: string) => {
    setTrBusId(newBusId);
    const foundBus = (transportSnap.buses || []).find((b: any) => b.id === newBusId);
    if (foundBus?.routeId) {
      setTrRouteId(foundBus.routeId);
      const rt = (transportSnap.routes || []).find((r: any) => r.id === foundBus.routeId);
      if (rt?.stops?.length) {
        setTrPickupStopId(rt.stops[0].id);
        setTrDropoffStopId(rt.stops[rt.stops.length - 1].id);
      }
    }
  };

  const showToast = (msg: string) => {
    setActionSuccess(msg);
    setActionError("");
    triggerPushSimulation("Admin Control Update", msg);
    setTimeout(() => setActionSuccess(""), 4500);
  };

  const handleReviewApplication = async (
    app: any,
    decision: "APPROVED" | "CHANGES_REQUESTED" | "REJECTED" | "UNDER_REVIEW"
  ) => {
    setActionError("");
    try {
      const res = await authFetch(`/api/ecosystem/admin/registrations/${app.id}/review`, {
        method: "POST",
        body: JSON.stringify({
          decision,
          reviewNotes: reviewNotesMap[app.id] || "",
          expectedVersion: app.version,
          assignedClassId: classOverrideMap[app.id] || app.requestedClassId || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error || "Unable to review application.");
        return;
      }
      showToast(`Application ${app.referenceCode} updated to ${decision}.`);
      await loadAllEcosystemData();
    } catch (err: any) {
      setActionError(err?.message || "Failed to submit review.");
    }
  };

  const handleVerifyParentLink = async (linkId: string, decision: "APPROVED" | "REJECTED") => {
    setActionError("");
    try {
      const res = await authFetch(`/api/ecosystem/admin/parent-links/${linkId}/verify`, {
        method: "POST",
        body: JSON.stringify({ decision }),
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error || "Failed to verify parent link.");
        return;
      }
      showToast(`Parent guardianship link ${decision.toLowerCase()}.`);
      await loadAllEcosystemData();
    } catch (err: any) {
      setActionError(err?.message || "Verification error.");
    }
  };

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await authFetch("/api/ecosystem/admin/classes", {
        method: "POST",
        body: JSON.stringify({
          code: newClassCode,
          grade: newClassGrade,
          division: newClassDivision,
          classTeacherId: newClassTeacherId || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error || "Failed to create class.");
        return;
      }
      setNewClassCode("");
      showToast(`Created class ${data.code}.`);
      await loadAllEcosystemData();
    } catch (err: any) {
      setActionError(err?.message || "Class creation failed.");
    }
  };

  const handleAssignTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await authFetch("/api/ecosystem/admin/teacher-assignments", {
        method: "POST",
        body: JSON.stringify({
          teacherId: assignTeacherId,
          classId: assignClassId,
          subjectId: assignSubjectId,
          isClassTeacher: assignIsClassTeacher,
        }),
      });
      if (!res.ok) {
        const d = await res.json();
        setActionError(d.error || "Failed to assign teacher.");
        return;
      }
      showToast("Teacher assigned to class and synced to registration catalog.");
      await loadAllEcosystemData();
    } catch (err: any) {
      setActionError(err?.message || "Assignment failed.");
    }
  };

  const handleReassignStudentClass = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await authFetch(`/api/ecosystem/admin/students/${reassignStuId}/class`, {
        method: "POST",
        body: JSON.stringify({ classId: reassignTargetClassId }),
      });
      const d = await res.json();
      if (!res.ok) {
        setActionError(d.error || "Failed to reassign student class.");
        return;
      }
      showToast("Student class updated and synced to student & parent dashboards.");
      await loadAllEcosystemData();
    } catch (err: any) {
      setActionError(err?.message || "Reassignment failed.");
    }
  };

  const handleRegisterBus = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await authFetch("/api/ecosystem/transport/buses", {
        method: "POST",
        body: JSON.stringify({
          busNumber,
          plateNumber,
          capacity: Number(busCapacity || 40),
          driverId: busDriverId || null,
          routeId: busRouteId || null,
        }),
      });
      const d = await res.json();
      if (!res.ok) {
        setActionError(d.error || "Failed to register bus.");
        return;
      }
      setBusNumber("");
      setPlateNumber("");
      showToast(`Registered ${d.busNumber} into fleet.`);
      await loadAllEcosystemData();
    } catch (err: any) {
      setActionError(err?.message || "Bus registration failed.");
    }
  };

  const handleAssignStudentTransport = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await authFetch("/api/ecosystem/transport/assign-student", {
        method: "POST",
        body: JSON.stringify({
          studentId: trStudentId,
          busId: trBusId,
          routeId: trRouteId,
          pickupStopId: trPickupStopId || null,
          dropoffStopId: trDropoffStopId || null,
        }),
      });
      if (!res.ok) {
        const d = await res.json();
        setActionError(d.error || "Failed to assign transport.");
        return;
      }
      showToast("Student transport assignment saved (Bus -> Route -> Pickup -> Drop-off).");
      await loadAllEcosystemData();
    } catch (err: any) {
      setActionError(err?.message || "Transport assignment failed.");
    }
  };

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await authFetch("/api/ecosystem/admin/admins", {
        method: "POST",
        body: JSON.stringify({
          fullName: admFullName,
          username: admUsername,
          email: admEmail,
          department: admDepartment,
          adminLevel: admLevel,
        }),
      });
      const d = await res.json();
      if (!res.ok) {
        setActionError(d.error || "Admin creation blocked.");
        return;
      }
      setAdmFullName("");
      setAdmUsername("");
      setAdmEmail("");
      showToast(`Provisioned ${admLevel} account for ${d.profile.fullName}.`);
      await loadAllEcosystemData();
    } catch (err: any) {
      setActionError(err?.message || "Failed to provision admin.");
    }
  };

  const handleToggleAccountStatus = async (profileId: string, nextStatus: "ACTIVE" | "SUSPENDED") => {
    try {
      const res = await authFetch(`/api/ecosystem/admin/profiles/${profileId}/status`, {
        method: "POST",
        body: JSON.stringify({ accountStatus: nextStatus }),
      });
      if (!res.ok) {
        const d = await res.json();
        setActionError(d.error || "Failed to update account status.");
        return;
      }
      showToast(`Account marked ${nextStatus}.`);
      await loadAllEcosystemData();
    } catch (err: any) {
      setActionError(err?.message || "Status update failed.");
    }
  };

  const profileMap = useMemo(() => {
    const map: Record<string, any> = {};
    for (const p of directory.profiles || []) map[p.id] = p;
    return map;
  }, [directory.profiles]);

  if (!isFirebaseSessionActive) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-800/60 rounded-3xl p-8 text-center space-y-4">
        <div className="mx-auto w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 flex items-center justify-center">
          <Lock className="h-6 w-6" />
        </div>
        <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
          Sign In With Verified Administrator Credentials
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-lg mx-auto leading-relaxed">
          You are currently previewing via the quick role switcher. To review pending student/teacher/driver registrations, approve parent-student links, reassign classes, or audit changes in PostgreSQL, please sign in through the Login screen using your verified Firebase Administrator account (e.g.{" "}
          <span className="font-mono font-bold text-slate-700 dark:text-slate-200">justforaitute@gmail.com</span>).
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6" id="ecosystem-admin-center">
      {/* Real-time Server-Derived Overview Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {[
          { label: "Students", value: overview?.totalStudents ?? 0, tone: "text-indigo-600" },
          { label: "Teachers", value: overview?.totalTeachers ?? 0, tone: "text-emerald-600" },
          { label: "Parents", value: overview?.totalParents ?? 0, tone: "text-amber-600" },
          { label: "Drivers", value: overview?.activeDrivers ?? 0, tone: "text-sky-600" },
          { label: "Pending Reg", value: overview?.pendingApplications ?? 0, tone: "text-rose-600" },
          { label: "Parent Links", value: overview?.pendingParentLinks ?? 0, tone: "text-orange-600" },
          { label: "Active Trips", value: overview?.activeTrips ?? 0, tone: "text-violet-600" },
          { label: "Roadblocks", value: overview?.activeRoadblocks ?? 0, tone: "text-red-600" },
        ].map((item) => (
          <div
            key={item.label}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5"
          >
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              {item.label}
            </span>
            <span className={`text-xl font-black font-mono mt-0.5 block ${item.tone}`}>
              {item.value}
            </span>
          </div>
        ))}
      </div>

      {/* Feedback Alerts */}
      {actionError && (
        <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}
      {actionSuccess && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* Sub-Section Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5 bg-slate-100 dark:bg-slate-950 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800">
          {[
            { id: "registrations", label: `Registrations (${registrations.filter((r) => r.status === "PENDING").length})`, icon: UserCheck },
            { id: "parent_links", label: `Parent Links (${parentLinks.filter((l) => l.status === "PENDING").length})`, icon: Link2 },
            { id: "academics", label: "Classes & Reassignment", icon: BookOpen },
            { id: "transport", label: "Bus & Student Routing", icon: Bus },
            { id: "admins", label: "Accounts & Admins", icon: ShieldCheck },
            { id: "audit", label: "Audit Trail", icon: ClipboardList },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSection(tab.id as SubSection)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                  section === tab.id
                    ? "bg-purple-600 text-white shadow-xs"
                    : "text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-900"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => void loadAllEcosystemData()}
          disabled={loading}
          className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
        </button>
      </div>

      {/* SECTION 1: REGISTRATION QUEUE */}
      {section === "registrations" && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                Registration Verification Queue
              </h3>
              <p className="text-xs text-slate-500">
                Review incoming Student, Teacher, Parent, and Bus Driver registrations before granting portal access.
              </p>
            </div>
            <div className="flex gap-1 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl text-xs font-bold">
              {["PENDING", "CHANGES_REQUESTED", "APPROVED", "REJECTED", "ALL"].map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setRegFilter(f)}
                  className={`px-2.5 py-1 rounded-lg cursor-pointer ${
                    regFilter === f
                      ? "bg-white dark:bg-slate-800 text-purple-600 font-black"
                      : "text-slate-500"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {filteredRegistrations.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400">
              No {regFilter.toLowerCase()} applications at the moment.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredRegistrations.map((app) => (
                <div
                  key={app.id}
                  className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 space-y-3"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[11px] font-black text-purple-600 dark:text-purple-400">
                          {app.referenceCode}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-[10px] font-bold uppercase">
                          {app.requestedRole}
                        </span>
                        <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                          {app.applicant?.fullName}
                        </span>
                        <span className="text-xs font-mono text-slate-500">
                          @{app.applicant?.username}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        Email: {app.applicant?.email} · Phone: {app.applicant?.phone || "N/A"} · DOB:{" "}
                        {app.applicant?.dateOfBirth || "N/A"} · Status:{" "}
                        <strong className="text-slate-800 dark:text-slate-200">{app.status}</strong>
                      </p>
                    </div>

                    {app.requestedRole === "student" && app.status !== "APPROVED" && (
                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-slate-500 font-semibold">Assign Class:</span>
                        <select
                          value={classOverrideMap[app.id] ?? app.requestedClassId ?? ""}
                          onChange={(e) =>
                            setClassOverrideMap((prev) => ({ ...prev, [app.id]: e.target.value }))
                          }
                          className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-semibold"
                        >
                          <option value="">Keep requested class</option>
                          {(directory.classes || []).map((cls: any) => (
                            <option key={cls.id} value={cls.id}>
                              {cls.grade} — {cls.code}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>

                  {/* Role-specific submitted details */}
                  <div className="text-xs bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-3 font-mono text-slate-600 dark:text-slate-300 flex flex-wrap gap-x-4 gap-y-1">
                    {Object.entries(app.payload || {}).map(([k, v]) => (
                      <span key={k}>
                        <strong className="text-slate-400">{k}:</strong>{" "}
                        {Array.isArray(v) ? v.join(", ") : String(v || "-")}
                      </span>
                    ))}
                  </div>

                  {app.status !== "APPROVED" && app.status !== "REJECTED" && (
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
                      <input
                        type="text"
                        placeholder="Optional review note or requested correction..."
                        value={reviewNotesMap[app.id] || ""}
                        onChange={(e) =>
                          setReviewNotesMap((prev) => ({ ...prev, [app.id]: e.target.value }))
                        }
                        className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => void handleReviewApplication(app, "APPROVED")}
                        className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleReviewApplication(app, "CHANGES_REQUESTED")}
                        className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <MessageSquareWarning className="h-3.5 w-3.5" /> Request Changes
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleReviewApplication(app, "REJECTED")}
                        className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <XCircle className="h-3.5 w-3.5" /> Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SECTION 2: PARENT-STUDENT LINK VERIFICATION */}
      {section === "parent_links" && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-4">
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Link2 className="h-4 w-4 text-amber-600" /> Parent-Student Guardianship Requests
          </h3>
          {parentLinks.length === 0 ? (
            <p className="text-xs text-slate-400 py-8 text-center">
              No parent-student link requests recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {parentLinks.map((lnk) => (
                <div
                  key={lnk.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">
                      {lnk.parentName} ({lnk.parentEmail}) →{" "}
                      <span className="text-indigo-600 dark:text-indigo-400">{lnk.studentName}</span>{" "}
                      <span className="font-mono text-slate-400">({lnk.studentArkId})</span>
                    </p>
                    <p className="text-slate-500 mt-0.5">
                      Relationship: {lnk.relationship} · Class: {lnk.studentClass || "Unassigned"} · Status:{" "}
                      <strong>{lnk.status}</strong>
                    </p>
                  </div>
                  {lnk.status === "PENDING" && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => void handleVerifyParentLink(lnk.id, "APPROVED")}
                        className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                      >
                        Approve Link
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleVerifyParentLink(lnk.id, "REJECTED")}
                        className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SECTION 3: CLASSES, TEACHER ASSIGNMENT & STUDENT REASSIGNMENT */}
      {section === "academics" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Create Class */}
          <form
            onSubmit={handleCreateClass}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 space-y-3 text-xs"
          >
            <h4 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Plus className="h-4 w-4 text-purple-600" /> Create Dynamic Class
            </h4>
            <input
              type="text"
              required
              placeholder="Class Code (e.g. 9A2)"
              value={newClassCode}
              onChange={(e) => setNewClassCode(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                placeholder="Grade (Grade 9)"
                value={newClassGrade}
                onChange={(e) => setNewClassGrade(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
              />
              <input
                type="text"
                required
                placeholder="Division (A2)"
                value={newClassDivision}
                onChange={(e) => setNewClassDivision(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
              />
            </div>
            <select
              value={newClassTeacherId}
              onChange={(e) => setNewClassTeacherId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
            >
              <option value="">Optional Class Teacher...</option>
              {(directory.teachers || []).map((t: any) => (
                <option key={t.id} value={t.id}>
                  {profileMap[t.profileId]?.fullName || t.employeeId} ({t.specialization})
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl cursor-pointer"
            >
              Create Class in Catalog
            </button>
          </form>

          {/* Assign Teacher to Class */}
          <form
            onSubmit={handleAssignTeacher}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 space-y-3 text-xs"
          >
            <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
              Assign Teacher to Class & Subject
            </h4>
            <select
              required
              value={assignTeacherId}
              onChange={(e) => setAssignTeacherId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
            >
              <option value="">Select Teacher...</option>
              {(directory.teachers || []).map((t: any) => (
                <option key={t.id} value={t.id}>
                  {profileMap[t.profileId]?.fullName || t.employeeId}
                </option>
              ))}
            </select>
            <select
              required
              value={assignClassId}
              onChange={(e) => setAssignClassId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
            >
              <option value="">Select Class...</option>
              {(directory.classes || []).map((c: any) => (
                <option key={c.id} value={c.id}>
                  {c.grade} — {c.code}
                </option>
              ))}
            </select>
            <select
              required
              value={assignSubjectId}
              onChange={(e) => setAssignSubjectId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
            >
              <option value="">Select Subject...</option>
              {(directory.subjects || []).map((s: any) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.code})
                </option>
              ))}
            </select>
            <label className="flex items-center gap-2 font-semibold">
              <input
                type="checkbox"
                checked={assignIsClassTeacher}
                onChange={(e) => setAssignIsClassTeacher(e.target.checked)}
              />
              Set as Primary Class Teacher (shown in registration)
            </label>
            <button
              type="submit"
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl cursor-pointer"
            >
              Save Teacher Assignment
            </button>
          </form>

          {/* Reassign Student Class */}
          <form
            onSubmit={handleReassignStudentClass}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 space-y-3 text-xs"
          >
            <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
              Reassign Student Class
            </h4>
            <p className="text-slate-500">
              Updates the student&apos;s enrolled grade/division immediately across Student &amp; Parent portals.
            </p>
            <select
              required
              value={reassignStuId}
              onChange={(e) => setReassignStuId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
            >
              <option value="">Select Student...</option>
              {(directory.students || []).map((s: any) => (
                <option key={s.id} value={s.id}>
                  {profileMap[s.profileId]?.fullName || s.rollNumber} ({s.grade} {s.division})
                </option>
              ))}
            </select>
            <select
              required
              value={reassignTargetClassId}
              onChange={(e) => setReassignTargetClassId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
            >
              <option value="">Move to New Class...</option>
              {(directory.classes || []).map((c: any) => (
                <option key={c.id} value={c.id}>
                  {c.grade} — {c.code}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl cursor-pointer"
            >
              Reassign &amp; Notify Student
            </button>
          </form>
        </div>
      )}

      {/* SECTION 4: BUS & STUDENT ROUTING WORKFLOW */}
      {section === "transport" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Student -> Bus -> Route -> Pickup -> Drop-off Workflow */}
          <form
            onSubmit={handleAssignStudentTransport}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-3 text-xs"
          >
            <h4 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Bus className="h-4 w-4 text-amber-600" />
              Student Transport Assignment Workflow
            </h4>
            <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono text-slate-400">
              <span>STUDENT</span>
              <ArrowRight className="h-3 w-3" />
              <span>BUS</span>
              <ArrowRight className="h-3 w-3" />
              <span>ROUTE</span>
              <ArrowRight className="h-3 w-3" />
              <span>PICKUP STOP</span>
              <ArrowRight className="h-3 w-3" />
              <span>DROP-OFF STOP</span>
            </div>

            <select
              required
              value={trStudentId}
              onChange={(e) => setTrStudentId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
            >
              <option value="">1. Select Student...</option>
              {(directory.students || []).map((s: any) => (
                <option key={s.id} value={s.id}>
                  {profileMap[s.profileId]?.fullName || s.rollNumber} ({s.grade} {s.division})
                </option>
              ))}
            </select>

            <select
              required
              value={trBusId}
              onChange={(e) => handleBusChangeForStudent(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
            >
              <option value="">2. Select Bus...</option>
              {(transportSnap.buses || []).map((b: any) => (
                <option key={b.id} value={b.id}>
                  {b.busNumber} ({b.plateNumber})
                </option>
              ))}
            </select>

            <select
              required
              value={trRouteId}
              onChange={(e) => setTrRouteId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
            >
              <option value="">3. Select Route...</option>
              {(transportSnap.routes || []).map((r: any) => (
                <option key={r.id} value={r.id}>
                  {r.code} — {r.name}
                </option>
              ))}
            </select>

            <div className="grid grid-cols-2 gap-2">
              <select
                value={trPickupStopId}
                onChange={(e) => setTrPickupStopId(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
              >
                <option value="">4. Pickup Stop...</option>
                {(selectedRouteForAssign?.stops || []).map((st: any) => (
                  <option key={st.id} value={st.id}>
                    #{st.stopOrder} {st.name}
                  </option>
                ))}
              </select>
              <select
                value={trDropoffStopId}
                onChange={(e) => setTrDropoffStopId(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
              >
                <option value="">5. Drop-off Stop...</option>
                {(selectedRouteForAssign?.stops || []).map((st: any) => (
                  <option key={st.id} value={st.id}>
                    #{st.stopOrder} {st.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl cursor-pointer"
            >
              Save Student Bus Assignment
            </button>
          </form>

          {/* Register New Bus */}
          <form
            onSubmit={handleRegisterBus}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-3 text-xs"
          >
            <h4 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Plus className="h-4 w-4 text-sky-600" /> Register New School Bus &amp; Assign Driver
            </h4>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                required
                placeholder="BUS-205"
                value={busNumber}
                onChange={(e) => setBusNumber(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
              />
              <input
                type="text"
                required
                placeholder="Plate Number"
                value={plateNumber}
                onChange={(e) => setPlateNumber(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
              />
              <input
                type="number"
                min={10}
                max={80}
                value={busCapacity}
                onChange={(e) => setBusCapacity(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
              />
            </div>
            <select
              value={busDriverId}
              onChange={(e) => setBusDriverId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
            >
              <option value="">Assign Approved Driver...</option>
              {(transportSnap.drivers || []).map((d: any) => (
                <option key={d.driverId} value={d.driverId}>
                  {d.fullName} ({d.licenseNumber})
                </option>
              ))}
            </select>
            <select
              value={busRouteId}
              onChange={(e) => setBusRouteId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
            >
              <option value="">Assign Route...</option>
              {(transportSnap.routes || []).map((r: any) => (
                <option key={r.id} value={r.id}>
                  {r.code} — {r.name}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="w-full py-2.5 bg-sky-600 hover:bg-sky-700 text-white font-bold rounded-xl cursor-pointer"
            >
              Register Bus Vehicle
            </button>
          </form>
        </div>
      )}

      {/* SECTION 5: ACCOUNT GOVERNANCE & SUPER ADMIN PROVISIONING */}
      {section === "admins" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleCreateAdmin}
            className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-3 text-xs"
          >
            <h4 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-purple-600" /> Super Admin Account Provisioning
            </h4>
            <p className="text-slate-500">
              Admin accounts cannot self-register. Only an active Super Administrator ({currentUser?.ecosystemContext?.adminLevel || "SUPER_ADMIN"}) can provision new administrators.
            </p>
            <input
              type="text"
              required
              placeholder="Full Name"
              value={admFullName}
              onChange={(e) => setAdmFullName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                placeholder="Username"
                value={admUsername}
                onChange={(e) => setAdmUsername(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
              />
              <input
                type="email"
                required
                placeholder="admin.new@eduhub.com"
                value={admEmail}
                onChange={(e) => setAdmEmail(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                placeholder="Department"
                value={admDepartment}
                onChange={(e) => setAdmDepartment(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
              />
              <select
                value={admLevel}
                onChange={(e) => setAdmLevel(e.target.value as any)}
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
              >
                <option value="ACADEMIC_ADMIN">ACADEMIC_ADMIN</option>
                <option value="CLASS_ADMIN">CLASS_ADMIN</option>
                <option value="TRANSPORT_ADMIN">TRANSPORT_ADMIN</option>
                <option value="SUPER_ADMIN">SUPER_ADMIN</option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl cursor-pointer"
            >
              Provision Administrator Account
            </button>
          </form>

          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-3 text-xs">
            <h4 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Users className="h-4 w-4 text-purple-600" /> Directory Account Governance ({(directory.profiles || []).length})
            </h4>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[380px] overflow-y-auto pr-1">
              {(directory.profiles || []).map((p: any) => (
                <div key={p.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">
                      {p.fullName} <span className="font-mono text-slate-400">@{p.username}</span>
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {p.role.toUpperCase()} · {p.email} · Status: <strong>{p.accountStatus}</strong>
                    </p>
                  </div>
                  {p.accountStatus === "ACTIVE" ? (
                    <button
                      type="button"
                      onClick={() => void handleToggleAccountStatus(p.id, "SUSPENDED")}
                      className="px-2.5 py-1 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600 font-bold cursor-pointer"
                    >
                      Suspend
                    </button>
                  ) : p.accountStatus === "SUSPENDED" ? (
                    <button
                      type="button"
                      onClick={() => void handleToggleAccountStatus(p.id, "ACTIVE")}
                      className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 font-bold cursor-pointer"
                    >
                      Reactivate
                    </button>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 6: SECURITY AUDIT TRAIL */}
      {section === "audit" && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-3 text-xs">
          <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
            Recent Administrative &amp; Operational Audit Trail
          </h4>
          <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[420px] overflow-y-auto">
            {(overview?.recentAudit || []).map((log: any) => (
              <div key={log.id} className="py-2.5 flex items-center justify-between gap-4">
                <div>
                  <span className="font-mono font-bold text-purple-600 dark:text-purple-400">
                    {log.action}
                  </span>
                  <span className="text-slate-500 ml-2">
                    ({log.actorRole} · {log.targetType})
                  </span>
                </div>
                <span className="font-mono text-[10px] text-slate-400">
                  {new Date(log.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
