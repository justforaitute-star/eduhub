import React, { useState } from "react";
import { useApp } from "../AppContext";
import { Calendar, Plus, Trash2, Clock, MapPin, AlertCircle, CheckCircle, Search, Filter } from "lucide-react";
import { ERPTimetableSlot } from "../types";

export const ERPTimetableScheduler: React.FC = () => {
  const { 
    subjects, 
    users, 
    erpTimetableSlots, 
    addERPTimetableSlot, 
    deleteERPTimetableSlot, 
    triggerPushSimulation 
  } = useApp();

  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedSubjectId, setSelectedSubjectId] = useState(subjects[0]?.id || "");
  const [selectedTeacherId, setSelectedTeacherId] = useState("");
  const [selectedDay, setSelectedDay] = useState<"Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday">("Monday");
  const [selectedTimeSlot, setSelectedTimeSlot] = useState("08:30 AM - 09:50 AM");
  const [roomNumber, setRoomNumber] = useState("");
  const [targetGrade, setTargetGrade] = useState("Grade 11");
  const [targetDivision, setTargetDivision] = useState("A");

  const [conflictError, setConflictError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  
  // Search / Filters
  const [filterDay, setFilterDay] = useState<string>("all");
  const [filterDivision, setFilterDivision] = useState<string>("all");

  const teachers = users.filter((u) => u.role === "teacher");

  // Automatically set first teacher as default
  React.useEffect(() => {
    if (teachers.length > 0 && !selectedTeacherId) {
      setSelectedTeacherId(teachers[0].id);
    }
  }, [teachers, selectedTeacherId]);

  const handleCreateSlot = (e: React.FormEvent) => {
    e.preventDefault();
    setConflictError("");
    setSuccessMsg("");

    if (!selectedSubjectId || !selectedTeacherId || !roomNumber.trim()) {
      setConflictError("All form fields are required.");
      return;
    }

    const sub = subjects.find((s) => s.id === selectedSubjectId);
    const tch = users.find((u) => u.id === selectedTeacherId);

    if (!sub || !tch) return;

    const slotPayload = {
      subjectId: selectedSubjectId,
      subjectName: sub.name,
      teacherId: selectedTeacherId,
      teacherName: tch.name,
      dayOfWeek: selectedDay,
      timeSlot: selectedTimeSlot,
      room: roomNumber.trim(),
      grade: targetGrade,
      division: targetDivision,
    };

    const res = addERPTimetableSlot(slotPayload);
    if (res.success) {
      setSuccessMsg("Timetable slot successfully scheduled!");
      setRoomNumber("");
      triggerPushSimulation("📅 Class Scheduled", `Scheduled ${sub.name} on ${selectedDay} (${selectedTimeSlot}) in ${roomNumber}`);
      
      // Auto dismiss
      setTimeout(() => {
        setShowAddForm(false);
        setSuccessMsg("");
      }, 1500);
    } else {
      setConflictError(res.error || "Conflict detected.");
    }
  };

  const filteredSlots = erpTimetableSlots.filter((slot) => {
    if (filterDay !== "all" && slot.dayOfWeek !== filterDay) return false;
    if (filterDivision !== "all" && slot.division !== filterDivision) return false;
    return true;
  });

  const timeOptions = [
    "08:30 AM - 09:50 AM",
    "10:10 AM - 11:30 AM",
    "11:40 AM - 01:00 PM",
    "01:30 PM - 02:50 PM",
    "03:00 PM - 04:20 PM"
  ];

  return (
    <div className="space-y-6" id="erp-timetable-scheduler">
      
      {/* MODULE HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Calendar className="h-5 w-5 text-violet-500" /> Weekly Academic Scheduler
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Organize core subjects, room coordinates, and physical course timetables. Detect classroom or teaching faculty conflicts.
          </p>
        </div>
        <button
          onClick={() => {
            setConflictError("");
            setSuccessMsg("");
            setShowAddForm(!showAddForm);
          }}
          className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2"
        >
          <Plus className="h-4 w-4" /> {showAddForm ? "Close Planner" : "Add Course Slot"}
        </button>
      </div>

      {/* PLANNERS DRAWER */}
      {showAddForm && (
        <form onSubmit={handleCreateSlot} className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl grid grid-cols-1 md:grid-cols-4 gap-4 animate-fade-in" id="add-slot-form">
          <div className="md:col-span-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
            <span className="text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-widest">Schedule New Class Period</span>
          </div>

          <div>
            <label className="text-[10px] text-slate-400 font-bold block mb-1">Subject</label>
            <select
              value={selectedSubjectId}
              onChange={(e) => setSelectedSubjectId(e.target.value)}
              className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[10px] text-slate-400 font-bold block mb-1">Lecturer</label>
            <select
              value={selectedTeacherId}
              onChange={(e) => setSelectedTeacherId(e.target.value)}
              className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold"
            >
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>{t.name} ({t.email})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[10px] text-slate-400 font-bold block mb-1">Day of Week</label>
            <select
              value={selectedDay}
              onChange={(e) => setSelectedDay(e.target.value as any)}
              className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold"
            >
              <option value="Monday">Monday</option>
              <option value="Tuesday">Tuesday</option>
              <option value="Wednesday">Wednesday</option>
              <option value="Thursday">Thursday</option>
              <option value="Friday">Friday</option>
            </select>
          </div>

          <div>
            <label className="text-[10px] text-slate-400 font-bold block mb-1">Time Slot</label>
            <select
              value={selectedTimeSlot}
              onChange={(e) => setSelectedTimeSlot(e.target.value)}
              className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold"
            >
              {timeOptions.map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[10px] text-slate-400 font-bold block mb-1">Room Coordinate</label>
            <input
              type="text"
              placeholder="e.g. Science Lab 304, Room 109"
              required
              value={roomNumber}
              onChange={(e) => setRoomNumber(e.target.value)}
              className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold placeholder:text-slate-400"
            />
          </div>

          <div>
            <label className="text-[10px] text-slate-400 font-bold block mb-1">Target Grade</label>
            <select
              value={targetGrade}
              onChange={(e) => setTargetGrade(e.target.value)}
              className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold"
            >
              <option value="Grade 10">Grade 10</option>
              <option value="Grade 11">Grade 11</option>
              <option value="Grade 12">Grade 12</option>
            </select>
          </div>

          <div>
            <label className="text-[10px] text-slate-400 font-bold block mb-1">Target Division</label>
            <select
              value={targetDivision}
              onChange={(e) => setTargetDivision(e.target.value)}
              className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-semibold"
            >
              <option value="A">Division A</option>
              <option value="B">Division B</option>
              <option value="C">Division C</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              className="w-full p-2 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-xs font-bold cursor-pointer transition-all uppercase"
            >
              Confirm Schedule
            </button>
          </div>

          {conflictError && (
            <div className="md:col-span-4 p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900 rounded-xl flex items-center gap-2 text-xs font-bold text-rose-600 dark:text-rose-400">
              <AlertCircle className="h-4 w-4 shrink-0" /> {conflictError}
            </div>
          )}

          {successMsg && (
            <div className="md:col-span-4 p-3 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900 rounded-xl flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400 animate-pulse">
              <CheckCircle className="h-4 w-4 shrink-0" /> {successMsg}
            </div>
          )}
        </form>
      )}

      {/* SEARCH AND FILTERS */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 rounded-xl flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 text-xs text-slate-400">
          <Filter className="h-3.5 w-3.5" /> filter scheduled slots:
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <span className="text-[10px] text-slate-400 font-bold uppercase">Day:</span>
            <select
              value={filterDay}
              onChange={(e) => setFilterDay(e.target.value)}
              className="p-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded text-[11px] font-bold"
            >
              <option value="all">All Days</option>
              <option value="Monday">Monday</option>
              <option value="Tuesday">Tuesday</option>
              <option value="Wednesday">Wednesday</option>
              <option value="Thursday">Thursday</option>
              <option value="Friday">Friday</option>
            </select>
          </div>

          <div className="flex items-center gap-1">
            <span className="text-[10px] text-slate-400 font-bold uppercase">Division:</span>
            <select
              value={filterDivision}
              onChange={(e) => setFilterDivision(e.target.value)}
              className="p-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded text-[11px] font-bold"
            >
              <option value="all">All Divisions</option>
              <option value="A">Division A</option>
              <option value="B">Division B</option>
              <option value="C">Division C</option>
            </select>
          </div>
        </div>
      </div>

      {/* TIMETABLE SLOTS TABLE */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-950 text-slate-400 text-[10px] uppercase font-bold tracking-widest border-b border-slate-150 dark:border-slate-800">
              <th className="py-2.5 px-4">Subject</th>
              <th className="py-2.5 px-4">Lecturer</th>
              <th className="py-2.5 px-4">Day & Time Slot</th>
              <th className="py-2.5 px-4">Room / Coordinates</th>
              <th className="py-2.5 px-4 text-center">Audience</th>
              <th className="py-2.5 px-4 text-right">Delete</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-150 dark:divide-slate-850">
            {filteredSlots.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-xs text-slate-400">
                  No courses scheduled matching these filter keys.
                </td>
              </tr>
            ) : (
              filteredSlots.map((slot) => (
                <tr key={slot.id} className="text-xs hover:bg-slate-50/50 dark:hover:bg-slate-950/20">
                  <td className="py-3 px-4 font-extrabold text-slate-800 dark:text-slate-100">
                    {slot.subjectName}
                  </td>
                  <td className="py-3 px-4 text-slate-500 dark:text-slate-400 font-medium">
                    {slot.teacherName}
                  </td>
                  <td className="py-3 px-4 font-mono font-bold">
                    <span className="text-indigo-600 dark:text-indigo-400">{slot.dayOfWeek}</span>
                    <span className="text-[10px] text-slate-400 block">{slot.timeSlot}</span>
                  </td>
                  <td className="py-3 px-4 font-mono">
                    <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-350">
                      <MapPin className="h-3 w-3 text-red-500" /> {slot.room}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="bg-violet-50 dark:bg-violet-950/50 text-violet-700 dark:text-violet-400 text-[10px] font-bold uppercase px-2 py-0.5 rounded">
                      {slot.grade} • Div {slot.division}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => {
                        deleteERPTimetableSlot(slot.id);
                        triggerPushSimulation("🗑️ Slot Deleted", `Removed timetable period for ${slot.subjectName}`);
                      }}
                      className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
