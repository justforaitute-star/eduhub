import React, { useState } from "react";
import { useApp } from "../AppContext";
import { Award, Plus, Trash2, Printer, Eye, X, BookOpen, FileText, CheckCircle } from "lucide-react";
import { ERPReportCard, Subject } from "../types";

export const ERPReportCardDesk: React.FC = () => {
  const {
    users,
    subjects,
    erpReportCards,
    addERPReportCard,
    deleteERPReportCard,
    triggerPushSimulation
  } = useApp();

  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [selectedTerm, setSelectedTerm] = useState<"Term 1" | "Term 2" | "Final Term">("Term 1");
  const [principalRemarks, setPrincipalRemarks] = useState("Demonstrates exemplary intellectual curiosity and academic performance. Keep up the brilliant work!");
  
  // Grade entries for each subject
  // Maps subjectId -> { classTests, midterm, finalExam }
  const [subjectGrades, setSubjectGrades] = useState<Record<string, { tests: number; midterm: number; final: number }>>({});
  
  // Interactive Printable Report Card modal
  const [activeTranscript, setActiveTranscript] = useState<ERPReportCard | null>(null);

  const students = users.filter((u) => u.role === "student");

  React.useEffect(() => {
    if (students.length > 0 && !selectedStudentId) {
      setSelectedStudentId(students[0].id);
    }
  }, [students, selectedStudentId]);

  // Pre-populate grading records whenever subjects or form opens
  React.useEffect(() => {
    const defaultGrades: Record<string, { tests: number; midterm: number; final: number }> = {};
    subjects.forEach((sub) => {
      defaultGrades[sub.id] = {
        tests: 85,
        midterm: 80,
        final: 90
      };
    });
    setSubjectGrades(defaultGrades);
  }, [subjects, showAddForm]);

  const handleGradeChange = (subId: string, type: "tests" | "midterm" | "final", val: number) => {
    const clamped = Math.max(0, Math.min(100, val));
    setSubjectGrades((prev) => ({
      ...prev,
      [subId]: {
        ...prev[subId],
        [type]: clamped
      }
    }));
  };

  const getLetterGradeAndGPA = (score: number): { letter: string; gpa: number } => {
    if (score >= 90) return { letter: "A+", gpa: 4.0 };
    if (score >= 80) return { letter: "A", gpa: 3.7 };
    if (score >= 70) return { letter: "B+", gpa: 3.3 };
    if (score >= 60) return { letter: "B", gpa: 3.0 };
    if (score >= 50) return { letter: "C", gpa: 2.0 };
    return { letter: "F", gpa: 0.0 };
  };

  const handleCompileReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId) return;

    const studentUser = users.find(u => u.id === selectedStudentId);
    if (!studentUser) return;

    // Build the scholastic course transcripts list
    const compiledCourses = subjects.map((sub) => {
      const entry = subjectGrades[sub.id] || { tests: 80, midterm: 80, final: 80 };
      // Weighted Score: 20% Tests + 30% Midterm + 50% Finals
      const weightedScore = Math.round(
        entry.tests * 0.2 + entry.midterm * 0.3 + entry.final * 0.5
      );
      const { letter, gpa } = getLetterGradeAndGPA(weightedScore);

      return {
        subjectId: sub.id,
        subjectName: sub.name,
        subjectCode: sub.code,
        classTestsScore: entry.tests,
        midtermScore: entry.midterm,
        finalExamScore: entry.final,
        weightedOverall: weightedScore,
        letterGrade: letter,
        gpaPoints: gpa
      };
    });

    // Calculate composite GPA
    const totalGpaPoints = compiledCourses.reduce((sum, c) => sum + c.gpaPoints, 0);
    const cumulativeGPA = compiledCourses.length > 0 ? Number((totalGpaPoints / compiledCourses.length).toFixed(2)) : 4.0;

    addERPReportCard({
      studentId: selectedStudentId,
      studentName: studentUser.name,
      rollNumber: studentUser.studentInfo?.rollNumber || "EH-2026-X",
      grade: studentUser.studentInfo?.grade || "Grade 11",
      division: studentUser.studentInfo?.division || "A",
      term: selectedTerm,
      courses: compiledCourses,
      cumulativeGPA,
      remarks: principalRemarks,
      status: "Published",
      publishedAt: new Date().toISOString().split("T")[0]
    });

    setShowAddForm(false);
    triggerPushSimulation(
      "🏆 Transcript Compiled",
      `Published official transcript report card with GPA ${cumulativeGPA} for ${studentUser.name}`
    );
  };

  return (
    <div className="space-y-6" id="erp-report-card-desk">
      
      {/* MODULE MAIN HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Award className="h-5 w-5 text-amber-500" /> Registrar & Transcripts Compiler
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Compile mid-term or end-of-year grades. Compute weighted subject margins, track cumulative letter GPAs, and output print-friendly transcripts.
          </p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2"
        >
          <Plus className="h-4 w-4" /> {showAddForm ? "Close Registrar" : "Compile New Transcript"}
        </button>
      </div>

      {/* RENDER COMPILER FORM */}
      {showAddForm && (
        <form onSubmit={handleCompileReport} className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl space-y-4 animate-fade-in" id="report-card-compiler-form">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-2">
            <span className="text-xs font-black text-slate-700 dark:text-slate-350 uppercase tracking-widest">Compile New Term Grades</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] text-slate-400 font-bold block mb-1">Student Account</label>
              <select
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold"
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>{s.name} ({s.studentInfo?.grade}-{s.studentInfo?.division || "A"} • Roll {s.studentInfo?.rollNumber})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] text-slate-400 font-bold block mb-1">Select Academic Term</label>
              <select
                value={selectedTerm}
                onChange={(e) => setSelectedTerm(e.target.value as any)}
                className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold"
              >
                <option value="Term 1">Term 1 (Autumn Semester)</option>
                <option value="Term 2">Term 2 (Spring Semester)</option>
                <option value="Final Term">Final Term (Academic Roster Cumulative)</option>
              </select>
            </div>
          </div>

          {/* DYNAMIC GRADES SCORER */}
          <div className="space-y-2">
            <label className="text-[10px] text-slate-400 font-bold block">Assigned Core Coursework Grades (0 - 100)</label>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950 text-slate-400 uppercase text-[9px] font-black tracking-wider border-b border-slate-150 dark:border-slate-800">
                    <th className="py-2 px-3">Subject Module</th>
                    <th className="py-2 px-3 text-center">Class Tests (20%)</th>
                    <th className="py-2 px-3 text-center">Midterm Exam (30%)</th>
                    <th className="py-2 px-3 text-center">Final Exam (50%)</th>
                    <th className="py-2 px-3 text-right">Preview Mark</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150 dark:divide-slate-850">
                  {subjects.map((sub) => {
                    const entry = subjectGrades[sub.id] || { tests: 85, midterm: 80, final: 90 };
                    const weighted = Math.round(entry.tests * 0.2 + entry.midterm * 0.3 + entry.final * 0.5);
                    return (
                      <tr key={sub.id}>
                        <td className="py-2.5 px-3 font-bold text-slate-700 dark:text-slate-300">
                          {sub.name} <span className="text-[9px] font-mono text-slate-400">({sub.code})</span>
                        </td>
                        <td className="py-2.5 px-3">
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={entry.tests}
                            onChange={(e) => handleGradeChange(sub.id, "tests", Number(e.target.value))}
                            className="w-16 mx-auto p-1 text-center bg-slate-50 border border-slate-200 dark:bg-slate-950 dark:border-slate-850 rounded font-mono font-bold"
                          />
                        </td>
                        <td className="py-2.5 px-3">
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={entry.midterm}
                            onChange={(e) => handleGradeChange(sub.id, "midterm", Number(e.target.value))}
                            className="w-16 mx-auto p-1 text-center bg-slate-50 border border-slate-200 dark:bg-slate-950 dark:border-slate-850 rounded font-mono font-bold"
                          />
                        </td>
                        <td className="py-2.5 px-3">
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={entry.final}
                            onChange={(e) => handleGradeChange(sub.id, "final", Number(e.target.value))}
                            className="w-16 mx-auto p-1 text-center bg-slate-50 border border-slate-200 dark:bg-slate-950 dark:border-slate-850 rounded font-mono font-bold"
                          />
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-black text-indigo-600 dark:text-indigo-400">
                          {weighted}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* PRINCIPAL REMARKS */}
          <div>
            <label className="text-[10px] text-slate-400 font-bold block mb-1">Principal / Registrar Advisory Remarks</label>
            <textarea
              rows={2}
              required
              value={principalRemarks}
              onChange={(e) => setPrincipalRemarks(e.target.value)}
              className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold"
              placeholder="e.g. Exhibited superb leadership and technical proficiency..."
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-200 dark:border-slate-800 pt-3">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-250 dark:bg-slate-850 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-bold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold cursor-pointer transition-all uppercase shadow"
            >
              Issue & Publish Transcript
            </button>
          </div>
        </form>
      )}

      {/* REPORT CARDS LEDGER */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-950 text-slate-400 text-[10px] uppercase font-bold tracking-widest border-b border-slate-150 dark:border-slate-800">
              <th className="py-2.5 px-4">Student Account</th>
              <th className="py-2.5 px-4">Scholastic Term</th>
              <th className="py-2.5 px-4 text-center">Course Count</th>
              <th className="py-2.5 px-4 text-center">Composite GPA</th>
              <th className="py-2.5 px-4">Published Date</th>
              <th className="py-2.5 px-4 text-right">View / Print</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-150 dark:divide-slate-850">
            {erpReportCards.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-400 text-xs">
                  No transcripts compiled in the registrar database yet.
                </td>
              </tr>
            ) : (
              erpReportCards.map((rc) => (
                <tr key={rc.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/20">
                  <td className="py-3 px-4">
                    <span className="font-bold text-slate-900 dark:text-white block">{rc.studentName}</span>
                    <span className="text-[10px] text-slate-400 font-mono">{rc.grade}-{rc.division} • Roll {rc.rollNumber}</span>
                  </td>
                  <td className="py-3 px-4 font-bold text-indigo-650 dark:text-indigo-400">
                    {rc.term}
                  </td>
                  <td className="py-3 px-4 text-center font-semibold text-slate-500">
                    {(rc.courses || []).length} subjects
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="bg-amber-550 text-white font-mono font-black text-xs px-2.5 py-0.5 rounded-full">
                      {(rc.cumulativeGPA ?? rc.gpa ?? 0).toFixed(2)} GPA
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-400 font-mono">
                    {rc.publishedAt || "Released"}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => setActiveTranscript(rc)}
                        className="bg-slate-50 hover:bg-slate-100 dark:bg-slate-850 dark:hover:bg-slate-800 p-2 rounded-lg cursor-pointer text-slate-600 dark:text-slate-350 flex items-center gap-1 font-bold text-[10px] uppercase"
                      >
                        <Eye className="h-3.5 w-3.5" /> Transcripts
                      </button>
                      <button
                        onClick={() => {
                          deleteERPReportCard(rc.id);
                          triggerPushSimulation("🗑️ Transcript Erased", `Removed compiled report card for ${rc.studentName}`);
                        }}
                        className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* COMPREHENSIVE OFFICIAL PRINT TRANSCRIPT MODAL */}
      {activeTranscript && (
        <div className="fixed inset-0 bg-slate-900/70 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in" id="transcript-modal-overlay">
          <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-3xl p-6 w-full max-w-3xl shadow-2xl relative max-h-[90vh] overflow-y-auto" id="transcript-printable-document">
            
            {/* CLOSE ACTION BUTTONS */}
            <div className="absolute top-4 right-4 flex items-center gap-2 no-print">
              <button
                onClick={() => {
                  window.print();
                  triggerPushSimulation("🖨️ Document Sent", "Transcripts buffer queued for offline print successfully.");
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
              
              {/* brAND EMBLEM & REGISTRATION ROW */}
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
                    <tr className="bg-slate-50 dark:bg-slate-900 text-slate-500 font-black text-[9px] uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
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

    </div>
  );
};
