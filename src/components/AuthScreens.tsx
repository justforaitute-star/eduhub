import React, { useEffect, useMemo, useState } from "react";
import { useApp } from "../AppContext";
import { auth, createUserWithEmailAndPassword } from "../firebase";
import {
  GraduationCap,
  Briefcase,
  Users,
  Shield,
  Mail,
  Lock,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  BookOpen,
  Eye,
  EyeOff,
  Bus,
  Clock,
  AlertTriangle,
} from "lucide-react";
import { UserRole } from "../types";

interface CatalogClass {
  id: string;
  code: string;
  grade: string;
  division: string;
  classTeacherId: string | null;
}

interface CatalogSubject {
  id: string;
  code: string;
  name: string;
}

interface CatalogTeacher {
  teacherId: string;
  profileId: string;
  fullName: string;
  specialization: string | null;
  department: string | null;
}

interface CatalogTeacherAssignment {
  teacherId: string;
  classId: string;
  subjectId: string;
  isClassTeacher: boolean;
}

interface CatalogRoute {
  id: string;
  code: string;
  name: string;
}

export const AuthScreens: React.FC = () => {
  const {
    login,
    resetPassword,
    loginWithGoogle,
    loginWithFirebase,
    triggerPushSimulation,
  } = useApp();

  const [activeTab, setActiveTab] = useState<UserRole>("student");
  const [isRegistering, setIsRegistering] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isSubmittingReg, setIsSubmittingReg] = useState(false);

  // Dynamic Catalog from PostgreSQL
  const [classes, setClasses] = useState<CatalogClass[]>([]);
  const [subjects, setSubjects] = useState<CatalogSubject[]>([]);
  const [teachers, setTeachers] = useState<CatalogTeacher[]>([]);
  const [teacherAssignments, setTeacherAssignments] = useState<CatalogTeacherAssignment[]>([]);
  const [routes, setRoutes] = useState<CatalogRoute[]>([]);

  useEffect(() => {
    let active = true;
    fetch("/api/ecosystem/catalog")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setClasses(data.classes || []);
        setSubjects(data.subjects || []);
        setTeachers(data.teachers || []);
        setTeacherAssignments(data.teacherClassAssignments || []);
        setRoutes(data.routes || []);
      })
      .catch((err) => console.error("Failed to fetch dynamic school catalog:", err));
    return () => {
      active = false;
    };
  }, []);

  // Login form inputs (supports username OR email)
  const [emailOrUsername, setEmailOrUsername] = useState("student@eduhub.com");
  const [password, setPassword] = useState("••••••••");
  const [loginError, setLoginError] = useState("");
  const [accountNotice, setAccountNotice] = useState<{
    status: string;
    message: string;
    referenceCode?: string;
  } | null>(null);
  const [registerError, setRegisterError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Registration form fields
  const [regRole, setRegRole] = useState<UserRole>("student");
  const [regName, setRegName] = useState("");
  const [regDob, setRegDob] = useState("2011-05-14");
  const [regUsername, setRegUsername] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regNationalId, setRegNationalId] = useState("");

  // Student-specific fields
  const [regClassId, setRegClassId] = useState("");
  const [regTeacherId, setRegTeacherId] = useState("");
  const [regGuardianContact, setRegGuardianContact] = useState("");

  // Teacher-specific fields
  const [regEmployeeId, setRegEmployeeId] = useState("");
  const [regSpecialization, setRegSpecialization] = useState("");
  const [regRequestedClassIds, setRegRequestedClassIds] = useState<string[]>([]);

  // Parent-specific fields
  const [regRelation, setRegRelation] = useState("Mother");
  const [regChildIdentifier, setRegChildIdentifier] = useState("");

  // Driver-specific fields
  const [regLicenseNumber, setRegLicenseNumber] = useState("");
  const [regLicenseExpiry, setRegLicenseExpiry] = useState("2029-12-31");
  const [regRequestedBus, setRegRequestedBus] = useState("");
  const [regRequestedPlate, setRegRequestedPlate] = useState("");
  const [regBusCapacity, setRegBusCapacity] = useState("40");
  const [regRequestedRouteId, setRegRequestedRouteId] = useState("");
  const [regEmergencyContact, setRegEmergencyContact] = useState("");

  // Forgot password inputs
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotStatus, setForgotStatus] = useState({ success: false, message: "" });

  // Auto-calculated age from Date of Birth
  const calculatedAge = useMemo(() => {
    if (!regDob) return null;
    const dob = new Date(regDob);
    if (Number.isNaN(dob.getTime())) return null;
    const diff = Date.now() - dob.getTime();
    return Math.max(4, Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000)));
  }, [regDob]);

  // Filter verified class teachers for the chosen student class (e.g., Grade 8B3 -> Sarah Marcus)
  const filteredClassTeachers = useMemo(() => {
    if (!regClassId) return teachers;
    const selectedClass = classes.find((c) => c.id === regClassId);
    const assignedIds = new Set(
      teacherAssignments
        .filter((a) => a.classId === regClassId && a.isClassTeacher)
        .map((a) => a.teacherId)
    );
    if (selectedClass?.classTeacherId) {
      assignedIds.add(selectedClass.classTeacherId);
    }
    const matching = teachers.filter((t) => assignedIds.has(t.teacherId));
    return matching.length > 0 ? matching : teachers;
  }, [regClassId, classes, teachers, teacherAssignments]);

  useEffect(() => {
    if (classes.length > 0 && !regClassId) {
      const preferred = classes.find((c) => c.code === "8B3") || classes[0];
      setRegClassId(preferred.id);
    }
  }, [classes, regClassId]);

  useEffect(() => {
    if (filteredClassTeachers.length > 0) {
      setRegTeacherId(filteredClassTeachers[0].teacherId);
    } else {
      setRegTeacherId("");
    }
  }, [filteredClassTeachers]);

  useEffect(() => {
    if (subjects.length > 0 && !regSpecialization) {
      setRegSpecialization(subjects[0].name);
    }
  }, [subjects, regSpecialization]);

  useEffect(() => {
    if (routes.length > 0 && !regRequestedRouteId) {
      setRegRequestedRouteId(routes[0].id);
    }
  }, [routes, regRequestedRouteId]);

  const handleTabChange = (role: UserRole) => {
    setActiveTab(role);
    setLoginError("");
    setAccountNotice(null);
    if (role === "student") setEmailOrUsername("student@eduhub.com");
    else if (role === "teacher") setEmailOrUsername("teacher@eduhub.com");
    else if (role === "parent") setEmailOrUsername("parent@eduhub.com");
    else if (role === "admin") setEmailOrUsername("admin@eduhub.com");
    else if (role === "driver") setEmailOrUsername("driver@eduhub.com");
  };

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    setLoginError("");
    const res = await loginWithGoogle();
    setIsGoogleLoading(false);
    if (!res.success) {
      setLoginError(res.error || "Failed to sign in with Google.");
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setAccountNotice(null);
    if (!emailOrUsername.trim()) {
      setLoginError("Please enter your username or email address.");
      return;
    }

    let resolvedEmail = emailOrUsername.trim();
    try {
      const lookupRes = await fetch("/api/ecosystem/auth/resolve-identifier", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: resolvedEmail }),
      });
      if (lookupRes.ok) {
        const profileMeta = await lookupRes.json();
        resolvedEmail = profileMeta.email || resolvedEmail;
        if (profileMeta.accountStatus && profileMeta.accountStatus !== "ACTIVE") {
          setAccountNotice({
            status: profileMeta.accountStatus,
            message:
              profileMeta.accountStatus === "SUSPENDED"
                ? "Your EduHub account has been suspended by an Administrator. Please contact the Registrar Office."
                : profileMeta.accountStatus === "REJECTED"
                ? "Your registration application was declined by the Administrator."
                : "Your application is currently awaiting Administrator verification before portal access is unlocked.",
          });
          return;
        }
      }
    } catch {
      // Fallback cleanly to standard Firebase / local lookup
    }

    const res = await loginWithFirebase(resolvedEmail, password);
    if (!res.success) {
      setLoginError(res.error || "No active profile matches these credentials.");
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegisterError("");

    if (regRole === "admin") {
      setRegisterError(
        "Administrator accounts cannot be created publicly. An existing Super Administrator must provision them."
      );
      return;
    }

    if (!regName.trim() || !regUsername.trim() || !regPassword || regPassword.length < 6) {
      setRegisterError("Full legal name, username, and a password (6+ characters) are required.");
      return;
    }

    const normalizedUsername = regUsername.trim().toLowerCase().replace(/\s+/g, ".");
    const effectiveEmail =
      regEmail.trim().toLowerCase() || `${normalizedUsername}@eduhub.local`;

    setIsSubmittingReg(true);
    try {
      let firebaseUid: string | null = null;
      try {
        const cred = await createUserWithEmailAndPassword(auth, effectiveEmail, regPassword);
        firebaseUid = cred.user.uid;
      } catch (fbErr: any) {
        if (fbErr?.code !== "auth/email-already-in-use") {
          console.warn("Firebase Auth registration deferred:", fbErr?.message);
        }
      }

      const selectedClass = classes.find((c) => c.id === regClassId);
      const payload: Record<string, unknown> = {
        calculatedAge,
        grade: selectedClass?.grade || "",
        division: selectedClass?.division || "",
        classCode: selectedClass?.code || "",
        guardianContact: regGuardianContact,
        employeeId: regEmployeeId,
        specialization: regSpecialization,
        requestedClassIds: regRequestedClassIds,
        relationship: regRelation,
        childIdentifier: regChildIdentifier,
        licenseNumber: regLicenseNumber,
        licenseExpiry: regLicenseExpiry,
        requestedBusNumber: regRequestedBus,
        requestedPlateNumber: regRequestedPlate,
        requestedCapacity: Number(regBusCapacity || 40),
        requestedRouteId: regRequestedRouteId,
        emergencyContact: regEmergencyContact,
      };

      const res = await fetch("/api/ecosystem/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uid: firebaseUid,
          role: regRole,
          fullName: regName.trim(),
          username: normalizedUsername,
          email: effectiveEmail,
          phone: regPhone.trim(),
          nationalId: regNationalId.trim(),
          dateOfBirth: regDob,
          requestedClassId: regRole === "student" ? regClassId || null : null,
          requestedTeacherId: regRole === "student" ? regTeacherId || null : null,
          payload,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setRegisterError(data.error || "Registration submission failed.");
        setIsSubmittingReg(false);
        return;
      }

      setAccountNotice({
        status: "PENDING",
        referenceCode: data.application?.referenceCode,
        message: `Application ${data.application?.referenceCode} submitted! Your ${regRole} account is now PENDING administrator approval.`,
      });
      setIsRegistering(false);
      triggerPushSimulation(
        "Application Submitted",
        `Ref ${data.application?.referenceCode} queued for Admin review.`
      );
    } catch (err: any) {
      setRegisterError(err?.message || "Unable to complete registration.");
    } finally {
      setIsSubmittingReg(false);
    }
  };

  const handleForgotPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail) return;
    const res = resetPassword(forgotEmail);
    setForgotStatus(res);
  };

  const handleQuickDemoJoin = (demoEmail: string, role: UserRole) => {
    setEmailOrUsername(demoEmail);
    setActiveTab(role);
    setAccountNotice(null);
    login(demoEmail);
  };

  const getRoleColors = (role: UserRole) => {
    switch (role) {
      case "student":
        return {
          bg: "bg-indigo-600 hover:bg-indigo-700",
          bgLight: "bg-indigo-50 dark:bg-indigo-950/30",
        };
      case "teacher":
        return {
          bg: "bg-emerald-600 hover:bg-emerald-700",
          bgLight: "bg-emerald-50 dark:bg-emerald-950/30",
        };
      case "parent":
        return {
          bg: "bg-amber-600 hover:bg-amber-700",
          bgLight: "bg-amber-50 dark:bg-amber-950/30",
        };
      case "admin":
        return {
          bg: "bg-purple-600 hover:bg-purple-700",
          bgLight: "bg-purple-50 dark:bg-purple-950/30",
        };
      case "driver":
        return {
          bg: "bg-sky-600 hover:bg-sky-700",
          bgLight: "bg-sky-50 dark:bg-sky-950/30",
        };
    }
  };

  const scheme = getRoleColors(activeTab);

  return (
    <div
      className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4 transition-colors duration-300"
      id="auth-panel"
    >
      <div
        className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-12 bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-800 overflow-hidden"
        id="login-auth-card"
      >
        {/* LEFT BRANDING COLUMN */}
        <div
          className="md:col-span-5 bg-linear-to-br from-indigo-700 via-indigo-900 to-slate-900 text-white p-8 md:p-12 flex flex-col justify-between relative overflow-hidden"
          id="auth-branding"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-16 -mt-16"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-500/15 rounded-full blur-3xl -ml-20 -mb-20"></div>

          <div className="flex items-center gap-2.5 z-10">
            <div className="h-10 w-10 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20">
              <BookOpen className="h-5 w-5 text-white" />
            </div>
            <span className="font-extrabold text-2xl tracking-tight text-white font-sans">
              Edu<span className="text-indigo-300">Hub</span>
            </span>
          </div>

          <div className="my-12 z-10">
            <h2 className="text-3xl font-extrabold tracking-tight font-sans leading-tight">
              An all-in-one smart school ecosystem.
            </h2>
            <p className="text-sm text-indigo-150 mt-4 leading-relaxed font-sans">
              Connect five school roles, verified registrations, academic classes, parent-student links, and live bus tracking in one unified campus workspace.
            </p>

            <div className="grid grid-cols-2 gap-4 mt-8 pt-6 border-t border-white/10">
              <div>
                <p className="text-xl font-bold font-mono">{classes.length || 5} Classes</p>
                <p className="text-xs text-indigo-200">Verified Rosters</p>
              </div>
              <div>
                <p className="text-xl font-bold font-mono">5 Portals</p>
                <p className="text-xs text-indigo-200">Role-Based Access</p>
              </div>
            </div>
          </div>

          <div className="z-10 text-xs text-indigo-200/80 font-sans">
            EduHub Academic Portal © 2026. Role-verified campus management.
          </div>
        </div>

        {/* RIGHT FORM COLUMN */}
        <div className="md:col-span-7 p-6 md:p-8 flex flex-col justify-center max-h-[92vh] overflow-y-auto" id="auth-form-side">
          {accountNotice && (
            <div
              className={`mb-5 p-4 rounded-2xl border flex items-start gap-3 text-xs ${
                accountNotice.status === "PENDING" ||
                accountNotice.status === "UNDER_REVIEW" ||
                accountNotice.status === "CHANGES_REQUESTED"
                  ? "bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200"
                  : "bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200"
              }`}
            >
              {accountNotice.status === "PENDING" ? (
                <Clock className="h-5 w-5 shrink-0 text-amber-600" />
              ) : (
                <AlertTriangle className="h-5 w-5 shrink-0 text-rose-600" />
              )}
              <div className="space-y-1">
                <div className="font-extrabold uppercase tracking-wider">
                  Account Status: {accountNotice.status}
                  {accountNotice.referenceCode ? ` · ${accountNotice.referenceCode}` : ""}
                </div>
                <p className="leading-relaxed">{accountNotice.message}</p>
              </div>
            </div>
          )}

          {isForgotPassword ? (
            <div id="forgot-password-panel">
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-indigo-600" /> Reset Password
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                Enter your registered email to initiate password recovery.
              </p>

              <form onSubmit={handleForgotPasswordSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                    E-mail address
                  </label>
                  <div className="relative mt-1">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="student@eduhub.com"
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                {forgotStatus.message && (
                  <div
                    className={`p-3.5 rounded-xl text-xs font-medium ${
                      forgotStatus.success
                        ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300"
                        : "bg-rose-50 text-rose-800 dark:bg-rose-900/30 dark:text-rose-300"
                    }`}
                  >
                    {forgotStatus.message}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                >
                  Retrieve Credentials <ArrowRight className="h-4 w-4" />
                </button>

                <div className="text-center mt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setIsForgotPassword(false);
                      setForgotStatus({ success: false, message: "" });
                    }}
                    className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                  >
                    Go back to Sign In
                  </button>
                </div>
              </form>
            </div>
          ) : isRegistering ? (
            <div id="register-panel">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                    Verified Registration Portal <Sparkles className="h-5 w-5 text-indigo-500" />
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    All public registrations require Administrator approval before portal access is activated.
                  </p>
                </div>
              </div>

              <form onSubmit={handleRegisterSubmit} className="mt-4 space-y-3 text-xs">
                {/* Role selector */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl">
                  {(["student", "teacher", "parent", "driver"] as UserRole[]).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => {
                        setRegRole(r);
                        setRegisterError("");
                      }}
                      className={`py-2 px-2 rounded-lg font-bold capitalize cursor-pointer transition-colors ${
                        regRole === r
                          ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs"
                          : "text-slate-500 hover:text-slate-800 dark:text-slate-400"
                      }`}
                    >
                      {r === "driver" ? "Bus Driver" : r}
                    </button>
                  ))}
                </div>

                {/* Shared Identity Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-slate-600 dark:text-slate-400 uppercase block mb-1">
                      Full Legal Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Jane Doe"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-600 dark:text-slate-400 uppercase block mb-1">
                      Username *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="jane.doe"
                      value={regUsername}
                      onChange={(e) => setRegUsername(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="font-semibold text-slate-600 dark:text-slate-400 uppercase block mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="+1 650 555 0190"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-600 dark:text-slate-400 uppercase block mb-1">
                      Email {regRole === "student" || regRole === "driver" ? "(Optional)" : "*"}
                    </label>
                    <input
                      type="email"
                      required={regRole === "teacher" || regRole === "parent"}
                      placeholder="user@eduhub.com"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-600 dark:text-slate-400 uppercase block mb-1">
                      National ID / Iqama
                    </label>
                    <input
                      type="text"
                      placeholder="Protected record"
                      value={regNationalId}
                      onChange={(e) => setRegNationalId(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                {/* Role-Specific Fields */}
                {regRole === "student" && (
                  <div className="space-y-3 p-3.5 bg-indigo-50/60 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/40 rounded-2xl">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="font-semibold text-slate-600 dark:text-slate-400 uppercase block mb-1">
                          Date of Birth {calculatedAge !== null ? `(Age: ${calculatedAge})` : ""}
                        </label>
                        <input
                          type="date"
                          required
                          value={regDob}
                          onChange={(e) => setRegDob(e.target.value)}
                          className="w-full px-3 py-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="font-semibold text-slate-600 dark:text-slate-400 uppercase block mb-1">
                          Class & Division (Live Catalog)
                        </label>
                        <select
                          value={regClassId}
                          onChange={(e) => setRegClassId(e.target.value)}
                          required
                          className="w-full px-3 py-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                        >
                          {classes.length === 0 && <option value="">Loading classes...</option>}
                          {classes.map((cls) => (
                            <option key={cls.id} value={cls.id}>
                              {cls.grade} — {cls.code}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="font-semibold text-slate-600 dark:text-slate-400 uppercase block mb-1">
                          Class Teacher (Assigned to Class)
                        </label>
                        <select
                          value={regTeacherId}
                          onChange={(e) => setRegTeacherId(e.target.value)}
                          className="w-full px-3 py-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                        >
                          {filteredClassTeachers.map((t) => (
                            <option key={t.teacherId} value={t.teacherId}>
                              {t.fullName} ({t.specialization || "Faculty"})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="font-semibold text-slate-600 dark:text-slate-400 uppercase block mb-1">
                          Parent / Guardian Contact *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Phone or guardian email"
                          value={regGuardianContact}
                          onChange={(e) => setRegGuardianContact(e.target.value)}
                          className="w-full px-3 py-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {regRole === "teacher" && (
                  <div className="space-y-3 p-3.5 bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40 rounded-2xl">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="font-semibold text-slate-600 dark:text-slate-400 uppercase block mb-1">
                          Employee ID *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="EMP-TCH-204"
                          value={regEmployeeId}
                          onChange={(e) => setRegEmployeeId(e.target.value)}
                          className="w-full px-3 py-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="font-semibold text-slate-600 dark:text-slate-400 uppercase block mb-1">
                          Subject Specialization
                        </label>
                        <select
                          value={regSpecialization}
                          onChange={(e) => setRegSpecialization(e.target.value)}
                          className="w-full px-3 py-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                        >
                          {subjects.map((s) => (
                            <option key={s.id} value={s.name}>
                              {s.name} ({s.code})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="font-semibold text-slate-600 dark:text-slate-400 uppercase block mb-1">
                          Date of Birth
                        </label>
                        <input
                          type="date"
                          value={regDob}
                          onChange={(e) => setRegDob(e.target.value)}
                          className="w-full px-3 py-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="font-semibold text-slate-600 dark:text-slate-400 uppercase block mb-1">
                        Requested Classes
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {classes.map((cls) => {
                          const checked = regRequestedClassIds.includes(cls.id);
                          return (
                            <button
                              key={cls.id}
                              type="button"
                              onClick={() =>
                                setRegRequestedClassIds((prev) =>
                                  checked ? prev.filter((id) => id !== cls.id) : [...prev, cls.id]
                                )
                              }
                              className={`px-2.5 py-1 rounded-lg font-bold border cursor-pointer ${
                                checked
                                  ? "bg-emerald-600 text-white border-emerald-600"
                                  : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
                              }`}
                            >
                              {cls.code}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {regRole === "parent" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 bg-amber-50/60 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/40 rounded-2xl">
                    <div>
                      <label className="font-semibold text-slate-600 dark:text-slate-400 uppercase block mb-1">
                        Relationship to Child *
                      </label>
                      <select
                        value={regRelation}
                        onChange={(e) => setRegRelation(e.target.value)}
                        className="w-full px-3 py-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                      >
                        <option value="Mother">Mother</option>
                        <option value="Father">Father</option>
                        <option value="Legal Guardian">Legal Guardian</option>
                      </select>
                    </div>
                    <div>
                      <label className="font-semibold text-slate-600 dark:text-slate-400 uppercase block mb-1">
                        Child Username or Student ID (No Child Password Needed)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. alex.johnson or STU-00101"
                        value={regChildIdentifier}
                        onChange={(e) => setRegChildIdentifier(e.target.value)}
                        className="w-full px-3 py-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                )}

                {regRole === "driver" && (
                  <div className="space-y-3 p-3.5 bg-sky-50/60 dark:bg-sky-950/20 border border-sky-100 dark:border-sky-900/40 rounded-2xl">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="font-semibold text-slate-600 dark:text-slate-400 uppercase block mb-1">
                          Driver License # *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="CDL-CA-88421"
                          value={regLicenseNumber}
                          onChange={(e) => setRegLicenseNumber(e.target.value)}
                          className="w-full px-3 py-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="font-semibold text-slate-600 dark:text-slate-400 uppercase block mb-1">
                          License Expiry
                        </label>
                        <input
                          type="date"
                          value={regLicenseExpiry}
                          onChange={(e) => setRegLicenseExpiry(e.target.value)}
                          className="w-full px-3 py-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="font-semibold text-slate-600 dark:text-slate-400 uppercase block mb-1">
                          Employee ID
                        </label>
                        <input
                          type="text"
                          placeholder="EMP-DRV-210"
                          value={regEmployeeId}
                          onChange={(e) => setRegEmployeeId(e.target.value)}
                          className="w-full px-3 py-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="font-semibold text-slate-600 dark:text-slate-400 uppercase block mb-1">
                          Requested Bus # / Plate
                        </label>
                        <input
                          type="text"
                          placeholder="BUS-305 / EDU-305"
                          value={regRequestedBus}
                          onChange={(e) => {
                            setRegRequestedBus(e.target.value);
                            setRegRequestedPlate(e.target.value);
                          }}
                          className="w-full px-3 py-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="font-semibold text-slate-600 dark:text-slate-400 uppercase block mb-1">
                          Requested Route
                        </label>
                        <select
                          value={regRequestedRouteId}
                          onChange={(e) => setRegRequestedRouteId(e.target.value)}
                          className="w-full px-3 py-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                        >
                          {routes.map((rt) => (
                            <option key={rt.id} value={rt.id}>
                              {rt.code} — {rt.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="font-semibold text-slate-600 dark:text-slate-400 uppercase block mb-1">
                          Emergency Contact
                        </label>
                        <input
                          type="text"
                          placeholder="Emergency phone"
                          value={regEmergencyContact}
                          onChange={(e) => setRegEmergencyContact(e.target.value)}
                          className="w-full px-3 py-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <label className="font-semibold text-slate-600 dark:text-slate-400 uppercase block mb-1">
                    Account Password *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="Minimum 6 characters"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>

                {registerError && (
                  <div className="p-3 bg-rose-50 dark:bg-rose-950/20 text-rose-800 dark:text-rose-400 font-medium rounded-xl">
                    {registerError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmittingReg}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold rounded-xl text-sm transition-all shadow-md cursor-pointer"
                >
                  {isSubmittingReg
                    ? "Submitting Verification Application..."
                    : "Submit Registration for Admin Verification"}
                </button>

                <div className="text-center pt-1">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Already verified?{" "}
                    <button
                      type="button"
                      onClick={() => setIsRegistering(false)}
                      className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                    >
                      Go back to Sign In
                    </button>
                  </span>
                </div>
              </form>
            </div>
          ) : (
            <div id="signin-panel">
              <div className="flex flex-col gap-1">
                <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  Welcome to EduHub Portal
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Sign in with your school username or email, or explore any of the five connected role portals below.
                </p>
              </div>

              <div
                className="grid grid-cols-5 bg-slate-100 dark:bg-slate-950/80 p-1 rounded-xl mt-5 gap-0.5"
                id="role-selector-tabs"
              >
                <button
                  type="button"
                  onClick={() => handleTabChange("student")}
                  className={`py-2 text-[11px] font-bold rounded-lg transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                    activeTab === "student"
                      ? "bg-white dark:bg-slate-800 shadow-xs text-indigo-600 dark:text-indigo-400"
                      : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                  }`}
                >
                  <GraduationCap className="h-4 w-4" /> Student
                </button>
                <button
                  type="button"
                  onClick={() => handleTabChange("teacher")}
                  className={`py-2 text-[11px] font-bold rounded-lg transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                    activeTab === "teacher"
                      ? "bg-white dark:bg-slate-800 shadow-xs text-emerald-600 dark:text-emerald-400"
                      : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                  }`}
                >
                  <Briefcase className="h-4 w-4" /> Teacher
                </button>
                <button
                  type="button"
                  onClick={() => handleTabChange("parent")}
                  className={`py-2 text-[11px] font-bold rounded-lg transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                    activeTab === "parent"
                      ? "bg-white dark:bg-slate-800 shadow-xs text-amber-600 dark:text-amber-450"
                      : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                  }`}
                >
                  <Users className="h-4 w-4" /> Parent
                </button>
                <button
                  type="button"
                  onClick={() => handleTabChange("admin")}
                  className={`py-2 text-[11px] font-bold rounded-lg transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                    activeTab === "admin"
                      ? "bg-white dark:bg-slate-800 shadow-xs text-purple-600 dark:text-purple-400"
                      : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                  }`}
                >
                  <Shield className="h-4 w-4" /> Admin
                </button>
                <button
                  type="button"
                  onClick={() => handleTabChange("driver")}
                  className={`py-2 text-[11px] font-bold rounded-lg transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                    activeTab === "driver"
                      ? "bg-white dark:bg-slate-800 shadow-xs text-sky-600 dark:text-sky-400"
                      : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                  }`}
                >
                  <Bus className="h-4 w-4" /> Driver
                </button>
              </div>

              <div
                className={`mt-5 p-4 rounded-2xl border transition-all ${scheme.bgLight} border-slate-200/55 dark:border-slate-800/60`}
                id="demo-badge-panel"
              >
                <span className="text-[10px] uppercase font-extrabold tracking-widest text-slate-400 flex items-center gap-1">
                  <Sparkles className="h-3 w-3 text-amber-500" /> Demo Accounts (1-Click Switcher)
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-3">
                  <button
                    type="button"
                    onClick={() => handleQuickDemoJoin("student@eduhub.com", "student")}
                    className="p-2.5 bg-white dark:bg-slate-800 hover:bg-indigo-50 border border-slate-200 dark:border-slate-700/60 rounded-xl text-left flex items-center gap-2 cursor-pointer"
                  >
                    <GraduationCap className="h-4 w-4 text-indigo-600 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate text-slate-900 dark:text-white">Alex Johnson</p>
                      <p className="text-[9px] text-slate-400">Student</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleQuickDemoJoin("teacher@eduhub.com", "teacher")}
                    className="p-2.5 bg-white dark:bg-slate-800 hover:bg-emerald-50 border border-slate-200 dark:border-slate-700/60 rounded-xl text-left flex items-center gap-2 cursor-pointer"
                  >
                    <Briefcase className="h-4 w-4 text-emerald-600 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate text-slate-900 dark:text-white">Dr. Sarah Marcus</p>
                      <p className="text-[9px] text-slate-400">Teacher</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleQuickDemoJoin("parent@eduhub.com", "parent")}
                    className="p-2.5 bg-white dark:bg-slate-800 hover:bg-amber-50 border border-slate-200 dark:border-slate-700/60 rounded-xl text-left flex items-center gap-2 cursor-pointer"
                  >
                    <Users className="h-4 w-4 text-amber-600 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate text-slate-900 dark:text-white">Michael Johnson</p>
                      <p className="text-[9px] text-slate-400">Parent</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleQuickDemoJoin("admin@eduhub.com", "admin")}
                    className="p-2.5 bg-white dark:bg-slate-800 hover:bg-purple-50 border border-slate-200 dark:border-slate-700/60 rounded-xl text-left flex items-center gap-2 cursor-pointer"
                  >
                    <Shield className="h-4 w-4 text-purple-600 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate text-slate-900 dark:text-white">Principal Arthur</p>
                      <p className="text-[9px] text-slate-400">Admin</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleQuickDemoJoin("driver@eduhub.com", "driver")}
                    className="p-2.5 bg-white dark:bg-slate-800 hover:bg-sky-50 border border-slate-200 dark:border-slate-700/60 rounded-xl text-left flex items-center gap-2 cursor-pointer sm:col-span-2"
                  >
                    <Bus className="h-4 w-4 text-sky-600 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate text-slate-900 dark:text-white">
                        Marcus Vance · BUS-104
                      </p>
                      <p className="text-[9px] text-slate-400">Driver Portal</p>
                    </div>
                  </button>
                </div>
              </div>

              <form onSubmit={handleLoginSubmit} className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                    Username or E-mail Address
                  </label>
                  <div className="relative mt-1">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={emailOrUsername}
                      onChange={(e) => setEmailOrUsername(e.target.value)}
                      placeholder="e.g. alex.johnson or student@eduhub.com"
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm text-slate-900 dark:text-white"
                      id="input-email"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                      Account Password
                    </label>
                    <button
                      type="button"
                      onClick={() => setIsForgotPassword(true)}
                      className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-medium cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative mt-1">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-10 pr-10 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm text-slate-900 dark:text-white"
                      id="input-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {loginError && (
                  <div className="p-3 bg-rose-50 dark:bg-rose-950/20 text-rose-800 dark:text-rose-400 text-xs font-medium rounded-xl">
                    {loginError}
                  </div>
                )}

                <button
                  type="submit"
                  className={`w-full py-3.5 ${scheme.bg} text-white rounded-xl text-sm font-semibold flex items-center justify-center gap-2 shadow-md cursor-pointer`}
                  id="btn-login-submit"
                >
                  Sign In to {activeTab.toUpperCase()} Portal <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={isGoogleLoading}
                  className="w-full py-3 px-4 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-sm font-bold flex items-center justify-center gap-3 cursor-pointer"
                >
                  <CheckCircle2 className="h-4 w-4 text-indigo-600" />
                  {isGoogleLoading ? "Connecting to Google..." : "Continue with Google"}
                </button>

                <div className="text-center pt-2">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    New applicant?{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setRegRole(activeTab === "admin" ? "student" : activeTab);
                        setIsRegistering(true);
                      }}
                      className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                    >
                      Apply for Account Verification
                    </button>
                  </span>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
