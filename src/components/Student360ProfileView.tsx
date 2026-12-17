import React, { useState } from "react";
import { useApp } from "../AppContext";
import { 
  User as LucideUser, 
  Phone, 
  MapPin, 
  Calendar, 
  GraduationCap, 
  TrendingUp, 
  CheckCircle, 
  FileText, 
  Plus, 
  Trash2, 
  Clock, 
  BookOpen, 
  UserX, 
  Mail, 
  ShieldAlert, 
  Upload, 
  PlusCircle, 
  ArrowLeft,
  ChevronRight,
  MessageCircle,
  AlertCircle
} from "lucide-react";
import { User, StudentDocument, StudentParentGuardian, StudentCommunicationLog, StudentTimelineEvent } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface Student360ProfileViewProps {
  studentId: string;
  onBack?: () => void;
  readOnly?: boolean;
}

export const Student360ProfileView: React.FC<Student360ProfileViewProps> = ({ 
  studentId, 
  onBack,
  readOnly = false 
}) => {
  const { 
    users, 
    subjects, 
    assignments, 
    updateProfile, 
    triggerPushSimulation,
    triggerMessengerRedirect 
  } = useApp();

  // Find the target student
  const student = users.find(u => u.id === studentId);

  // States
  const [activeTab, setActiveTab] = useState<
    "personal" | "academic" | "attendance" | "documents" | "parents" | "teachers" | "communication" | "timeline"
  >("personal");

  // Editorial loading state for interactive actions
  const [loadingAction, setLoadingAction] = useState<string | null>(null);

  // 1. Personal Information form state
  const [editPersonal, setEditPersonal] = useState(false);
  const [pName, setPName] = useState(student?.name || "");
  const [pPhone, setPPhone] = useState(student?.studentInfo?.phone || "");
  const [pAddress, setPAddress] = useState(student?.studentInfo?.address || "");
  const [pDob, setPDob] = useState(student?.studentInfo?.dob || "2009-04-12");
  const [pAge, setPAge] = useState(student?.studentInfo?.age?.toString() || "16");
  const [pPassport, setPPassport] = useState(student?.studentInfo?.passport || "");
  const [pTc, setPTc] = useState(student?.studentInfo?.tc || "Not Issued");
  const [pDivision, setPDivision] = useState(student?.studentInfo?.division || "A");
  const [pRoll, setPRoll] = useState(student?.studentInfo?.rollNumber || "EH-2026-089");

  // 2. Add raw academic grades scores form
  const [gradedGPA, setGradedGPA] = useState(student?.studentInfo?.gpa.toString() || "3.84");

  // 3. New doc simulated upload section
  const [newDocName, setNewDocName] = useState("");
  const [newDocCategory, setNewDocCategory] = useState("Report Card");
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);

  // 4. New parent guardian addition details
  const [parentName, setParentName] = useState("");
  const [parentRelation, setParentRelation] = useState("Father");
  const [parentEmail, setParentEmail] = useState("");
  const [parentPhone, setParentPhone] = useState("");

  // 5. New communication logs entry card
  const [commChannel, setCommChannel] = useState<"Email" | "Call" | "In-Person" | "Portal Message">("Portal Message");
  const [commSummary, setCommSummary] = useState("");
  const [commTeacher, setCommTeacher] = useState("Dr. Sarah Marcus");

  // 6. New Timeline Checkpoints
  const [tlTitle, setTlTitle] = useState("");
  const [tlDesc, setTlDesc] = useState("");
  const [tlType, setTlType] = useState<"academic" | "attendance" | "discipline" | "achievement" | "enrollment" | "milestone">("milestone");

  // Attendance rate edit
  const [editAttendance, setEditAttendance] = useState(false);
  const [attendanceRate, setAttendanceRate] = useState(student?.studentInfo?.attendance || 94.2);

  if (!student) {
    return (
      <div className="p-8 text-center bg-rose-50 dark:bg-rose-950/20 text-rose-800 rounded-2xl flex flex-col items-center justify-center space-y-4">
        <UserX className="h-10 w-10 text-rose-500" />
        <h4 className="text-sm font-bold">Error: Student profile records not accessible.</h4>
        {onBack && (
          <button onClick={onBack} className="text-xs bg-rose-100 hover:bg-rose-200 px-3 py-1 rounded">
            Return to list
          </button>
        )}
      </div>
    );
  }

  const studentInfo = student.studentInfo || {
    email: student.email,
    grade: "Grade 11",
    rollNumber: "EH-2026-N/A",
    attendance: 100,
    gpa: 4.0,
    parents: [],
    documents: [],
    communications: [],
    timeline: []
  };

  // Derive Assigned Teachers Automatically
  // "Teachers linked to the student should be automatically derived from the student's class and enrolled subjects."
  const studentYearGroup = studentInfo.grade; // e.g. "Grade 11"
  // Enrolled subjects are matching the student's year level
  const studentSubjects = subjects.filter(subj => subj.grade === studentYearGroup);
  const subjectIdsForStudent = studentSubjects.map(s => s.id);
  
  // Find teachers teaching these subjects
  const derivedTeachers = users.filter(usr => {
    if (usr.role !== "teacher" || !usr.teacherInfo) return false;
    const taught = usr.teacherInfo.subjectsTaught || [];
    return taught.some(id => subjectIdsForStudent.includes(id));
  });

  // Calculate Academic Records dynamic points
  // Filter graded assignments for this student
  const studentSubmissions = assignments.filter(a => a.submitted || a.gradeScore);

  // Recharts custom performance history mapping
  const chartPerformanceData = [
    { name: "Sem 1 Mid", score: 85 },
    { name: "Sem 1 Final", score: 89 },
    { name: "Term 2 Test", score: Math.min(100, Math.floor(studentInfo.gpa * 23 + 2)) },
    { name: "Latest Avg", score: Math.min(100, Math.floor(studentInfo.gpa * 25)) }
  ];

  // Action: Save Personal Info
  const handleSavePersonal = () => {
    const updatedInfo = {
      ...studentInfo,
      phone: pPhone,
      address: pAddress,
      dob: pDob,
      age: pAge ? parseInt(pAge) : undefined,
      passport: pPassport,
      tc: pTc,
      division: pDivision,
      rollNumber: pRoll
    };

    updateProfile(student.id, {
      name: pName,
      studentInfo: updatedInfo
    });
    setEditPersonal(false);
    triggerPushSimulation("🔄 Records Synchronized", `Personal records updated for ${student.name}.`);
  };

  // Action: Add simulated Document with progression
  const handleAddDocumentSimulated = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDocName.trim()) {
      triggerPushSimulation("⚠️ Missing File Name", "Please specify a valid file name.");
      return;
    }

    setUploadProgress(10);
    // Dynamic progress bar
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev === null) return 100;
        if (prev >= 90) {
          clearInterval(interval);
          setTimeout(() => {
            const newDocId = "doc-" + Date.now();
            const newDoc: StudentDocument = {
              id: newDocId,
              name: newDocName.endsWith(".pdf") ? newDocName : `${newDocName}.pdf`,
              category: newDocCategory,
              uploadedAt: new Date().toISOString().split("T")[0],
              size: `${(Math.random() * 2 + 0.1).toFixed(1)} MB`
            };

            const updatedDocs = [...(studentInfo.documents || []), newDoc];
            const updatedInfo = {
              ...studentInfo,
              documents: updatedDocs
            };

            updateProfile(student.id, { studentInfo: updatedInfo });
            setUploadProgress(null);
            setNewDocName("");
            triggerPushSimulation("📁 Document Compiled", `Uploaded "${newDoc.name}" directly to student records.`);
          }, 400);
          return 100;
        }
        return prev + 30;
      });
    }, 200);
  };

  // Action: Delete Document safely
  const handleDeleteDocument = (docId: string) => {
    const remainingDocs = (studentInfo.documents || []).filter(d => d.id !== docId);
    updateProfile(student.id, {
      studentInfo: {
        ...studentInfo,
        documents: remainingDocs
      }
    });
    triggerPushSimulation("🗑️ Document Purged", "Document successfully removed from student storage folder.");
  };

  // Action: Update GPAs directly
  const handleSaveGPA = () => {
    const gpaFloat = parseFloat(gradedGPA);
    if (isNaN(gpaFloat) || gpaFloat < 0 || gpaFloat > 4.5) {
      triggerPushSimulation("⚠️ Out-of-bounds GPA", "GPA score must be between 0.00 and 4.50.");
      return;
    }
    updateProfile(student.id, {
      studentInfo: {
        ...studentInfo,
        gpa: gpaFloat
      }
    });
    triggerPushSimulation("🎓 Academic Record Mutated", `${student.name}'s general GPA updated to ${gpaFloat.toFixed(2)}`);
  };

  // Action: Save Attendance exceptions
  const handleSaveAttendance = () => {
    updateProfile(student.id, {
      studentInfo: {
        ...studentInfo,
        attendance: attendanceRate
      }
    });
    setEditAttendance(false);
    triggerPushSimulation("📢 Attendance Adjusted", `Class roster attendance rate updated to ${attendanceRate}% for ${student.name}.`);
  };

  // Action: Add guardian contact
  const handleAddGuardian = (e: React.FormEvent) => {
    e.preventDefault();
    if (!parentName || !parentEmail) {
      triggerPushSimulation("⚠️ Relational Info Required", "Guardian's Name and Email credentials are required.");
      return;
    }
    const newGuard: StudentParentGuardian = {
      name: parentName,
      relation: parentRelation,
      email: parentEmail,
      phone: parentPhone || "+1 (555) 0000"
    };

    const updatedParents = [...(studentInfo.parents || []), newGuard];
    updateProfile(student.id, {
      studentInfo: {
        ...studentInfo,
        parents: updatedParents
      }
    });

    setParentName("");
    setParentEmail("");
    setParentPhone("");
    triggerPushSimulation("👨‍👩‍👦 Guardian Linked", `Linked new portal contact for ${newGuard.name} (${newGuard.relation}).`);
  };

  // Action: Delete guardian contact
  const handleDeleteGuardian = (email: string) => {
    const remaining = (studentInfo.parents || []).filter(p => p.email !== email);
    updateProfile(student.id, {
      studentInfo: {
        ...studentInfo,
        parents: remaining
      }
    });
    triggerPushSimulation("🗑️ Contact Severed", "Parent contact unmapped successfully.");
  };

  // Action: Log Communication Entry
  const handleAddNewCommLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commSummary.trim()) {
      triggerPushSimulation("⚠️ Empty Log", "Provide a brief description summarizing the conversation.");
      return;
    }

    const newLog: StudentCommunicationLog = {
      id: "com-" + Date.now(),
      date: new Date().toISOString().split("T")[0],
      teacherName: commTeacher,
      channel: commChannel,
      summary: commSummary
    };

    const updatedLogs = [newLog, ...(studentInfo.communications || [])];
    updateProfile(student.id, {
      studentInfo: {
        ...studentInfo,
        communications: updatedLogs
      }
    });

    setCommSummary("");
    triggerPushSimulation("📝 Dialogue Logged", "Inbound contact log committed to student's 360 portfolio.");
  };

  // Action: Add Timeline Checkpoint
  const handleAddTimeline = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tlTitle.trim() || !tlDesc.trim()) {
      triggerPushSimulation("⚠️ Missing Title", "Please state a milestone title and description.");
      return;
    }

    const newEvent: StudentTimelineEvent = {
      id: "tl-" + Date.now(),
      date: new Date().toISOString().split("T")[0],
      title: tlTitle,
      description: tlDesc,
      type: tlType
    };

    const updatedTimeline = [newEvent, ...(studentInfo.timeline || [])];
    updateProfile(student.id, {
      studentInfo: {
        ...studentInfo,
        timeline: updatedTimeline
      }
    });

    setTlTitle("");
    setTlDesc("");
    triggerPushSimulation("✨ Milestones Logged", `Historical checkpoint "${newEvent.title}" posted dynamically.`);
  };

  return (
    <div className="space-y-6" id="student-360-container">
      
      {/* PROFILE TOP BAR SUMMARY BAR */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3">
          {onBack && (
            <button 
              onClick={onBack}
              className="p-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-350 rounded-2xl cursor-pointer transition-all flex items-center justify-center shrink-0"
              title="Return to Class Roster"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
          )}
          <div className="flex items-center gap-3">
            <img 
              src={student.avatar} 
              alt={student.name}
              className="h-14 w-14 rounded-full border-2 border-indigo-500/20 shadow-xs shrink-0" 
            />
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white leading-tight">{student.name}</h2>
                <span className="text-[10px] bg-slate-100 dark:bg-slate-805 text-slate-500 font-mono font-bold uppercase py-0.5 px-2 rounded-full">
                  {studentInfo.rollNumber}
                </span>
                <span className="text-[10px] bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-semibold py-0.5 px-2 rounded-full">
                  {studentInfo.grade} - Div {studentInfo.division || "A"}
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono mt-0.5 font-medium">{student.email}</p>
            </div>
          </div>
        </div>

        {/* Dynamic GPA & Attendance Quick Indicators */}
        <div className="flex items-center gap-3 self-start md:self-auto">
          <div className="text-center px-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl">
            <span className="text-[10px] text-slate-400 block font-semibold uppercase tracking-wider">Reports GPA</span>
            <span className="text-sm font-black text-slate-900 dark:text-indigo-300 font-mono">
              ★ {studentInfo.gpa.toFixed(2)}
            </span>
          </div>
          <div className="text-center px-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl">
            <span className="text-[10px] text-slate-400 block font-semibold uppercase tracking-wider">Attendance</span>
            <span className={`text-sm font-black font-mono ${studentInfo.attendance < 90 ? "text-rose-500" : "text-emerald-500"}`}>
              {studentInfo.attendance}%
            </span>
          </div>
        </div>
      </div>

      {/* 360 INTERACTIVE TAB STRIP */}
      <div className="flex gap-1 overflow-x-auto pb-1.5 scrollbar-thin border-b border-slate-100 dark:border-slate-805" id="360-tab-rail">
        {[
          { id: "personal", label: "Personal Details", icon: LucideUser },
          { id: "academic", label: "Academic Records", icon: TrendingUp },
          { id: "attendance", label: "Roster Attendance", icon: CheckCircle },
          { id: "documents", label: "Enclosed Docs", icon: FileText },
          { id: "parents", label: "Parents & Guardians", icon: Mail },
          { id: "teachers", label: "Assigned Teachers", icon: GraduationCap },
          { id: "communication", label: "Direct Dialogue", icon: Clock },
          { id: "timeline", label: "Life Timeline", icon: Calendar },
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 text-xs font-bold whitespace-nowrap rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
                isActive 
                  ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950" 
                  : "text-slate-500 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB SUB-SCREENS */}
      <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 p-6 rounded-3xl min-h-[380px] hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-300">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.18 }}
            className="space-y-6"
          >
            
            {/* 1. PERSONAL INFORMATION */}
            {activeTab === "personal" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="360-personal-tab">
                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                    <LucideUser className="h-4 w-4 text-indigo-500" /> Core Demographic Data
                  </h3>

                  {editPersonal ? (
                    <div className="space-y-3 bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-100 dark:border-slate-850">
                      <div>
                        <label className="text-[10px] text-slate-400 font-bold uppercase">Full Student Name</label>
                        <input 
                          type="text" 
                          value={pName} 
                          onChange={(e) => setPName(e.target.value)}
                          className="w-full mt-1 p-2 bg-white dark:bg-slate-905 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-bold text-slate-900 dark:text-white"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] text-slate-400 font-bold uppercase block">Roll Number</label>
                          <input 
                            type="text" 
                            value={pRoll} 
                            onChange={(e) => setPRoll(e.target.value)}
                            className="w-full mt-1 p-2 bg-white dark:bg-slate-905 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-mono"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-slate-400 font-bold uppercase block">Division Roster</label>
                          <input 
                            type="text" 
                            value={pDivision} 
                            onChange={(e) => setPDivision(e.target.value)}
                            className="w-full mt-1 p-2 bg-white dark:bg-slate-905 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-bold"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-400 font-bold uppercase block">Student Mobile</label>
                        <input 
                          type="text" 
                          value={pPhone} 
                          onChange={(e) => setPPhone(e.target.value)}
                          className="w-full mt-1 p-2 bg-white dark:bg-slate-905 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-mono"
                          placeholder="+1 (555) 000-0000"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-400 font-bold uppercase block">Date of Birth</label>
                        <input 
                          type="date" 
                          value={pDob} 
                          onChange={(e) => setPDob(e.target.value)}
                          className="w-full mt-1 p-2 bg-white dark:bg-slate-905 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-bold"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] text-slate-400 font-bold uppercase block">Age</label>
                          <input 
                            type="number" 
                            value={pAge} 
                            onChange={(e) => setPAge(e.target.value)}
                            className="w-full mt-1 p-2 bg-white dark:bg-slate-905 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-bold"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-slate-400 font-bold uppercase block">Passport ID</label>
                          <input 
                            type="text" 
                            value={pPassport} 
                            onChange={(e) => setPPassport(e.target.value)}
                            className="w-full mt-1 p-2 bg-white dark:bg-slate-905 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-mono font-bold uppercase"
                            placeholder="Passport Number"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-400 font-bold uppercase block">TC Clearance Status</label>
                        <select
                          value={pTc}
                          onChange={(e) => setPTc(e.target.value)}
                          className="w-full mt-1 p-2 bg-white dark:bg-slate-905 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-bold"
                        >
                          <option value="Not Issued">📄 Not Issued (Clear)</option>
                          <option value="Pending Clearance">⏳ Pending Clearance</option>
                          <option value="Issued">🛑 Issued (Transferred Out)</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-400 font-bold uppercase block">Residential Address</label>
                        <textarea 
                          value={pAddress} 
                          onChange={(e) => setPAddress(e.target.value)}
                          className="w-full mt-1 p-2 bg-white dark:bg-slate-905 border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
                          placeholder="Home street credentials"
                          rows={2}
                        />
                      </div>

                      <div className="flex gap-2 justify-end pt-2">
                        <button 
                          onClick={() => setEditPersonal(false)}
                          className="px-3 py-1.5 text-xs text-slate-500 hover:underline cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button 
                          onClick={handleSavePersonal}
                          className="px-4 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-700 cursor-pointer transition-all"
                        >
                          Save Changes
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4 text-xs font-sans">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl space-y-1">
                          <span className="text-[10px] text-slate-400 font-bold uppercase">Mobile Contact</span>
                          <p className="font-mono text-slate-800 dark:text-slate-200 font-bold flex items-center gap-1">
                            <Phone className="h-3 w-3 text-slate-400" /> {studentInfo.phone || "No phone added"}
                          </p>
                        </div>
                        <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl space-y-1">
                          <span className="text-[10px] text-slate-400 font-bold uppercase">Date of Birth</span>
                          <p className="font-sans text-slate-800 dark:text-slate-200 font-bold flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5 text-slate-400" /> {studentInfo.dob || "2009-04-12"}
                          </p>
                        </div>
                      </div>

                      <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl space-y-1.5">
                        <span className="text-[10px] text-slate-400 font-bold uppercase">Home Address Location</span>
                        <p className="font-sans text-slate-800 dark:text-slate-200 font-bold flex items-start gap-1.5 leading-snug">
                          <MapPin className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                          <span>{studentInfo.address || "No official address listed in master roster."}</span>
                        </p>
                      </div>

                      <div className="grid grid-cols-3 gap-2.5">
                        <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl space-y-1 animate-pulse-once">
                          <span className="text-[10px] text-slate-400 font-bold uppercase block">Student Age</span>
                          <p className="font-extrabold text-slate-800 dark:text-slate-205">
                            👦 {studentInfo.age || 16} years
                          </p>
                        </div>
                        <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl space-y-1 col-span-2">
                          <span className="text-[10px] text-slate-400 font-bold uppercase block">Passport ID</span>
                          <p className="font-mono text-xs font-bold text-slate-850 dark:text-slate-100">
                            🛂 {studentInfo.passport || "No Passport Registered"}
                          </p>
                        </div>
                      </div>

                      <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl space-y-1">
                        <span className="text-[10px] text-slate-400 font-bold uppercase block">Transfer Certificate (TC)</span>
                        <p className={`font-bold flex items-center gap-1.5 text-[11px] ${
                          studentInfo.tc === "Issued" ? "text-rose-500" :
                          studentInfo.tc === "Pending Clearance" ? "text-amber-500" : "text-emerald-500"
                        }`}>
                          {studentInfo.tc === "Issued" ? "🛑 Issued (Transferred Out)" :
                           studentInfo.tc === "Pending Clearance" ? "⏳ Pending Clearance Status" : "📄 Not Issued (Clear / Active Student)"}
                        </p>
                      </div>

                      {!readOnly && (
                        <button
                          onClick={() => setEditPersonal(true)}
                          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-750 dark:text-slate-200 rounded-xl text-xs font-bold transition-all cursor-pointer"
                        >
                          ✏️ Edit Personal Details
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Digital Workspace statistics card */}
                <div className="space-y-4 border-t pt-6 md:border-t-0 md:pt-0 md:border-l md:pl-6 border-slate-100 dark:border-slate-800">
                  <h3 className="text-sm font-bold text-slate-905 dark:text-white uppercase tracking-wider">
                    EduHub System Metadata
                  </h3>
                  <div className="space-y-3 font-sans text-xs">
                    <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl flex items-center justify-between">
                      <span className="font-bold text-slate-600 dark:text-slate-400">Unique Identifier</span>
                      <span className="font-mono text-indigo-600 dark:text-indigo-400 font-bold">{student.arkId || "STU-000"}</span>
                    </div>
                    <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl flex items-center justify-between">
                      <span className="font-bold text-slate-600 dark:text-slate-400">Class Year Level</span>
                      <span className="font-sans text-slate-900 dark:text-slate-100 font-bold">{studentInfo.grade}</span>
                    </div>
                    <div className="p-4 bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/10 rounded-2xl flex items-center justify-between">
                      <span className="font-bold text-emerald-800 dark:text-emerald-400">Account Access Role</span>
                      <span className="bg-emerald-500 text-white font-mono px-2 py-0.5 rounded text-[9px] font-extrabold uppercase">
                        {student.role}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 2. ACADEMIC RECORDS */}
            {activeTab === "academic" && (
              <div className="space-y-6 animate-fadeIn" id="360-academic-tab">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-emerald-500" /> Transcripts & Subject Performance Tracks
                  </h3>

                  {/* Direct GPA Adjustment block */}
                  {!readOnly && (
                    <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-950 p-2 rounded-xl border border-slate-150 dark:border-slate-800">
                      <span className="text-[10px] font-bold text-slate-400">Override GPA:</span>
                      <input 
                        type="number" 
                        step="0.01" 
                        min="0" 
                        max="4.5" 
                        value={gradedGPA} 
                        onChange={(e) => setGradedGPA(e.target.value)}
                        className="w-14 p-1 rounded border border-slate-300 dark:border-slate-800 text-xs font-bold text-center bg-white text-slate-900"
                      />
                      <button 
                        onClick={handleSaveGPA}
                        className="px-2 py-1 bg-indigo-650 hover:bg-indigo-700 text-white rounded text-[10px] font-bold cursor-pointer"
                      >
                        Adjust
                      </button>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Performance Curve graph */}
                  <div className="lg:col-span-6 bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-100 dark:border-slate-850 space-y-3">
                    <span className="text-[10px] uppercase font-mono font-bold text-slate-450 block">Grade Curve Progress</span>
                    <div className="h-44">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={chartPerformanceData}>
                          <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                          <XAxis dataKey="name" stroke="#94a3b8" fontSize={9} />
                          <YAxis stroke="#94a3b8" fontSize={9} domain={[50, 100]} />
                          <Tooltip contentStyle={{ fontSize: 10, background: "#1e293b", border: "0px", borderRadius: 8, color: "#fff" }} />
                          <Line 
                            type="monotone" 
                            dataKey="score" 
                            stroke="#6366f1" 
                            strokeWidth={3} 
                            activeDot={{ r: 6 }} 
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="lg:col-span-6 space-y-4">
                    <span className="text-[10px] uppercase font-mono font-bold text-slate-450 block">Enrolled Courses GPA Standings</span>
                    
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      {studentSubjects.map(subj => (
                        <div key={subj.id} className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-855 rounded-xl flex items-center justify-between">
                          <p className="font-bold text-slate-800 dark:text-slate-100 truncate pr-2">{subj.name}</p>
                          <span className="font-mono bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 px-1.5 py-0.5 rounded font-extrabold text-[10px]">
                            {studentInfo.gpa > 3.8 ? "A (4.0)" : studentInfo.gpa > 3.4 ? "B+ (3.5)" : "B (3.0)"}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Submissions checklist */}
                <div className="space-y-3 pt-2">
                  <span className="text-[10px] uppercase font-mono font-bold text-slate-450 block">Assessments Hand-Ins & Scores Ledger</span>
                  {studentSubmissions.length === 0 ? (
                    <div className="p-4 text-center bg-slate-50 dark:bg-slate-950 rounded-xl text-slate-400 text-xs">
                      No assignments solved or graded yet for this student user.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {studentSubmissions.map(submission => {
                        const subj = subjects.find(s => s.id === submission.subjectId);
                        return (
                          <div 
                            key={submission.id}
                            className="bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 p-3 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs"
                          >
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-[9px] bg-indigo-50 dark:bg-indigo-950/45 text-indigo-600 dark:text-indigo-400 font-bold px-1.5 py-0.5 rounded">
                                  {subj?.name || "AP Mechanics"}
                                </span>
                                <h4 className="font-bold text-slate-850 dark:text-slate-100">{submission.title}</h4>
                              </div>
                              <p className="text-[10px] text-slate-400 mt-1 dark:text-slate-450 truncate max-w-sm italic">
                                Submission text: "{submission.submissionText || "File uploaded via desk"}"
                              </p>
                            </div>
                            <div className="flex items-center gap-3 self-end md:self-auto">
                              {submission.gradeScore ? (
                                <span className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-450 px-2 py-0.5 rounded-sm font-black uppercase text-[10px]">
                                  Graded: {submission.gradeScore}
                                </span>
                              ) : (
                                <span className="bg-amber-500/10 text-amber-600 dark:text-amber-450 px-2' py-0.5 rounded-sm font-bold text-[10px]">
                                  Pending Eval
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 3. ROSTER ATTENDANCE */}
            {activeTab === "attendance" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fadeIn" id="360-attendance-tab">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-indigo-500" /> Attendance Ledger Records
                    </h3>
                    
                    {!readOnly && (
                      <button 
                        onClick={() => setEditAttendance(!editAttendance)}
                        className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-bold"
                      >
                        {editAttendance ? "Cancel" : "🔧 Overrides"}
                      </button>
                    )}
                  </div>

                  {editAttendance ? (
                    <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-850 space-y-3">
                      <label className="text-[11px] font-bold text-slate-400 uppercase">Set Attendance Rate %</label>
                      <div className="flex gap-2">
                        <input 
                          type="range" 
                          min="30" 
                          max="100" 
                          step="0.5"
                          value={attendanceRate}
                          onChange={(e) => setAttendanceRate(parseFloat(e.target.value))}
                          className="w-full"
                        />
                        <span className="font-mono text-xs font-black">{attendanceRate}%</span>
                      </div>
                      <div className="flex justify-end gap-2 pt-2">
                        <button 
                          onClick={() => setEditAttendance(false)}
                          className="px-3 py-1 bg-slate-100 rounded text-xs select-none"
                        >
                          Cancel
                        </button>
                        <button 
                          onClick={handleSaveAttendance}
                          className="px-3 py-1 bg-indigo-600 text-white text-xs font-bold rounded"
                        >
                          Apply Range
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="p-5 bg-radial from-slate-50 to-slate-100/30 dark:from-slate-950 dark:to-slate-900 border border-slate-150 dark:border-slate-850 rounded-2xl text-center space-y-2">
                      <div className="relative inline-flex items-center justify-center">
                        {/* Circle visual */}
                        <svg className="w-24 h-24 transform -rotate-90">
                          <circle 
                            cx="48" 
                            cy="48" 
                            r="42" 
                            className="text-slate-205 dark:text-slate-800" 
                            strokeWidth="6" 
                            fill="transparent" 
                            stroke="currentColor"
                          />
                          <motion.circle 
                            cx="48" 
                            cy="48" 
                            r="42" 
                            className="text-indigo-600 dark:text-indigo-400" 
                            strokeWidth="6" 
                            fill="transparent" 
                            strokeDasharray={264}
                            initial={{ strokeDashoffset: 264 }}
                            animate={{ strokeDashoffset: Math.max(0, 264 - (264 * studentInfo.attendance) / 100) }}
                            transition={{ duration: 1.2, ease: "easeOut" }}
                            stroke="currentColor"
                          />
                        </svg>
                        <div className="absolute text-center">
                          <span className="text-lg font-black font-mono text-slate-900 dark:text-white">
                            {studentInfo.attendance}%
                          </span>
                        </div>
                      </div>
                      <p className="text-xs text-slate-500 font-medium"> Roster attendance standing rate is optimal.</p>
                    </div>
                  )}

                  {studentInfo.attendance < 90 && (
                    <div className="p-3 bg-amber-500/10 border border-amber-500/20 text-amber-800 dark:text-amber-400 rounded-xl text-xs flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <div>
                        <span className="font-bold">Roster Warning:</span> Cumulative attendance dropped below 90%. Academic office notified.
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  <span className="text-[10px] uppercase font-mono font-bold text-slate-450 block">Roster Check-in Logs</span>
                  <div className="space-y-2 text-xs">
                    {[
                      { date: "2026-06-15", duration: "120 mins", class: "AP Physics", status: "Present" },
                      { date: "2026-06-11", duration: "90 mins", class: "Organic Chemistry", status: "Present" },
                      { date: "2026-06-08", duration: "--", class: "Macroeconomics", status: "Late (15m)" },
                      { date: "2026-06-02", duration: "180 mins", class: "Calculus", status: "Present" }
                    ].map((log, i) => (
                      <div key={i} className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl flex items-center justify-between">
                        <div>
                          <p className="font-bold text-slate-800 dark:text-slate-100">{log.class}</p>
                          <span className="text-[10px] text-slate-400 font-mono">{log.date} • Duration {log.duration}</span>
                        </div>
                        <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-sm uppercase ${
                          log.status.includes("Late") ? "bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300" : "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
                        }`}>
                          {log.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 4. DOCUMENTS ARCHIVE */}
            {activeTab === "documents" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fadeIn" id="360-documents-tab">
                <div className="space-y-4">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                    <FileText className="h-4 w-4 text-indigo-500" /> Digital File Locker
                  </h3>

                  {studentInfo.documents && studentInfo.documents.length === 0 ? (
                    <div className="p-8 text-center bg-slate-50 dark:bg-slate-950 rounded-2xl text-slate-400 text-xs text-balance">
                      No documents currently compiled for this student. Upload medical release slips, homework, or official parent transcripts below.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {(studentInfo.documents || []).map((doc) => (
                        <div 
                          key={doc.id}
                          className="bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-855 rounded-xl p-3.5 flex items-center justify-between gap-3 text-xs"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="p-2 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-lg shrink-0">
                              <FileText className="h-5 w-5" />
                            </div>
                            <div className="min-w-0">
                              <h4 className="font-bold text-slate-900 dark:text-white truncate" title={doc.name}>
                                {doc.name}
                              </h4>
                              <p className="text-[10px] text-slate-400 dark:text-slate-450 mt-0.5">
                                {doc.category} • {doc.size} • Shared {doc.uploadedAt}
                              </p>
                            </div>
                          </div>
                          {!readOnly && (
                            <button
                              onClick={() => handleDeleteDocument(doc.id)}
                              className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg cursor-pointer transition-colors"
                              title="Purge Document"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Upload Simulated Panel */}
                <div className="space-y-4 border-t pt-6 md:border-t-0 md:pt-0 md:border-l md:pl-6 border-slate-105 dark:border-slate-800">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider">
                    Simulate Document Deposit
                  </h3>
                  
                  {readOnly ? (
                    <p className="text-xs text-slate-500">Access limited to authorized teachers and administrators.</p>
                  ) : (
                    <form onSubmit={handleAddDocumentSimulated} className="space-y-3 font-sans text-xs">
                      <div>
                        <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Document Attachment Title</label>
                        <input 
                          type="text" 
                          value={newDocName}
                          onChange={(e) => setNewDocName(e.target.value)}
                          placeholder="e.g. Health_Sickness_Note"
                          className="w-full p-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Category Registry</label>
                        <select
                          value={newDocCategory}
                          onChange={(e) => setNewDocCategory(e.target.value)}
                          className="w-full p-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-bold"
                        >
                          <option value="Permission Slip">Permission Consent Slip</option>
                          <option value="Report Card">Term Report Card</option>
                          <option value="Sickness Note">Doctor Sickness Certificate</option>
                          <option value="Worksheet">Core Grading Worksheet</option>
                        </select>
                      </div>

                      {uploadProgress !== null ? (
                        <div className="py-2 space-y-1">
                          <div className="flex justify-between text-[10px] font-bold text-slate-400">
                            <span>Uploading directly to server...</span>
                            <span>{uploadProgress}%</span>
                          </div>
                          <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                            <div className="h-full bg-emerald-500 transition-all font-mono" style={{ width: `${uploadProgress}%` }} />
                          </div>
                        </div>
                      ) : (
                        <button
                          type="submit"
                          className="w-full py-2.5 bg-slate-900 hover:bg-slate-850 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-950 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                        >
                          <Upload className="h-4 w-4" /> Deposit Enclosed File
                        </button>
                      )}
                    </form>
                  )}
                </div>
              </div>
            )}

            {/* 5. PARENTS & GUARDIANS RELATION */}
            {activeTab === "parents" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fadeIn" id="360-parents-tab">
                <div className="space-y-4">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                    <Mail className="h-4 w-4 text-indigo-500" /> Linked Family Guardians
                  </h3>

                  {(!studentInfo.parents || studentInfo.parents.length === 0) ? (
                    <div className="p-8 text-center bg-slate-50 dark:bg-slate-950 rounded-2xl text-slate-400 text-xs">
                      No designated parents linked to child profile yet. Register father/mother contacts below.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {(studentInfo.parents || []).map((parent, index) => (
                        <div 
                          key={index}
                          className="bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 p-4 rounded-xl flex items-start justify-between gap-3 text-xs"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="bg-amber-100 dark:bg-amber-950/40 text-amber-800 dark:text-amber-400 font-extrabold px-2 py-0.5 rounded text-[10px] uppercase">
                                {parent.relation}
                              </span>
                              <h4 className="font-extrabold text-slate-900 dark:text-white">{parent.name}</h4>
                            </div>
                            <p className="text-slate-520 dark:text-slate-350 pr-4 mt-1 font-mono">{parent.email}</p>
                            <span className="text-[11px] text-slate-400 font-mono block">☎ Mobile: {parent.phone}</span>
                          </div>

                          {!readOnly && (
                            <button
                              onClick={() => handleDeleteGuardian(parent.email)}
                              className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg cursor-pointer transition-colors"
                              title="Unlink Guardian"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Add Parent details form */}
                <div className="space-y-4 border-t pt-6 md:border-t-0 md:pt-0 md:border-l md:pl-6 border-slate-105 dark:border-slate-800">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider">
                    Register Guardian Link
                  </h3>

                  {readOnly ? (
                    <p className="text-xs text-slate-500">View-only mode active.</p>
                  ) : (
                    <form onSubmit={handleAddGuardian} className="space-y-3 text-xs font-sans">
                      <div>
                        <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Guardian Full Name</label>
                        <input 
                          type="text" 
                          value={parentName}
                          onChange={(e) => setParentName(e.target.value)}
                          placeholder="e.g. Katherine Johnson"
                          className="w-full p-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Relationship</label>
                          <select
                            value={parentRelation}
                            onChange={(e) => setParentRelation(e.target.value)}
                            className="w-full p-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-bold"
                          >
                            <option value="Mother">Mother</option>
                            <option value="Father">Father</option>
                            <option value="Legal Guardian">Legal Guardian</option>
                            <option value="Sponsor">Sponsor</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Access Email</label>
                          <input 
                            type="email" 
                            value={parentEmail}
                            onChange={(e) => setParentEmail(e.target.value)}
                            placeholder="parent2@eduhub.com"
                            className="w-full p-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-mono"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Secondary Contact Phone</label>
                        <input 
                          type="text" 
                          value={parentPhone}
                          onChange={(e) => setParentPhone(e.target.value)}
                          placeholder="+1 (555) 438-1122"
                          className="w-full p-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-mono"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full py-2.5 bg-slate-900 hover:bg-slate-850 dark:bg-indigo-600 dark:hover:bg-indigo-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1 transition-all cursor-pointer"
                      >
                        <PlusCircle className="h-4 w-4" /> Link Family Account
                      </button>
                    </form>
                  )}
                </div>
              </div>
            )}

            {/* 6. ASSIGNED TEACHERS (Derived automatically!) */}
            {activeTab === "teachers" && (
              <div className="space-y-4 animate-fadeIn" id="360-teachers-tab">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                    <GraduationCap className="h-4 w-4 text-indigo-500" /> Automatically Linked Faculty Instructors
                  </h3>
                  <span className="text-[10px] bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-bold px-2 py-0.5 rounded">
                    Derived from classes
                  </span>
                </div>

                <p className="text-xs text-slate-450 leading-relaxed max-w-2xl">
                  Faculties listed below instruct mapped AP mechanical curricula, Calculus BC tracks, and organic labs matching this student's core enrollment schedule. 
                </p>

                {derivedTeachers.length === 0 ? (
                  <div className="p-8 text-center bg-slate-50 dark:bg-slate-950 rounded-2xl text-slate-400 text-xs">
                    No active teachers registered for subjects belonging to {studentInfo.grade}.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {derivedTeachers.map((teacher) => (
                      <div 
                        key={teacher.id}
                        className="bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 p-4 rounded-xl flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="flex items-center gap-3">
                          <img 
                            src={teacher.avatar} 
                            alt={teacher.name}
                            className="h-10 w-10 rounded-full border border-slate-150 shrink-0" 
                          />
                          <div>
                            <h4 className="font-extrabold text-slate-900 dark:text-white">{teacher.name}</h4>
                            <p className="text-[11px] text-indigo-600 dark:text-indigo-400 font-medium">
                              Department: {teacher.teacherInfo?.department || "Instructor"}
                            </p>
                            <span className="text-[10px] text-slate-400 font-mono">{teacher.email}</span>
                          </div>
                        </div>

                        {/* Interactive Message link with immediate redirect */}
                        <button
                          onClick={() => {
                            triggerMessengerRedirect(
                              teacher.id, 
                              `Hello ${teacher.name}, I am following up on Alex Johnson's academic record...`
                            );
                          }}
                          className="p-2.5 bg-white dark:bg-slate-800 hover:bg-slate-100 text-slate-700 dark:text-slate-350 rounded-xl cursor-pointer transition-all border border-slate-150 dark:border-slate-700"
                          title="Message teacher"
                        >
                          <MessageCircle className="h-4 w-4 text-indigo-500" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 7. COMMUNICATION JOURNAL LOGS */}
            {activeTab === "communication" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fadeIn" id="360-communication-tab">
                <div className="space-y-4">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                    <Clock className="h-4 w-4 text-indigo-500" /> Teacher-Parent Dialog Logs
                  </h3>

                  {(!studentInfo.communications || studentInfo.communications.length === 0) ? (
                    <div className="p-8 text-center bg-slate-50 dark:bg-slate-950 rounded-2xl text-slate-400 text-xs">
                      No inbound communication entries yet recorded. Use the register ledger opposite to record one.
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                      {(studentInfo.communications || []).map((comm) => (
                        <div 
                          key={comm.id}
                          className="bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 p-3.5 rounded-xl text-xs space-y-1.5"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                              <span className="bg-slate-205 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-extrabold px-1.5 py-0.5 rounded text-[9px]">
                                {comm.channel}
                              </span>
                              <span className="font-extrabold text-slate-900 dark:text-white">{comm.teacherName}</span>
                            </div>
                            <span className="text-[10px] text-slate-400 font-mono">{comm.date}</span>
                          </div>
                          <p className="text-slate-530 dark:text-slate-400 leading-relaxed italic">
                            "{comm.summary}"
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Add new Comm report */}
                <div className="space-y-4 border-t pt-6 md:border-t-0 md:pt-0 md:border-l md:pl-6 border-slate-105 dark:border-slate-800">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider">
                    Log Roster Conversation
                  </h3>
                  {readOnly ? (
                    <p className="text-xs text-slate-500">Logs committed solely by faculties.</p>
                  ) : (
                    <form onSubmit={handleAddNewCommLog} className="space-y-3 text-xs font-sans">
                      <div>
                        <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Teacher Representative</label>
                        <select
                          value={commTeacher}
                          onChange={(e) => setCommTeacher(e.target.value)}
                          className="w-full p-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-bold"
                        >
                          <option value="Dr. Sarah Marcus">Dr. Sarah Marcus</option>
                          <option value="Counselor James Lee">Counselor James Lee</option>
                          <option value="Principal Arthur Pendelton">Principal Arthur Pendelton</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Interaction Channel</label>
                        <select
                          value={commChannel}
                          onChange={(e) => setCommChannel(e.target.value as any)}
                          className="w-full p-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-bold"
                        >
                          <option value="Portal Message">EduHub Portal Message</option>
                          <option value="Email">Secure Faculty Email</option>
                          <option value="Call">Direct Telephone Outreach</option>
                          <option value="In-Person">In-Office Parent Consultation</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Conversation Highlight Summary</label>
                        <textarea 
                          value={commSummary}
                          onChange={(e) => setCommSummary(e.target.value)}
                          className="w-full p-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl"
                          placeholder="What did you discuss with parents/guardian?"
                          rows={3}
                        />
                      </div>
                      <button
                        type="submit"
                        className="w-full py-2 bg-slate-900 hover:bg-slate-850 dark:bg-indigo-600 dark:hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
                      >
                        Commit Log Entry
                      </button>
                    </form>
                  )}
                </div>
              </div>
            )}

            {/* 8. LIFE TIMELINE */}
            {activeTab === "timeline" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fadeIn" id="360-timeline-tab">
                <div className="space-y-4">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-indigo-500" /> Historic student Timeline
                  </h3>

                  {(!studentInfo.timeline || studentInfo.timeline.length === 0) ? (
                    <div className="p-8 text-center bg-slate-50 dark:bg-slate-950 rounded-2xl text-slate-400 text-xs text-balance">
                      No historical timeline checkpoints logged. Use the setup form to enter checkpoints.
                    </div>
                  ) : (
                    <div className="relative border-l-2 border-indigo-100 dark:border-slate-800 ml-2 pl-4 space-y-4 max-h-[300px] overflow-y-auto pr-1">
                      {(studentInfo.timeline || []).map((ev) => {
                        // Classify color based on type
                        let badgeColor = "bg-slate-100 text-slate-700";
                        if (ev.type === "academic") badgeColor = "bg-blue-105 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300";
                        if (ev.type === "achievement") badgeColor = "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300";
                        if (ev.type === "attendance") badgeColor = "bg-indigo-100 text-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-300";
                        if (ev.type === "discipline") badgeColor = "bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300";

                        return (
                          <div key={ev.id} className="relative text-xs space-y-1">
                            {/* Dot */}
                            <div className="absolute -left-[23px] top-1 px-1 bg-white dark:bg-slate-900">
                              <span className="w-2.5 h-2.5 bg-indigo-500 rounded-full block border-2 border-white dark:border-slate-900" />
                            </div>

                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-[9px] font-mono font-bold text-slate-400">{ev.date}</span>
                              <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded ${badgeColor}`}>
                                {ev.type}
                              </span>
                            </div>
                            <h4 className="font-extrabold text-slate-900 dark:text-white leading-tight">{ev.title}</h4>
                            <p className="text-slate-500 dark:text-slate-400 text-[11px] leading-relaxed block">
                              {ev.description}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Create Timeline Checkpoint */}
                <div className="space-y-4 border-t pt-6 md:border-t-0 md:pt-0 md:border-l md:pl-6 border-slate-105 dark:border-slate-800">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider">
                    Log Chronological Checkpoint
                  </h3>
                  {readOnly ? (
                    <p className="text-xs text-slate-500">Roster timeline managed by faculty representatives.</p>
                  ) : (
                    <form onSubmit={handleAddTimeline} className="space-y-3 text-xs font-sans">
                      <div>
                        <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Checkpoint Title</label>
                        <input 
                          type="text" 
                          value={tlTitle}
                          onChange={(e) => setTlTitle(e.target.value)}
                          placeholder="e.g. Conducted Robotics Seminar"
                          className="w-full p-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Brief Description</label>
                        <textarea 
                          value={tlDesc}
                          onChange={(e) => setTlDesc(e.target.value)}
                          className="w-full p-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl"
                          placeholder="Provide deep background surrounding this event..."
                          rows={2}
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Checkpoint Category</label>
                        <select
                          value={tlType}
                          onChange={(e) => setTlType(e.target.value as any)}
                          className="w-full p-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-bold"
                        >
                          <option value="milestone">Generic Milestone</option>
                          <option value="academic">Academic Achievement/Exam</option>
                          <option value="achievement">Special Recognition Award</option>
                          <option value="attendance">Attendance Status Alert</option>
                          <option value="discipline">Discipline report</option>
                          <option value="enrollment">Enrollment / Year Group Setup</option>
                        </select>
                      </div>
                      <button
                        type="submit"
                        className="w-full py-2 bg-slate-900 hover:bg-slate-850 dark:bg-indigo-650 dark:hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
                      >
                        Publish to Timeline
                      </button>
                    </form>
                  )}
                </div>
              </div>
            )}

          </motion.div>
        </AnimatePresence>
      </div>

    </div>
  );
};
