import React, { useState } from "react";
import { useApp } from "../AppContext";
import { 
  GraduationCap, 
  Briefcase, 
  Users, 
  Shield, 
  Mail, 
  Lock, 
  User, 
  ArrowRight, 
  Sparkles, 
  CheckCircle2, 
  BookOpen, 
  Eye, 
  EyeOff
} from "lucide-react";
import { UserRole } from "../types";

export const AuthScreens: React.FC = () => {
  const { login, signup, users, signUp, resetPassword, verifyEmail } = useApp();
  
  const [activeTab, setActiveTab] = useState<UserRole>("student");
  const [isRegistering, setIsRegistering] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  
  // Login form inputs
  const [email, setEmail] = useState("student@eduhub.com");
  const [password, setPassword] = useState("••••••••");
  const [loginError, setLoginError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Sign up inputs
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regRole, setRegRole] = useState<UserRole>("student");
  const [regGrade, setRegGrade] = useState("Grade 11");
  const [regDepartment, setRegDepartment] = useState("");
  const [regChildEmail, setRegChildEmail] = useState("");
  const [regRelation, setRegRelation] = useState("Mother");

  // Forgot password inputs
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotStatus, setForgotStatus] = useState({ success: false, message: "" });
  const [emailVerified, setEmailVerified] = useState(false);

  // Auto configure email when tabs change to assist users
  const handleTabChange = (role: UserRole) => {
    setActiveTab(role);
    setLoginError("");
    if (role === "student") {
      setEmail("student@eduhub.com");
    } else if (role === "teacher") {
      setEmail("teacher@eduhub.com");
    } else if (role === "parent") {
      setEmail("parent@eduhub.com");
    } else if (role === "admin") {
      setEmail("admin@eduhub.com");
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    if (!email) {
      setLoginError("Please type in an email address.");
      return;
    }
    const res = login(email);
    if (!res.success) {
      setLoginError(res.error || "No registered profile matches this email.");
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName || !regEmail) {
      alert("Please fill in your name and email.");
      return;
    }
    
    const details: any = {};
    if (regRole === "student") {
      details.grade = regGrade;
    } else if (regRole === "teacher") {
      details.department = regDepartment || "Core Science Faculty";
    } else if (regRole === "parent") {
      details.childEmail = regChildEmail || "student@eduhub.com";
      details.relation = regRelation;
    } else if (regRole === "admin") {
      details.department = regDepartment || "Registrar Office";
    }

    signUp(regName, regEmail, regRole, details);
  };

  const handleForgotPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail) return;
    const res = resetPassword(forgotEmail);
    setForgotStatus(res);
  };

  const handleQuickDemoJoin = (demoEmail: string, role: UserRole) => {
    setEmail(demoEmail);
    setActiveTab(role);
    login(demoEmail);
  };

  // UI styling depending on selected role tab
  const getRoleColors = (role: UserRole) => {
    switch (role) {
      case "student":
        return {
          bg: "bg-indigo-600 hover:bg-indigo-700",
          text: "text-indigo-600 dark:text-indigo-450",
          border: "border-indigo-600",
          gradient: "from-indigo-600 to-blue-500",
          bgLight: "bg-indigo-50 dark:bg-indigo-950/30",
          badge: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-200"
        };
      case "teacher":
        return {
          bg: "bg-emerald-600 hover:bg-emerald-700",
          text: "text-emerald-600 dark:text-emerald-450",
          border: "border-emerald-600",
          gradient: "from-emerald-600 to-teal-500",
          bgLight: "bg-emerald-50 dark:bg-emerald-950/30",
          badge: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200"
        };
      case "parent":
        return {
          bg: "bg-amber-600 hover:bg-amber-700",
          text: "text-amber-600 dark:text-amber-450",
          border: "border-amber-600",
          gradient: "from-amber-600 to-orange-500",
          bgLight: "bg-amber-50 dark:bg-amber-950/30",
          badge: "bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-200"
        };
      case "admin":
        return {
          bg: "bg-purple-600 hover:bg-purple-700",
          text: "text-purple-600 dark:text-purple-450",
          border: "border-purple-600",
          gradient: "from-purple-600 to-fuchsia-500",
          bgLight: "bg-purple-50 dark:bg-purple-950/30",
          badge: "bg-purple-100 text-purple-800 dark:bg-purple-900/60 dark:text-purple-200"
        };
    }
  };

  const scheme = getRoleColors(activeTab);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4 transition-colors duration-300" id="auth-panel">
      {/* Container holding form and branding */}
      <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-12 bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-800 overflow-hidden" id="login-auth-card">
        
        {/* LEFT COMPONENT: Interactive Welcome Banner & Concept pitch */}
        <div className="md:col-span-5 bg-linear-to-br from-indigo-700 via-indigo-900 to-slate-900 text-white p-8 md:p-12 flex flex-col justify-between relative overflow-hidden" id="auth-branding">
          {/* Subtle background circles */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-16 -mt-16"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-500/15 rounded-full blur-3xl -ml-20 -mb-20"></div>

          {/* Core Platform ID */}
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
              Connect classes, view assignments, download chapter worksheets, search school notices, and coordinate with teachers & school administrators instantly.
            </p>

            {/* Quick stats for proof of concept */}
            <div className="grid grid-cols-2 gap-4 mt-8 pt-6 border-t border-white/10">
              <div>
                <p className="text-xl font-bold font-mono">1,420+</p>
                <p className="text-xs text-indigo-200">Enrolled Students</p>
              </div>
              <div>
                <p className="text-xl font-bold font-mono">120K+</p>
                <p className="text-xs text-indigo-200">Study Notes Shared</p>
              </div>
            </div>
          </div>

          <div className="z-10 text-xs text-indigo-200/80 font-sans">
            EduHub Academic Portal © 2026. Designed with modern educational best practices.
          </div>
        </div>

        {/* RIGHT COMPONENT: Action Form & Demo Accounts */}
        <div className="md:col-span-7 p-8 flex flex-col justify-center" id="auth-form-side">
          {isForgotPassword ? (
            /* PASWORD RESET SCREEN */
            <div id="forgot-password-panel">
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-indigo-600" /> Reset Password
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                Type in your registered email to search the student database and initiate a secure credentials release.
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
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-600 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                {forgotStatus.message && (
                  <div className={`p-3.5 rounded-xl text-xs font-medium leading-relaxed ${forgotStatus.success ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300" : "bg-rose-50 text-rose-800 dark:bg-rose-900/30 dark:text-rose-300"}`}>
                    {forgotStatus.message}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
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
                    className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    Go back to Sign In
                  </button>
                </div>
              </form>
            </div>
          ) : isRegistering ? (
            /* REGISTER SETUP SIGNUP SCREEN */
            <div id="register-panel">
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                Create Academic Profile <Sparkles className="h-5 w-5 text-indigo-500" />
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Establish credentials to participate in student tracking, notes systems, and discussions.
              </p>

              <form onSubmit={handleRegisterSubmit} className="mt-6 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                      Role Category
                    </label>
                    <select
                      value={regRole}
                      onChange={(e) => setRegRole(e.target.value as UserRole)}
                      className="w-full mt-1 px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-hidden text-slate-900 dark:text-white"
                    >
                      <option value="student">Student</option>
                      <option value="teacher">Teacher</option>
                      <option value="parent">Parent</option>
                      <option value="admin">Administrator</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Jane Doe"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      className="w-full mt-1 px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-hidden text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                    E-mail Address
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="jane.doe@eduhub.com"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    className="w-full mt-1 px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-hidden text-slate-900 dark:text-white"
                  />
                </div>

                {/* ROLE CONFIGURATIONS */}
                {regRole === "student" && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                      Class / Grade Level
                    </label>
                    <select
                      value={regGrade}
                      onChange={(e) => setRegGrade(e.target.value)}
                      className="w-full mt-1 px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-hidden text-slate-900 dark:text-white"
                    >
                      <option value="Grade 9">Grade 9 (Freshman)</option>
                      <option value="Grade 10">Grade 10 (Sophomore)</option>
                      <option value="Grade 11">Grade 11 (Junior)</option>
                      <option value="Grade 12">Grade 12 (Senior)</option>
                    </select>
                  </div>
                )}

                {regRole === "teacher" && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                      Academic Department
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Science Faculty, Mathematics"
                      value={regDepartment}
                      onChange={(e) => setRegDepartment(e.target.value)}
                      className="w-full mt-1 px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-hidden text-slate-900 dark:text-white"
                    />
                  </div>
                )}

                {regRole === "parent" && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                        Child's Registered Email
                      </label>
                      <input
                        type="email"
                        placeholder="student@eduhub.com"
                        value={regChildEmail}
                        onChange={(e) => setRegChildEmail(e.target.value)}
                        className="w-full mt-1 px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-hidden text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                        Your Relation
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Father, Mother, Guardian"
                        value={regRelation}
                        onChange={(e) => setRegRelation(e.target.value)}
                        className="w-full mt-1 px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-hidden text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                )}

                {regRole === "admin" && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                      Administration Office
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Registrar Office, Principal Secretariat"
                      value={regDepartment}
                      onChange={(e) => setRegDepartment(e.target.value)}
                      className="w-full mt-1 px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-hidden text-slate-900 dark:text-white"
                    />
                  </div>
                )}

                <div className="pt-3">
                  <button
                    type="submit"
                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-sm transition-all shadow-md shadow-indigo-250 cursor-pointer"
                  >
                    Setup Hub Membership
                  </button>
                </div>

                <div className="text-center mt-4">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Already registered?{" "}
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
            /* DEFAULT SIGN IN PORTAL */
            <div id="signin-panel">
              <div className="flex flex-col gap-1">
                <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  Welcome to EduHub Portal
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Select your functional role below to toggle customized dashboards instantly.
                </p>
              </div>

              {/* TABS SELECTOR */}
              <div className="grid grid-cols-4 bg-slate-100 dark:bg-slate-950/80 p-1 rounded-xl mt-5 gap-0.5" id="role-selector-tabs">
                <button
                  type="button"
                  onClick={() => handleTabChange("student")}
                  className={`py-2 text-[11px] font-bold rounded-lg transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${activeTab === "student" ? "bg-white dark:bg-slate-800 shadow-xs text-indigo-600 dark:text-indigo-400" : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"}`}
                  id="tab-student"
                >
                  <GraduationCap className="h-4 w-4" />
                  Student
                </button>
                <button
                  type="button"
                  onClick={() => handleTabChange("teacher")}
                  className={`py-2 text-[11px] font-bold rounded-lg transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${activeTab === "teacher" ? "bg-white dark:bg-slate-800 shadow-xs text-emerald-600 dark:text-emerald-400" : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"}`}
                  id="tab-teacher"
                >
                  <Briefcase className="h-4 w-4" />
                  Teacher
                </button>
                <button
                  type="button"
                  onClick={() => handleTabChange("parent")}
                  className={`py-2 text-[11px] font-bold rounded-lg transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${activeTab === "parent" ? "bg-white dark:bg-slate-800 shadow-xs text-amber-600 dark:text-amber-450" : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"}`}
                  id="tab-parent"
                >
                  <Users className="h-4 w-4" />
                  Parent
                </button>
                <button
                  type="button"
                  onClick={() => handleTabChange("admin")}
                  className={`py-2 text-[11px] font-bold rounded-lg transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${activeTab === "admin" ? "bg-white dark:bg-slate-800 shadow-xs text-purple-600 dark:text-purple-400" : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"}`}
                  id="tab-admin"
                >
                  <Shield className="h-4 w-4" />
                  Admin
                </button>
              </div>

              {/* DEMO ACCOUNTS QUICK-START BADGE BOX */}
              <div className={`mt-5 p-4 rounded-2xl border transition-all ${scheme.bgLight} border-slate-200/55 dark:border-slate-800/60`} id="demo-badge-panel">
                <span className="text-[10px] uppercase font-extrabold tracking-widest text-slate-400 flex items-center gap-1">
                  <Sparkles className="h-3 w-3 text-amber-500" /> Demo Accounts (1-Click Switcher)
                </span>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  No passwords required. Click any demo below to immediately explore EduHub with that active perspective:
                </p>

                <div className="grid grid-cols-2 gap-2 mt-3">
                  <button
                    type="button"
                    onClick={() => handleQuickDemoJoin("student@eduhub.com", "student")}
                    className="p-2.5 bg-white dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 border border-slate-200 dark:border-slate-700/60 rounded-xl text-left flex items-center gap-2 transition-all cursor-pointer group"
                  >
                    <div className="h-7 w-7 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                      <GraduationCap className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate text-slate-900 dark:text-white">Alex Johnson</p>
                      <p className="text-[9px] text-slate-400">Role: Student</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleQuickDemoJoin("teacher@eduhub.com", "teacher")}
                    className="p-2.5 bg-white dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 border border-slate-200 dark:border-slate-700/60 rounded-xl text-left flex items-center gap-2 transition-all cursor-pointer group"
                  >
                    <div className="h-7 w-7 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                      <Briefcase className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate text-slate-900 dark:text-white">Dr. Sarah Marcus</p>
                      <p className="text-[9px] text-slate-400">Role: Teacher</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleQuickDemoJoin("parent@eduhub.com", "parent")}
                    className="p-2.5 bg-white dark:bg-slate-800 hover:bg-amber-50 dark:hover:bg-amber-950/30 border border-slate-200 dark:border-slate-700/60 rounded-xl text-left flex items-center gap-2 transition-all cursor-pointer group"
                  >
                    <div className="h-7 w-7 rounded-lg bg-amber-50 dark:bg-amber-950/50 flex items-center justify-center text-amber-600 dark:text-amber-400">
                      <Users className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate text-slate-900 dark:text-white">Michael Johnson</p>
                      <p className="text-[9px] text-slate-400">Role: Parent</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleQuickDemoJoin("admin@eduhub.com", "admin")}
                    className="p-2.5 bg-white dark:bg-slate-800 hover:bg-purple-50 dark:hover:bg-purple-950/30 border border-slate-200 dark:border-slate-700/60 rounded-xl text-left flex items-center gap-2 transition-all cursor-pointer group"
                  >
                    <div className="h-7 w-7 rounded-lg bg-purple-50 dark:bg-purple-950/50 flex items-center justify-center text-purple-600 dark:text-purple-400">
                      <Shield className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate text-slate-900 dark:text-white">Principal Arthur</p>
                      <p className="text-[9px] text-slate-400">Role: Admin</p>
                    </div>
                  </button>
                </div>
              </div>

              {/* STANDARD FORM FIELDS */}
              <form onSubmit={handleLoginSubmit} className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                    E-mail Address
                  </label>
                  <div className="relative mt-1">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. student@eduhub.com"
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-hidden focus:ring-1 focus:ring-slate-500 text-slate-900 dark:text-white"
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
                      className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline inline-block font-medium cursor-pointer"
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
                      className="w-full pl-10 pr-10 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-hidden focus:ring-1 focus:ring-slate-500 text-slate-900 dark:text-white"
                      id="input-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {loginError && (
                  <div className="p-3 bg-rose-50 dark:bg-rose-950/20 text-rose-800 dark:text-rose-450 text-xs font-medium rounded-xl leading-snug">
                    {loginError}
                  </div>
                )}

                <button
                  type="submit"
                  className={`w-full py-3.5 ${scheme.bg} text-white rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer`}
                  id="btn-login-submit"
                >
                  Proceed as Enrolled {activeTab.toUpperCase()} <ArrowRight className="h-4 w-4" />
                </button>

                <div className="text-center mt-5">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Need a new account?{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setRegRole(activeTab);
                        setIsRegistering(true);
                      }}
                      className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                    >
                      Register Profile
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
