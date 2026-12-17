import React, { useState } from "react";
import { useApp } from "../AppContext";
import { 
  Users, 
  UserPlus, 
  Trash2, 
  Edit3, 
  Plus, 
  Search, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  FileText, 
  Award, 
  Briefcase, 
  Shield, 
  Check, 
  X,
  CreditCard,
  UserCheck,
  Building,
  ArrowLeft,
  Settings,
  Grid
} from "lucide-react";
import { User, StudentParentGuardian, TeacherProfile, ParentProfile, StudentProfile, UserRole } from "../types";
import { ERPTimetableScheduler } from "./ERPTimetableScheduler";
import { ERPFinanceLedger } from "./ERPFinanceLedger";
import { ERPReportCardDesk } from "./ERPReportCardDesk";

export const AdminERPView: React.FC = () => {
  const { users, subjects, adminAddUser, adminDeleteUser, updateProfile, triggerPushSimulation } = useApp();

  // Master ERP Module tabs
  const [mainTab, setMainTab] = useState<"personnel" | "timetable" | "finance" | "report_cards">("personnel");

  // ERP Active sub-tab
  const [activeTab, setActiveTab] = useState<"students" | "teachers" | "parents">("students");
  const [searchQuery, setSearchQuery] = useState("");

  // Sheet Overlays for Adding / Editing
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  // General Form States
  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formRole, setFormRole] = useState<UserRole>("student");

  // Student specific form states
  const [stuAge, setStuAge] = useState<number>(16);
  const [stuPassport, setStuPassport] = useState("");
  const [stuTC, setStuTC] = useState("Not Issued"); // TC status/ref
  const [stuAddress, setStuAddress] = useState("");
  const [stuDob, setStuDob] = useState("2010-05-14");
  const [stuGrade, setStuGrade] = useState("Grade 11");
  const [stuDivision, setStuDivision] = useState("A");
  const [stuGPA, setStuGPA] = useState<number>(3.8);
  const [stuAttendance, setStuAttendance] = useState<number>(95);
  const [stuRoll, setStuRoll] = useState("");
  const [stuGuardians, setStuGuardians] = useState<StudentParentGuardian[]>([]);

  // Individual guardian row input for editing/adding
  const [guardName, setGuardName] = useState("");
  const [guardEmail, setGuardEmail] = useState("");
  const [guardPhone, setGuardPhone] = useState("");
  const [guardRelation, setGuardRelation] = useState("Father");

  // Teacher specific form states
  const [tchDept, setTchDept] = useState("Core Sciences");
  const [tchContact, setTchContact] = useState("");
  const [tchSubjects, setTchSubjects] = useState<string[]>([]);

  // Parent specific form states
  const [parChildEmail, setParChildEmail] = useState("");
  const [parChildName, setParChildName] = useState("");
  const [parRelation, setParRelation] = useState("Father");

  // Delete Confirmation Alert
  const [userToDelete, setUserToDelete] = useState<User | null>(null);

  const resetForm = () => {
    setFormName("");
    setFormEmail("");
    setFormRole("student");
    setStuAge(16);
    setStuPassport("");
    setStuTC("Not Issued");
    setStuAddress("");
    setStuDob("2010-05-14");
    setStuGrade("Grade 11");
    setStuDivision("A");
    setStuGPA(3.8);
    setStuAttendance(95);
    setStuRoll("");
    setStuGuardians([]);
    setGuardName("");
    setGuardEmail("");
    setGuardPhone("");
    setGuardRelation("Father");
    setTchDept("Core Sciences");
    setTchContact("");
    setTchSubjects([]);
    setParChildEmail("");
    setParChildName("");
    setParRelation("Father");
  };

  const openAddForm = (role: "student" | "teacher" | "parent") => {
    resetForm();
    setFormRole(role);
    // Preset some mock roll if student
    if (role === "student") {
      setStuRoll("EH-2026-" + Math.floor(100 + Math.random() * 899));
    }
    setEditingUser(null);
    setShowAddModal(true);
  };

  const openEditForm = (user: User) => {
    resetForm();
    setEditingUser(user);
    setFormName(user.name);
    setFormEmail(user.email);
    setFormRole(user.role);

    if (user.role === "student" && user.studentInfo) {
      const s = user.studentInfo;
      setStuAge(s.age || 16);
      setStuPassport(s.passport || "");
      setStuTC(s.tc || "Not Issued");
      setStuAddress(s.address || "");
      setStuDob(s.dob || "2010-05-14");
      setStuGrade(s.grade);
      setStuDivision(s.division || "A");
      setStuGPA(s.gpa);
      setStuAttendance(s.attendance);
      setStuRoll(s.rollNumber);
      setStuGuardians(s.parents || []);
    } else if (user.role === "teacher" && user.teacherInfo) {
      const t = user.teacherInfo;
      setTchDept(t.department);
      setTchContact(t.contactInfo);
      setTchSubjects(t.subjectsTaught || []);
    } else if (user.role === "parent" && user.parentInfo) {
      const p = user.parentInfo;
      setParChildEmail(p.childEmail);
      setParChildName(p.childName);
      setParRelation(p.relation);
    }

    setShowAddModal(true);
  };

  // Add guardian temporary state lists
  const handleAddGuardianRow = () => {
    if (!guardName.trim()) {
      triggerPushSimulation("⚠️ ERP Input Error", "Guardian name cannot be empty.");
      return;
    }
    const newGuard: StudentParentGuardian = {
      name: guardName.trim(),
      email: guardEmail.trim() || `${guardName.toLowerCase().replace(/\s+/g, "")}@example.com`,
      phone: guardPhone.trim() || "(555) 0192-333",
      relation: guardRelation
    };
    setStuGuardians(prev => [...prev, newGuard]);
    setGuardName("");
    setGuardEmail("");
    setGuardPhone("");
    setGuardRelation("Father");
    triggerPushSimulation("👨‍👩‍👦 Guardian Added", "A parent contact row was staged.");
  };

  const handleRemoveGuardianRow = (idx: number) => {
    setStuGuardians(prev => prev.filter((_, i) => i !== idx));
  };

  // Submit form handler
  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formName.trim() || !formEmail.trim()) {
      triggerPushSimulation("⚠️ ERP Input Error", "Name and email are required fields.");
      return;
    }

    const emailKey = formEmail.trim().toLowerCase();

    // Check if email already used (if adding new)
    if (!editingUser && users.some(u => u.email === emailKey)) {
      triggerPushSimulation("⚠️ Duplicate User Record", "A user account with this email address already exists.");
      return;
    }

    if (editingUser) {
      // Editing Mode
      const payload: Partial<User> = {
        name: formName.trim(),
        email: emailKey,
      };

      if (formRole === "student") {
        const studentProfile: StudentProfile = {
          email: emailKey,
          grade: stuGrade,
          division: stuDivision,
          rollNumber: stuRoll || `EH-2026-${Math.floor(100+Math.random()*900)}`,
          dob: stuDob,
          age: stuAge,
          passport: stuPassport,
          tc: stuTC,
          address: stuAddress,
          gpa: stuGPA,
          attendance: stuAttendance,
          parents: stuGuardians,
          documents: editingUser.studentInfo?.documents || [],
          communications: editingUser.studentInfo?.communications || [],
          timeline: editingUser.studentInfo?.timeline || []
        };
        payload.studentInfo = studentProfile;
      } else if (formRole === "teacher") {
        const teacherProfile: TeacherProfile = {
          email: emailKey,
          department: tchDept,
          contactInfo: tchContact || emailKey,
          subjectsTaught: tchSubjects
        };
        payload.teacherInfo = teacherProfile;
      } else if (formRole === "parent") {
        const parentProfile: ParentProfile = {
          email: emailKey,
          childEmail: parChildEmail,
          childName: parChildName,
          relation: parRelation
        };
        payload.parentInfo = parentProfile;
      }

      updateProfile(editingUser.id, payload);
      triggerPushSimulation("💾 ERP Record Updated", `System record for ${formName} was updated successfully.`);
      setShowAddModal(false);
    } else {
      // Creation Mode
      const defaultAvatarIds = [
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200",
        "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=200",
        "https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=200",
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200"
      ];
      const pickedAvatar = defaultAvatarIds[Math.floor(Math.random() * defaultAvatarIds.length)];

      const prefix = formRole === "student" ? "STU" : formRole === "teacher" ? "TCH" : formRole === "parent" ? "PAR" : "ADM";
      const generatedArkId = `${prefix}-${Math.floor(10000 + Math.random() * 90000)}`;

      const newUser: User = {
        id: "u-" + Date.now(),
        email: emailKey,
        name: formName.trim(),
        role: formRole,
        avatar: pickedAvatar,
        arkId: generatedArkId
      };

      if (formRole === "student") {
        newUser.studentInfo = {
          email: emailKey,
          grade: stuGrade,
          division: stuDivision,
          rollNumber: stuRoll || "EH-2026-" + Math.floor(100 + Math.random() * 899),
          dob: stuDob,
          age: stuAge,
          passport: stuPassport,
          tc: stuTC,
          address: stuAddress,
          gpa: stuGPA,
          attendance: stuAttendance,
          parents: stuGuardians,
          documents: [],
          communications: [],
          timeline: [{
            id: "tl-" + Date.now(),
            date: new Date().toISOString().split("T")[0],
            title: "ERP Registration",
            description: "Registered in the EduHub ERP system by Administrative command.",
            type: "enrollment"
          }]
        };
      } else if (formRole === "teacher") {
        newUser.teacherInfo = {
          email: emailKey,
          department: tchDept,
          contactInfo: tchContact || emailKey,
          subjectsTaught: tchSubjects
        };
      } else if (formRole === "parent") {
        newUser.parentInfo = {
          email: emailKey,
          childEmail: parChildEmail,
          childName: parChildName,
          relation: parRelation
        };
      }

      adminAddUser(newUser);
      triggerPushSimulation("✨ ERP Record Inserted", `Registered new entry: ${newUser.name} [${newUser.role.toUpperCase()}]`);
      setShowAddModal(false);
    }
  };

  const handleConfirmDelete = () => {
    if (userToDelete) {
      adminDeleteUser(userToDelete.id);
      triggerPushSimulation("🗑️ Account Purged", `User directory entry for ${userToDelete.name} was successfully removed.`);
      setUserToDelete(null);
    }
  };

  const toggleSubjectSelected = (subjectId: string) => {
    setTchSubjects(prev => 
      prev.includes(subjectId) 
        ? prev.filter(id => id !== subjectId) 
        : [...prev, subjectId]
    );
  };

  // Filter list of users based on search query
  const filteredUsers = users.filter(user => {
    if (user.role !== activeTab) return false;
    const matchStr = searchQuery.toLowerCase();
    
    // Quick search logic
    const matchesBasic = user.name.toLowerCase().includes(matchStr) || user.email.toLowerCase().includes(matchStr);
    
    if (user.role === "student" && user.studentInfo) {
      const s = user.studentInfo;
      const matchesStudent = s.passport?.toLowerCase().includes(matchStr) || 
                             s.tc?.toLowerCase().includes(matchStr) || 
                             s.rollNumber?.toLowerCase().includes(matchStr) ||
                             s.address?.toLowerCase().includes(matchStr);
      return matchesBasic || matchesStudent;
    }

    if (user.role === "teacher" && user.teacherInfo) {
      return matchesBasic || user.teacherInfo.department.toLowerCase().includes(matchStr);
    }

    if (user.role === "parent" && user.parentInfo) {
      return matchesBasic || user.parentInfo.childName.toLowerCase().includes(matchStr);
    }

    return matchesBasic;
  });

  return (
    <div className="space-y-6" id="admin-erp-root">
      
      {/* HEADER WITH CONTEXTUAL HELP */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 text-white rounded-3xl p-6 shadow-sm border border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="bg-purple-500 text-white text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full tracking-wider animate-pulse">
              MASTER INTEGRATION
            </span>
            <span className="text-xs font-mono text-slate-400">EduHub ERP v4.9</span>
          </div>
          <h1 className="text-xl font-black tracking-tight flex items-center gap-2">
            {mainTab === "personnel" && "💼 School Personnel & Student ERP Control"}
            {mainTab === "timetable" && "📅 Weekly Course & Timetable Scheduler"}
            {mainTab === "finance" && "💳 Institutional Ledger & Faculty Payroll"}
            {mainTab === "report_cards" && "🏆 Transcripts Registrar & Report Card Compiler"}
          </h1>
          <p className="text-xs text-slate-300 leading-relaxed max-w-xl">
            {mainTab === "personnel" && "Configure biometric, scholastic, and contact metadata. Administer students, teachers, and parent account files with cross-linked relational bindings."}
            {mainTab === "timetable" && "Configure academic calendars, design weekly courses, map classroom rooms, and run automated conflict reviews for double-booking safeguards."}
            {mainTab === "finance" && "Issue tuition fee statements, process manual payment transactions, and administer basic salary schedules and payroll payslips for faculty staff."}
            {mainTab === "report_cards" && "Compile individual subject exams and class tests scores. Compute automatic overall GPAs and print official registrar transcript sheets."}
          </p>
        </div>
        
        {/* ADD BTN TRIGGER */}
        {mainTab === "personnel" && (
          <button
            onClick={() => openAddForm(activeTab)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-2xl text-xs font-bold font-sans transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-indigo-900/50"
          >
            <UserPlus className="h-4 w-4" /> Add New {activeTab === "students" ? "Student" : activeTab === "teachers" ? "Teacher" : "Parent"}
          </button>
        )}
      </div>

      {/* MASTER SYSTEM SWITCHER BAR */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 p-1 bg-slate-100 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setMainTab("personnel")}
          className={`px-4 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer ${
            mainTab === "personnel"
              ? "bg-indigo-600 text-white shadow-md shadow-indigo-900/10"
              : "text-slate-650 hover:text-slate-950 dark:text-slate-400 dark:hover:text-slate-200"
          }`}
        >
          <Users className="h-4 w-4" /> Personnel Directory
        </button>
        <button
          onClick={() => setMainTab("timetable")}
          className={`px-4 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer ${
            mainTab === "timetable"
              ? "bg-violet-600 text-white shadow-md shadow-violet-900/10"
              : "text-slate-650 hover:text-slate-950 dark:text-slate-400 dark:hover:text-slate-200"
          }`}
        >
          <Calendar className="h-4 w-4" /> Course Scheduler
        </button>
        <button
          onClick={() => setMainTab("finance")}
          className={`px-4 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer ${
            mainTab === "finance"
              ? "bg-emerald-600 text-white shadow-md shadow-emerald-900/10"
              : "text-slate-650 hover:text-slate-950 dark:text-slate-400 dark:hover:text-slate-200"
          }`}
        >
          <CreditCard className="h-4 w-4" /> Accounts & Finance
        </button>
        <button
          onClick={() => setMainTab("report_cards")}
          className={`px-4 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer ${
            mainTab === "report_cards"
              ? "bg-amber-600 text-white shadow-md shadow-amber-900/10"
              : "text-slate-650 hover:text-slate-950 dark:text-slate-400 dark:hover:text-slate-200"
          }`}
        >
          <Award className="h-4 w-4" /> Official Transcripts
        </button>
      </div>

      {/* CONDITIONAL ERP ROUTING RENDER */}
      {mainTab === "timetable" && <ERPTimetableScheduler />}
      {mainTab === "finance" && <ERPFinanceLedger />}
      {mainTab === "report_cards" && <ERPReportCardDesk />}

      {mainTab === "personnel" && (
        <>
          {/* FILTER BUTTONS & ROW CONTROLS */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 rounded-2xl">
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-950 rounded-xl w-full md:w-auto">
          <button
            onClick={() => { setActiveTab("students"); setSearchQuery(""); }}
            className={`flex-1 md:flex-none px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === "students" 
                ? "bg-indigo-600 text-white shadow-sm" 
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            🎓 Students ({users.filter(u => u.role === "student").length})
          </button>
          <button
            onClick={() => { setActiveTab("teachers"); setSearchQuery(""); }}
            className={`flex-1 md:flex-none px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === "teachers" 
                ? "bg-emerald-600 text-white shadow-sm" 
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            👥 Faculty ({users.filter(u => u.role === "teacher").length})
          </button>
          <button
            onClick={() => { setActiveTab("parents"); setSearchQuery(""); }}
            className={`flex-1 md:flex-none px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === "parents" 
                ? "bg-amber-600 text-white shadow-sm" 
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            🏡 Parents ({users.filter(u => u.role === "parent").length})
          </button>
        </div>

        {/* SEARCH BAR */}
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder={`Search ${activeTab}...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 hover:bg-slate-100 dark:bg-slate-950 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white dark:hover:bg-slate-900 placeholder:text-slate-400 text-ellipsis focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery("")} 
              className="absolute right-3 top-2.5 text-slate-450 hover:text-slate-700 text-xs font-bold"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* RENDER TABLE OF RECORDS */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          {filteredUsers.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <div className="mx-auto w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-slate-400 dark:text-slate-600">
                <Search className="h-6 w-6" />
              </div>
              <h2 className="text-sm font-bold text-slate-700 dark:text-white">No Matching Directory Entries Found</h2>
              <p className="text-xs text-slate-450 max-w-sm mx-auto">
                No users found matching "{searchQuery}" under the active {activeTab} section. Try clearing your filters or create a new entry.
              </p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 text-[10px] uppercase font-bold tracking-widest border-b border-slate-150 dark:border-slate-850">
                  <th className="py-3 px-4">Identifier / Bio</th>
                  {activeTab === "students" && (
                    <>
                      <th className="py-3 px-4">Age / DOB</th>
                      <th className="py-3 px-4">Passport Details</th>
                      <th className="py-3 px-4">TC Clearance Status</th>
                      <th className="py-3 px-4">Home Address</th>
                    </>
                  )}
                  {activeTab === "teachers" && (
                    <>
                      <th className="py-3 px-4">Department</th>
                      <th className="py-3 px-4">Subjects Taught</th>
                    </>
                  )}
                  {activeTab === "parents" && (
                    <>
                      <th className="py-3 px-4">Relation Type</th>
                      <th className="py-3 px-4">Linked Student Name</th>
                    </>
                  )}
                  <th className="py-3 px-4 text-center">Settings & Control</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-150 dark:divide-slate-850">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="text-xs hover:bg-slate-50/50 dark:hover:bg-slate-950/20 transition-all">
                    
                    {/* AVATAR + BASIC INFO */}
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <img 
                          src={user.avatar} 
                          alt={user.name} 
                          className="w-9 h-9 rounded-xl object-cover ring-2 ring-slate-100 dark:ring-slate-800"
                        />
                        <div className="space-y-0.5">
                          <span className="font-extrabold text-slate-900 dark:text-white block hover:underline cursor-pointer">
                            {user.name}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                            <Mail className="h-3 w-3 shrink-0" /> {user.email}
                          </span>
                          {user.role === "student" && user.studentInfo && (
                            <span className="text-[10px] bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-400 font-mono px-1.5 py-0.5 rounded uppercase font-bold block mt-1 w-max">
                              ID: {user.arkId || "STU-000"} • Grade {user.studentInfo.grade}-{user.studentInfo.division || "A"} • Roll {user.studentInfo.rollNumber}
                            </span>
                          )}
                          {user.role === "teacher" && (
                            <span className="text-[10px] bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 font-mono px-1.5 py-0.5 rounded uppercase font-bold block mt-1 w-max">
                              {user.arkId || "TCH-000"} • Contact: {user.teacherInfo?.contactInfo}
                            </span>
                          )}
                          {user.role === "parent" && (
                            <span className="text-[10px] bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 font-mono px-1.5 py-0.5 rounded uppercase font-bold block mt-1 w-max">
                              {user.arkId || "PAR-000"} • Guardian Contact
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* STUDENT COLUMNS */}
                    {activeTab === "students" && user.studentInfo && (
                      <>
                        <td className="py-4 px-4 font-sans text-slate-700 dark:text-slate-300">
                          <div className="space-y-0.5">
                            <span className="font-extrabold text-slate-900 dark:text-white block">
                              {user.studentInfo.age || 16} Years
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                              <Calendar className="h-3 w-3" /> DOB: {user.studentInfo.dob || "2010-05-14"}
                            </span>
                          </div>
                        </td>
                        <td className="py-4 px-4 font-mono font-bold text-slate-800 dark:text-slate-300">
                          {user.studentInfo.passport ? (
                            <span className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md w-max text-[11px]">
                              🛂 {user.studentInfo.passport}
                            </span>
                          ) : (
                            <span className="text-slate-400 font-normal italic">None Filled</span>
                          )}
                        </td>
                        <td className="py-4 px-4">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[10px] font-bold ${
                            user.studentInfo.tc === "Not Issued" 
                              ? "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400" 
                              : user.studentInfo.tc === "Issued"
                                ? "bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-300"
                                : "bg-teal-50 text-teal-600 dark:bg-teal-950/40 dark:text-teal-300"
                          }`}>
                            📄 {user.studentInfo.tc || "Not Issued"}
                          </span>
                        </td>
                        <td className="py-4 px-4 max-w-xs text-slate-620 dark:text-slate-350 truncate">
                          {user.studentInfo.address ? (
                            <div className="flex items-start gap-1">
                              <MapPin className="h-3 w-3 shrink-0 mt-0.5 text-slate-400" />
                              <span className="truncate">{user.studentInfo.address}</span>
                            </div>
                          ) : (
                            <span className="text-slate-400 font-normal italic">No address listed</span>
                          )}
                        </td>
                      </>
                    )}

                    {/* TEACHER COLUMNS */}
                    {activeTab === "teachers" && user.teacherInfo && (
                      <>
                        <td className="py-4 px-4 font-sans text-slate-700 dark:text-slate-300">
                          <span className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1">
                            <Building className="h-3.5 w-3.5 text-slate-400" /> {user.teacherInfo.department}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex flex-wrap gap-1 max-w-xs">
                            {user.teacherInfo.subjectsTaught && user.teacherInfo.subjectsTaught.length > 0 ? (
                              user.teacherInfo.subjectsTaught.map((subId) => {
                                const matchedSub = subjects.find(s => s.id === subId);
                                return (
                                  <span key={subId} className="bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 font-mono px-1.5 py-0.5 rounded text-[9px] font-bold">
                                    {matchedSub?.name || subId}
                                  </span>
                                );
                              })
                            ) : (
                              <span className="text-slate-400 font-normal italic text-[10px]">No subjects assigned</span>
                            )}
                          </div>
                        </td>
                      </>
                    )}

                    {/* PARENT COLUMNS */}
                    {activeTab === "parents" && user.parentInfo && (
                      <>
                        <td className="py-4 px-4 text-slate-705 dark:text-slate-200">
                          <span className="bg-amber-50 dark:bg-amber-950/30 text-amber-850 dark:text-amber-300 px-2.5 py-1 rounded-xl text-[10px] font-bold uppercase tracking-wider">
                            Relationship: {user.parentInfo.relation}
                          </span>
                        </td>
                        <td className="py-4 px-4 font-extrabold text-slate-800 dark:text-white">
                          <div className="space-y-0.5">
                            <span className="block">{user.parentInfo.childName}</span>
                            <span className="text-[10px] text-slate-400 font-mono font-normal">
                              Child Email: {user.parentInfo.childEmail}
                            </span>
                          </div>
                        </td>
                      </>
                    )}

                    {/* EDIT & REMOVE BUTTON ACTIONS */}
                    <td className="py-4 px-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => openEditForm(user)}
                          className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-350 hover:text-indigo-650 dark:hover:text-indigo-400 rounded-lg cursor-pointer transition-all"
                          title="Edit directory attributes"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => setUserToDelete(user)}
                          className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-red-650 dark:hover:text-red-400 rounded-lg cursor-pointer transition-all"
                          title="Permanently erase record"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  )}

      {/* STAGED DELETE MODAL OVERLAY */}
      {userToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-sm w-full space-y-4 border border-slate-200 dark:border-slate-800 shadow-2xl relative animate-in fade-in zoom-in-95 duration-150">
            <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
              🛑 Purge Directory Record?
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Are you completely sure you want to delete <b className="text-slate-900 dark:text-white font-black">"{userToDelete.name}"</b>? This action immediately vaporist-purges their student dossiers, submissions, or faculty files.
            </p>
            <div className="flex gap-2 justify-end pt-2">
              <button
                onClick={() => setUserToDelete(null)}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 dark:text-white rounded-xl text-xs font-bold cursor-pointer hover:bg-slate-200"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold cursor-pointer transition-all"
              >
                Confirm Delete ✕
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CREATE / EDIT OVERLAY MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl relative my-8 max-h-[90vh] overflow-y-auto space-y-5 scrollbar-thin">
            
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-150 dark:border-slate-850">
              <div className="space-y-0.5">
                <span className="text-[9px] bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 uppercase tracking-widest font-black px-2 py-0.5 rounded-full">
                  {editingUser ? "Directory Modification Link" : "System Record Creation"}
                </span>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  {editingUser ? `Configure: ${editingUser.name}` : `Register New ${formRole === "student" ? "Student" : formRole === "teacher" ? "Faculty Teacher" : "Parent guardian"}`}
                </h3>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 rounded-xl cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Content Form */}
            <form onSubmit={handleSaveUser} className="space-y-4">
              
              {/* PRIMARY CONTACT INFO */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] text-slate-400 font-extrabold uppercase block mb-1">Full Legal Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Eleanor Vance"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 dark:bg-slate-950 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 font-extrabold uppercase block mb-1">Official Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. eleanor.vance@school.com"
                    value={formEmail}
                    disabled={!!editingUser}
                    onChange={(e) => setFormEmail(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 dark:bg-slate-950 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-900 dark:text-white disabled:opacity-50"
                  />
                </div>
              </div>

              {/* SPECIFIC STUDENT ERP SECTION */}
              {formRole === "student" && (
                <div className="space-y-4 p-4 bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-150/50 dark:border-indigo-950/40 rounded-2xl">
                  <span className="text-[10px] uppercase font-black text-indigo-700 dark:text-indigo-400 block tracking-widest">
                    🎓 Academic and Demographic Dossier
                  </span>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div>
                      <label className="text-[10px] text-slate-400 font-bold block mb-1">Grade Level</label>
                      <select
                        value={stuGrade}
                        onChange={(e) => setStuGrade(e.target.value)}
                        className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-bold"
                      >
                        <option value="Grade 9">Grade 9</option>
                        <option value="Grade 10">Grade 10</option>
                        <option value="Grade 11">Grade 11</option>
                        <option value="Grade 12">Grade 12</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 font-bold block mb-1">Division</label>
                      <input
                        type="text"
                        placeholder="A"
                        value={stuDivision}
                        onChange={(e) => setStuDivision(e.target.value)}
                        className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-bold uppercase"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 font-bold block mb-1">Roll Number</label>
                      <input
                        type="text"
                        placeholder="EH-2026-X"
                        value={stuRoll}
                        onChange={(e) => setStuRoll(e.target.value)}
                        className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-mono font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 font-bold block mb-1">Age</label>
                      <input
                        type="number"
                        min={5}
                        max={30}
                        value={stuAge}
                        onChange={(e) => setStuAge(parseInt(e.target.value) || 16)}
                        className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-bold"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="text-[10px] text-slate-400 font-bold block mb-1">Passport Number</label>
                      <input
                        type="text"
                        placeholder="e.g. Z-8930129"
                        value={stuPassport}
                        onChange={(e) => setStuPassport(e.target.value)}
                        className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-mono font-bold uppercase"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 font-bold block mb-1">TC Clearance Status</label>
                      <select
                        value={stuTC}
                        onChange={(e) => setStuTC(e.target.value)}
                        className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-bold"
                      >
                        <option value="Not Issued">📄 Not Issued (Clear)</option>
                        <option value="Pending Clearance">⏳ Pending Clearance</option>
                        <option value="Issued">🛑 Issued (Transferred Out)</option>
                        <option value="Archived">📂 Archived</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 font-bold block mb-1">Date of Birth</label>
                      <input
                        type="date"
                        value={stuDob}
                        onChange={(e) => setStuDob(e.target.value)}
                        className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-bold"
                      />
                    </div>
                  </div>

                  {/* Scholastic metrics */}
                  <div className="grid grid-cols-2 gap-3 pb-2">
                    <div>
                      <label className="text-[10px] text-slate-400 font-bold block mb-1">GPA Tracker</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        max="4"
                        value={stuGPA}
                        onChange={(e) => setStuGPA(parseFloat(e.target.value) || 4.0)}
                        className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-sans font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 font-bold block mb-1">Attendance Record %</label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={stuAttendance}
                        onChange={(e) => setStuAttendance(parseInt(e.target.value) || 100)}
                        className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-sans font-bold"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-400 font-bold block mb-1">Residential Address</label>
                    <textarea
                      placeholder="Street, City, State and ZIP code details..."
                      rows={2}
                      value={stuAddress}
                      onChange={(e) => setStuAddress(e.target.value)}
                      className="w-full p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white"
                    />
                  </div>

                  {/* NESTED PARENT AND GUARDIAN ROW INSERTION IN DATABASE */}
                  <div className="border-t border-slate-200 dark:border-slate-800 pt-3 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] uppercase font-mono font-black text-slate-450 tracking-wider">
                        👨‍👩‍👦 Co-Linked Guardians ({stuGuardians.length})
                      </span>
                    </div>

                    <div className="space-y-1.5 max-h-32 overflow-y-auto divide-y divide-slate-150 dark:divide-slate-850">
                      {stuGuardians.length === 0 ? (
                        <p className="text-[10px] italic text-slate-400">No custom guardians staged. Default contacts will apply.</p>
                      ) : (
                        stuGuardians.map((g, gi) => (
                          <div key={gi} className="flex items-center justify-between py-1.5 text-[10px] text-slate-650 dark:text-slate-350">
                            <span>
                              <b>{g.name}</b> ({g.relation}) • 📞 {g.phone} • {g.email}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleRemoveGuardianRow(gi)}
                              className="text-red-500 hover:text-red-700 font-bold text-xs"
                            >
                              ✕ Remove
                            </button>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Stage interface */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-2 bg-slate-100/50 dark:bg-slate-950/40 p-3 rounded-xl">
                      <div className="md:col-span-3">
                        <input
                          type="text"
                          placeholder="Guardian Name"
                          value={guardName}
                          onChange={(e) => setGuardName(e.target.value)}
                          className="w-full p-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded text-[10px]"
                        />
                      </div>
                      <div className="md:col-span-3">
                        <select
                          value={guardRelation}
                          onChange={(e) => setGuardRelation(e.target.value)}
                          className="w-full p-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded text-[10px]"
                        >
                          <option value="Father">Father</option>
                          <option value="Mother">Mother</option>
                          <option value="Guardian">Guardian</option>
                          <option value="Local Host">Local Host</option>
                        </select>
                      </div>
                      <div className="md:col-span-3">
                        <input
                          type="text"
                          placeholder="Mobile Phone"
                          value={guardPhone}
                          onChange={(e) => setGuardPhone(e.target.value)}
                          className="w-full p-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded text-[10px]"
                        />
                      </div>
                      <div className="md:col-span-3 flex gap-1">
                        <input
                          type="email"
                          placeholder="Guardian Email"
                          value={guardEmail}
                          onChange={(e) => setGuardEmail(e.target.value)}
                          className="w-full p-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded text-[10px] flex-1"
                        />
                        <button
                          type="button"
                          onClick={() => handleAddGuardianRow()}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white px-2.5 py-1 rounded text-[10px] font-black cursor-pointer uppercase shrink-0"
                        >
                          + Add
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* SPECIFIC TEACHER FORMS */}
              {formRole === "teacher" && (
                <div className="space-y-4 p-4 bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/10 rounded-2xl">
                  <span className="text-[10px] uppercase font-black text-emerald-700 dark:text-emerald-400 block tracking-widest">
                    👥 Faculty Specialization Attributes
                  </span>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] text-slate-400 font-bold block mb-1">Primary Academic Department</label>
                      <input
                        type="text"
                        placeholder="e.g. Core Sciences, Humanities, Mathematics"
                        value={tchDept}
                        onChange={(e) => setTchDept(e.target.value)}
                        className="w-full p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 font-bold block mb-1">Direct Contact Info / Phone</label>
                      <input
                        type="text"
                        placeholder="e.g. +1 (555) 0192-332"
                        value={tchContact}
                        onChange={(e) => setTchContact(e.target.value)}
                        className="w-full p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold"
                      />
                    </div>
                  </div>

                  {/* CHOOSE SUBJECTS TO TEACH */}
                  <div className="space-y-2">
                    <label className="text-[10px] text-slate-400 font-bold block">Assigned / Enrolled Subjects</label>
                    <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-xl">
                      {subjects.map((sub) => (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => toggleSubjectSelected(sub.id)}
                          className={`p-2.5 text-left rounded-xl border text-[10px] font-bold transition-all flex items-center justify-between ${
                            tchSubjects.includes(sub.id)
                              ? "bg-emerald-50 border-emerald-550 text-emerald-800 dark:bg-emerald-950/20 dark:border-emerald-900 dark:text-emerald-300"
                              : "border-slate-150 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-850 text-slate-700 dark:text-slate-250"
                          }`}
                        >
                          <div className="space-y-0.5">
                            <span>{sub.name}</span>
                            <span className="block text-[8px] opacity-70 uppercase tracking-widest">{sub.grade} • {sub.code}</span>
                          </div>
                          {tchSubjects.includes(sub.id) && <Check className="h-3 w-3 text-emerald-600 shrink-0" />}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* SPECIFIC PARENT FORM */}
              {formRole === "parent" && (
                <div className="space-y-4 p-4 bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/10 rounded-2xl">
                  <span className="text-[10px] uppercase font-black text-amber-700 dark:text-amber-400 block tracking-widest">
                    🏡 Parent-Guardian Relational bindings
                  </span>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="text-[10px] text-slate-400 font-bold block mb-1">Relation Type</label>
                      <select
                        value={parRelation}
                        onChange={(e) => setParRelation(e.target.value)}
                        className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-bold font-sans"
                      >
                        <option value="Father">Father</option>
                        <option value="Mother">Mother</option>
                        <option value="Guardian">Legal Guardian</option>
                        <option value="Sponsor">Financial Sponsor</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 font-bold block mb-1">Linked Child Name</label>
                      <input
                        type="text"
                        placeholder="e.g. Alex Johnson"
                        required
                        value={parChildName}
                        onChange={(e) => setParChildName(e.target.value)}
                        className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 font-bold block mb-1">Child Roster Email</label>
                      <input
                        type="email"
                        placeholder="e.g. alex@eduhub.com"
                        required
                        value={parChildEmail}
                        onChange={(e) => setParChildEmail(e.target.value)}
                        className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-bold font-mono"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* ACTION DIALOG FOOTER */}
              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-150 dark:border-slate-850">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-150 dark:bg-slate-850 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer transition-all"
                >
                  {editingUser ? "Save System Update" : "Register Records Account"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
