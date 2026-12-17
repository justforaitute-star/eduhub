export type UserRole = "student" | "teacher" | "parent" | "admin" | "driver";

export interface StudentDocument {
  id: string;
  name: string;
  category: string; // e.g. "Permission Slip", "Report Card", "Worksheet"
  uploadedAt: string; // YYYY-MM-DD
  size: string;
}

export interface StudentParentGuardian {
  name: string;
  email: string;
  phone: string;
  relation: string;
}

export interface StudentCommunicationLog {
  id: string;
  date: string; // YYYY-MM-DD
  teacherName: string;
  channel: "Email" | "Call" | "In-Person" | "Portal Message";
  summary: string;
}

export interface StudentTimelineEvent {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  description: string;
  type: "academic" | "attendance" | "discipline" | "achievement" | "enrollment" | "milestone";
}

export interface StudentProfile {
  email: string;
  phone?: string;
  address?: string;
  dob?: string;
  age?: number;
  passport?: string;
  tc?: string; // Transfer Certificate status/id
  grade: string;
  division?: string; // Class Division e.g. "A", "B", "C"
  rollNumber: string;
  attendance: number; // e.g. 94.5
  gpa: number; // e.g. 3.82
  parents?: StudentParentGuardian[];
  documents?: StudentDocument[];
  communications?: StudentCommunicationLog[];
  timeline?: StudentTimelineEvent[];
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

export interface DriverProfile {
  email: string;
  busId: string;
  busNumber: string;
  routeId: string;
  licenseNumber: string;
  phone: string;
}

export type AccountStatus = "PENDING" | "UNDER_REVIEW" | "CHANGES_REQUESTED" | "ACTIVE" | "REJECTED" | "SUSPENDED";

export interface EcosystemUserContext {
  profileId: string;
  studentId?: string | null;
  teacherId?: string | null;
  parentId?: string | null;
  driverId?: string | null;
  classId?: string | null;
  adminLevel?: string | null;
  referenceCode?: string | null;
  reviewNotes?: string | null;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar: string;
  arkId?: string;
  username?: string;
  accountStatus?: AccountStatus;
  ecosystemContext?: EcosystemUserContext;
  studentInfo?: StudentProfile;
  teacherInfo?: TeacherProfile;
  parentInfo?: ParentProfile;
  adminInfo?: AdminProfile;
  driverInfo?: DriverProfile;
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
  message?: string;
  type: "note" | "assignment" | "announcement" | "notice" | string;
  isRead: boolean;
  read?: boolean;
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

export interface ERPInvoice {
  id: string;
  studentId: string;
  studentName: string;
  category: "Tuition Fee" | "Lab Fee" | "Athletics Fee" | "Library Fee" | "Exam Fee";
  amount: number;
  dueDate: string; // YYYY-MM-DD
  issuedDate: string; // YYYY-MM-DD
  status: "Unpaid" | "Paid" | "Overdue";
  paymentMethod?: "Credit Card" | "Bank Transfer" | "Digital Wallet";
  transactionId?: string;
  paidAt?: string; // YYYY-MM-DD
}

export interface ERPTimetableSlot {
  id: string;
  subjectId: string;
  subjectName: string;
  teacherId: string;
  teacherName: string;
  dayOfWeek: "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday";
  timeSlot: string; // e.g., "08:30 AM - 09:50 AM"
  room: string;
  grade: string;
  division: string;
}

export interface ERPTeacherPayroll {
  id: string;
  teacherId: string;
  teacherName: string;
  month: string; // e.g., "June 2026"
  baseSalary: number;
  allowances: number;
  deductions: number;
  status: "Draft" | "Released" | "Paid";
  releasedAt?: string; // YYYY-MM-DD
  paidAt?: string; // YYYY-MM-DD
  transactionId?: string;
}

export interface ERPReportCardCourse {
  subjectId: string;
  subjectName: string;
  subjectCode: string;
  classTestsScore: number;
  midtermScore: number;
  finalExamScore: number;
  weightedOverall: number;
  letterGrade: string;
  gpaPoints: number;
}

export interface ERPReportCard {
  id: string;
  studentId: string;
  studentName: string;
  rollNumber?: string;
  grade: string;
  division?: string;
  term: "Term 1" | "Term 2" | "Final Term";
  cumulativeGPA: number;
  remarks: string;
  status: "Draft" | "Published";
  publishedAt?: string;
  courses: ERPReportCardCourse[];
  // Optional legacy aliases for cached snapshots
  gpa?: number;
  principalRemarks?: string;
}

export interface BusStop {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  scheduledTime: string; // e.g., "07:35 AM"
  order: number;
}

export interface BusRoute {
  id: string;
  code: string; // e.g., "RT-104"
  name: string; // e.g., "North Corridor Express"
  color: string; // Hex color for polyline & badges
  direction: "Morning Pickup" | "Afternoon Dismissal";
  stops: BusStop[];
  active: boolean;
  updatedAt: string;
}

export interface BusVehicle {
  id: string;
  busNumber: string; // e.g., "BUS-104"
  plateNumber: string;
  routeId: string;
  driverName: string;
  driverPhone: string;
  attendantName?: string;
  capacity: number;
  onboardCount: number;
  lat: number;
  lng: number;
  heading: number; // 0-360 degrees
  speedMph: number;
  status: "En Route" | "Approaching Stop" | "Delayed" | "At Campus Gate" | "Parked";
  nextStopId: string;
  etaMinutes: number;
  delayReason?: string;
  lastUpdated: string;
}

export interface StudentBusAssignment {
  id: string;
  studentId: string;
  studentName: string;
  grade: string;
  division: string;
  parentEmail: string;
  routeId: string;
  busId: string;
  stopId: string;
  boardingStatus: "Waiting at Stop" | "Boarded" | "Dropped Off" | "Absent Today";
  arrivalAlertEnabled: boolean;
  updatedAt: string;
}

export interface RoadBlockReport {
  id: string;
  busId: string;
  busNumber: string;
  routeId: string;
  driverName: string;
  reportedByUid: string;
  title: string;
  category: "Road Closure" | "Construction" | "Accident" | "Flooding / Weather" | "Police Activity";
  severity: "Critical (Blocked)" | "Moderate (Lane Closed)" | "Minor Delay";
  description: string;
  locationLabel: string;
  lat: number;
  lng: number;
  status: "Active" | "Resolved";
  reportedAt: string;
  resolvedAt?: string;
}





