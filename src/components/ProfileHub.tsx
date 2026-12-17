import React from "react";
import { useApp } from "../AppContext";
import { 
  GraduationCap, 
  Award, 
  Mail, 
  CheckCircle, 
  BookOpen, 
  Shield, 
  Layers, 
  MapPin, 
  Smartphone,
  Check,
  Briefcase,
  Users,
  Bus
} from "lucide-react";

export const ProfileHub: React.FC = () => {
  const { currentUser, subjects, users } = useApp();

  if (!currentUser) return null;

  return (
    <div className="space-y-6" id="profiles-workspace">
      
      {/* Brand Header */}
      <div>
        <h1 className="text-2xl font-black text-slate-955 dark:text-white tracking-tight">
          My Academic Hub Profile
        </h1>
        <p className="text-xs text-slate-450 mt-1">
          Review credentials, functional group structures, active grades, and registered contact information.
        </p>
      </div>

      {/* CORE PROFILE CARD (Digital School ID Badge styling Layout) */}
      <div className="max-w-3xl bg-white dark:bg-slate-905 border border-slate-205 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xs" id="official-student-badge">
        
        {/* Banner with organic abstract design */}
        <div className="h-32 bg-linear-to-r from-indigo-600 via-indigo-700 to-indigo-900 relative">
          <div className="absolute top-4 right-4 text-xs font-mono font-bold text-white/40 uppercase tracking-widest bg-white/10 px-3 py-1 rounded-full backdrop-blur-md">
            EduHub Official ID Card
          </div>
        </div>

        {/* Profile Details Container */}
        <div className="p-6 md:p-8 -mt-12 space-y-6 relative text-left">
          
          {/* Avatar and name block */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex items-end gap-4">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="h-24 w-24 rounded-3xl border-4 border-white dark:border-slate-900 bg-slate-50 shadow-md shrink-0 object-cover"
              />
              <div className="pb-1 min-w-0">
                <span className="text-[10px] font-mono font-bold tracking-widest text-indigo-600 dark:text-indigo-400 uppercase">
                  {currentUser.role} Account Status
                </span>
                <h2 className="text-2xl font-extrabold text-slate-950 dark:text-white tracking-tight truncate leading-none mt-1">
                  {currentUser.name}
                </h2>
                <p className="text-xs text-slate-400 mt-1 font-mono">{currentUser.email}</p>
              </div>
            </div>

            {/* School stamp logo */}
            <div className="hidden sm:flex h-16 w-16 items-center justify-center border-2 border-dashed border-indigo-200 dark:border-slate-800 rounded-full text-slate-300 font-extrabold rotate-12 select-none pointer-events-none text-[9px] uppercase tracking-wider text-center p-2 leading-none">
              EduHub Seal Verified
            </div>
          </div>

          <hr className="border-slate-100 dark:border-slate-850" />

          {/* ROLE-SPECIFIC INFO LAYOUTS */}
          
          {/* STUDENT DETAILED PROFILE */}
          {currentUser.role === "student" && currentUser.studentInfo && (
            <div className="space-y-6" id="student-credentials-subpanel">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-150/40 text-xs">
                  <span className="text-slate-400 font-semibold block uppercase">Academic Grade</span>
                  <p className="text-base font-black text-slate-900 dark:text-white mt-1.5">{currentUser.studentInfo.grade}</p>
                </div>

                <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-150/40 text-xs">
                  <span className="text-slate-400 font-semibold block uppercase">Roll ID Reference</span>
                  <p className="text-base font-black font-mono text-slate-900 dark:text-white mt-1.5">{currentUser.studentInfo.rollNumber}</p>
                </div>

                <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-150/40 text-xs">
                  <span className="text-slate-400 font-semibold block uppercase">Running GPA</span>
                  <p className="text-base font-black font-mono text-emerald-600 dark:text-emerald-450 mt-1.5">{currentUser.studentInfo.gpa.toFixed(2)}</p>
                </div>

                <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-150/40 text-xs">
                  <span className="text-slate-400 font-semibold block uppercase">Lecture Attendance</span>
                  <p className="text-base font-black font-mono text-indigo-600 dark:text-indigo-400 mt-1.5">{currentUser.studentInfo.attendance}%</p>
                </div>
              </div>

              {/* Course schedule lists */}
              <div className="space-y-3">
                <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                  <BookOpen className="h-4.5 w-4.5 text-indigo-500" /> Active Course Curriculums
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {subjects.map(sub => (
                    <div 
                      key={sub.id}
                      className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200/50 rounded-xl text-xs flex items-center gap-3"
                    >
                      <div className="h-8 w-8 rounded-lg bg-indigo-55/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                        <Award className="h-4.5 w-4.5" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-slate-805 dark:text-white truncate">{sub.name}</p>
                        <p className="text-[10px] text-slate-450 font-mono mt-0.5">{sub.code}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TEACHER DETAILED PROFILE */}
          {currentUser.role === "teacher" && currentUser.teacherInfo && (
            <div className="space-y-6" id="teacher-credentials-subpanel">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-150/40 text-xs flex items-start gap-3">
                  <Briefcase className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-slate-400 font-semibold uppercase block">Staff Department</span>
                    <p className="text-sm font-extrabold text-slate-900 dark:text-white mt-1">{currentUser.teacherInfo.department}</p>
                  </div>
                </div>

                <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-150/40 text-xs flex items-start gap-3">
                  <Mail className="h-5 w-5 text-indigo-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-slate-400 font-semibold uppercase block">Official Contact</span>
                    <p className="text-sm font-extrabold text-slate-900 dark:text-white mt-1 font-mono">{currentUser.teacherInfo.contactInfo}</p>
                  </div>
                </div>
              </div>

              {/* Subjects taught list */}
              <div className="space-y-3">
                <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                  <BookOpen className="h-4.5 w-4.5 text-emerald-500" /> Taught Advanced Subjects
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {subjects.slice(0, 2).map(sub => (
                    <div 
                      key={sub.id}
                      className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-205/50 rounded-xl text-xs flex items-center gap-2.5"
                    >
                      <div className="h-7 w-7 bg-emerald-50 text-emerald-600 rounded-lg flex items-center justify-center shrink-0">
                        <Check className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">{sub.name}</p>
                        <p className="text-[10px] text-slate-450 font-mono mt-0.5">{sub.code} ({sub.grade})</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* PARENT DETAILED PROFILE */}
          {currentUser.role === "parent" && currentUser.parentInfo && (
            <div className="space-y-6" id="parent-credentials-subpanel">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans">
                <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-150/40 flex items-start gap-3">
                  <Users className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-slate-400 font-bold uppercase block">Guardian Relation</span>
                    <p className="text-sm font-black text-slate-900 dark:text-white mt-1">{currentUser.parentInfo.relation}</p>
                  </div>
                </div>

                <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-150/40 flex items-start gap-3">
                  <GraduationCap className="h-5 w-5 text-indigo-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-slate-400 font-bold uppercase block">Child Track Name</span>
                    <p className="text-sm font-black text-slate-900 dark:text-white mt-1">{currentUser.parentInfo.childName}</p>
                  </div>
                </div>
              </div>

              {/* Sibling status tracking */}
              <div className="p-4 bg-amber-50/50 dark:bg-amber-950/25 border border-amber-200/50 rounded-2xl flex items-start gap-3 text-xs">
                <Shield className="h-5 w-5 text-amber-650 mt-0.5 shrink-0" />
                <div>
                  <h4 className="font-extrabold text-amber-850 dark:text-amber-300">Guarantor Liability Verified</h4>
                  <p className="text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    You have complete read and oversight clearance on {currentUser.parentInfo.childName}'s assignment sheets. To link second children, file form CR-210 with the administrative office.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ADMIN DETAILED PROFILE */}
          {currentUser.role === "admin" && currentUser.adminInfo && (
            <div className="space-y-4 text-xs text-left" id="admin-credentials-subpanel">
              <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-150/40 flex items-start gap-3">
                <Shield className="h-5 w-5 text-purple-600 shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-400 font-semibold block uppercase">Administration Office</span>
                  <p className="text-sm font-black text-slate-900 dark:text-white mt-1">{currentUser.adminInfo.department}</p>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <h4 className="font-extrabold uppercase text-slate-400 tracking-wider">Superuser System Clearances</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {currentUser.adminInfo.permissions.map((perm) => (
                    <div key={perm} className="p-2.5 bg-slate-50 dark:bg-slate-950 border rounded-xl flex items-center gap-2 font-mono text-[10px]">
                      <span className="h-2 w-2 rounded-full bg-purple-600shrink-0"></span>
                      <span className="font-extrabold text-slate-700 dark:text-slate-305">{perm}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* DRIVER DETAILED PROFILE */}
          {currentUser.role === "driver" && currentUser.driverInfo && (
            <div className="space-y-4 text-xs text-left" id="driver-credentials-subpanel">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-150/40 flex items-start gap-3">
                  <Bus className="h-5 w-5 text-sky-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-slate-400 font-semibold block uppercase">Assigned Fleet Unit</span>
                    <p className="text-sm font-black text-slate-900 dark:text-white mt-1">
                      {currentUser.driverInfo.busNumber} ({currentUser.driverInfo.routeId})
                    </p>
                  </div>
                </div>
                <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-150/40 flex items-start gap-3">
                  <Shield className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-slate-400 font-semibold block uppercase">Commercial License</span>
                    <p className="text-sm font-black font-mono text-slate-900 dark:text-white mt-1">
                      {currentUser.driverInfo.licenseNumber}
                    </p>
                  </div>
                </div>
              </div>
              <div className="p-4 bg-sky-50/60 dark:bg-sky-950/30 border border-sky-200/60 dark:border-sky-800/60 rounded-2xl flex items-center gap-3">
                <Smartphone className="h-5 w-5 text-sky-600 shrink-0" />
                <div>
                  <span className="text-slate-500 font-bold uppercase block">Direct Dispatch Line</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">{currentUser.driverInfo.phone}</span>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>

    </div>
  );
};
