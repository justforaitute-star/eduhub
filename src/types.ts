export type UserRole = "student" | "teacher" | "parent" | "admin";

export interface StudentProfile {
  email: string;
  grade: string;
  division?: string; // Class Division e.g. "A", "B", "C"
  rollNumber: string;
  attendance: number; // e.g. 94.5
  gpa: number; // e.g. 3.82
}

export interface TeacherProfile {
  email: string;
  department: string;
  contactInfo: string;
  subjectsTaught: string[];
}

export interface ParentProfile {
  email: string;
  childEmail: string;
  childName: string;
  relation: string;
}

export interface AdminProfile {
  email: string;
  department: string;
  permissions: string[];
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar: string;
  arkId?: string;
  studentInfo?: StudentProfile;
  teacherInfo?: TeacherProfile;
  parentInfo?: ParentProfile;
  adminInfo?: AdminProfile;
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  grade: string;
  color: string;
  icon: string;
  description: string;
}

export type FileType = "pdf" | "ppt" | "notes" | "worksheet";

export interface Note {
  id: string;
  title: string;
  description: string;
  fileType: FileType;
  fileName: string;
  fileSize: string;
  grade: string;
  subjectId: string;
  chapter: string;
  date: string;
  createdBy: string;
  createdByName: string;
  isCustomContent?: boolean;
  contentMarkdown?: string;
  contentType?: "notes" | "assignment" | "question_bank" | "past_paper" | "video" | "resource";
  
  // Advanced Teacher Control Attributes
  divisions?: string[]; // Empty/undefined means entire grade level. Else e.g. ["A"], ["B"]
  difficulty?: "Standard" | "Medium" | "Advanced";
  isScheduled?: boolean;
  scheduleTime?: string; // YYYY-MM-DD format
}

export interface Submission {
  id: string;
  assignmentId: string;
  assignmentTitle: string;
  studentId: string;
  studentName: string;
  division: string;
  submissionText: string;
  submittedAt: string; // YYYY-MM-DD
  isLate: boolean;
  gradeScore?: string;
  feedback?: string;
  status: "Pending" | "Graded";
}

export interface Assignment {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  subjectId: string;
  grade: string;
  points: number;
  submitted?: boolean;
  submissionText?: string;
  gradeScore?: string; // e.g. 'A', '32/40'
  feedback?: string;

  // Advanced Teacher Control / Tagging Attributes
  divisions?: string[]; // Target classes / divisions
  difficulty?: "Standard" | "Medium" | "Advanced";
  chapter?: string;
  isScheduled?: boolean;
  scheduleTime?: string; // YYYY-MM-DD
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  subjectId?: string; // undefined means General notice
  isPinned: boolean;
  isScheduled: boolean;
  scheduleTime?: string;
  attachmentName?: string;
  attachmentType?: string;
  createdBy: string;
  createdByName: string;
  createdAt: string;
  reactions: Record<string, string>; // userId -> emoji
  readBy: string[]; // userIds
  divisions?: string[]; // Target divisions e.g. ["A"]
}

export interface DiscussionPost {
  id: string;
  subjectId: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  authorAvatar: string;
  content: string;
  createdAt: string;
  likes: string[]; // Array of userUids
}

export interface Notification {
  id: string;
  title: string;
  content: string;
  type: "note" | "assignment" | "announcement" | "notice";
  isRead: boolean;
  createdAt: string;
  targetRole?: UserRole; // Optional, so you only show role-specific messages
  subjectId?: string;
  contentId?: string;
}

export interface LanguageSetting {
  code: string;
  name: string;
}

export interface UserPreferences {
  darkMode: boolean;
  pushEnabled: boolean;
  emailAlerts: boolean;
  language: string;
  privacyShowProfile: boolean;
}

export interface CalendarEvent {
  id: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  type: "exam" | "holiday" | "assignment" | "event" | "sports" | "parent-meeting" | "competition";
  subjectId?: string; // Optional links to color-coded subjects
  time?: string;
  location?: string;
}

export interface StudySession {
  id: string;
  title: string;
  goal: string;
  subjectId: string;
  date: string; // YYYY-MM-DD
  durationMinutes: number;
  completed: boolean;
}

export interface Exam {
  id: string;
  title: string;
  subjectId: string;
  date: string; // YYYY-MM-DD
  time: string;
  checklist: { id: string; text: string; done: boolean }[];
}

export interface TodoTask {
  id: string;
  title: string;
  category: "homework" | "personal" | "school";
  priority: "high" | "medium" | "low";
  dueDate?: string; // YYYY-MM-DD
  done: boolean;
}

export interface Flashcard {
  id: string;
  subjectId: string;
  question: string;
  answer: string;
  createdBy: string;
  createdByName: string;
  nextReviewDate: string; // YYYY-MM-DD
  intervalDays: number;
  easeFactor: number;
}

export interface StudyGoal {
  id: string;
  title: string;
  subjectId: string;
  targetHours: number;
  completedHours: number;
  dueDate: string; // YYYY-MM-DD
  completed: boolean;
}

export interface AttendanceRecord {
  studentId: string;
  studentName: string;
  googleEmail: string;
  joinTime: string; // HH:MM
  leaveTime?: string; // HH:MM
  durationMinutes?: number;
  status: "Present" | "Late" | "Absent";
}

export interface LiveClass {
  id: string;
  title: string;
  subjectId: string;
  teacherId: string;
  teacherName: string;
  date: string; // YYYY-MM-DD
  time: string; // e.g. "10:30 AM" or "02:00 PM"
  durationMinutes: number;
  divisions: string[]; // Target divisions, e.g. ["A", "B"]. If empty, all divisions.
  meetUrl: string;
  status: "upcoming" | "live" | "ended";
  recordingUrl?: string; // Recording location if ended
  recordingNotes?: string; // Recording linked notes
  recordingAssignments?: string; // Recording linked assignments
  attendance: AttendanceRecord[];
}


