import React, { createContext, useContext, useState, useEffect } from "react";
import { User, Subject, Note, Assignment, Announcement, DiscussionPost, Notification, UserPreferences, CalendarEvent, TodoTask, Exam, StudySession, Flashcard, StudyGoal, Submission, UserRole, LiveClass, AttendanceRecord } from "./types";
import { 
  INITIAL_USERS, 
  INITIAL_SUBJECTS, 
  INITIAL_NOTES, 
  INITIAL_ASSIGNMENTS, 
  INITIAL_ANNOUNCEMENTS, 
  INITIAL_DISCUSSION_POSTS, 
  INITIAL_NOTIFICATIONS,
  INITIAL_EVENTS,
  INITIAL_TODOS,
  INITIAL_EXAMS,
  INITIAL_STUDY_SESSIONS,
  INITIAL_FLASHCARDS
} from "./initialData";

export interface TutorAttempt {
  id: string;
  studentId: string;
  studentName: string;
  topic: string;
  question: string;
  userAnswer: string;
  isCorrect: boolean;
  unlockedHintLevel: number; // 1, 2, 3
  timestamp: string;
}

interface AppContextType {
  currentUser: User | null;
  users: User[];
  subjects: Subject[];
  notes: Note[];
  assignments: Assignment[];
  announcements: Announcement[];
  discussions: DiscussionPost[];
  notifications: Notification[];
  preferences: UserPreferences;
  bookmarks: string[]; // List of note IDs
  readAnnouncements: string[]; // List of announcement IDs
  activePushNotification: { title: string; content: string } | null;
  
  // Custom Addition: Advanced Submission tracking
  submissions: Submission[];
  tutorAttempts: TutorAttempt[];
  addTutorAttempt: (attempt: Omit<TutorAttempt, "id" | "timestamp">) => void;
  
  // Actions
  login: (email: string, password?: string) => { success: boolean; error?: string };
  logout: () => void;
  signUp: (name: string, email: string, role: "student" | "teacher" | "parent" | "admin", details: any) => void;
  resetPassword: (email: string) => { success: boolean; message: string };
  verifyEmail: (email: string) => void;
  updateProfile: (userId: string, updatedUser: Partial<User>) => void;
  
  // Note actions
  addNote: (note: Omit<Note, "id" | "date" | "createdBy" | "createdByName">) => void;
  editNote: (id: string, note: Partial<Note>) => void;
  deleteNote: (id: string) => void;
  toggleBookmark: (noteId: string) => void;
  
  // Assignment actions
  submitAssignment: (assignmentId: string, submissionText: string) => void;
  gradeAssignment: (assignmentId: string, gradeScore: string, feedback: string) => void;
  submitAssignmentTracked: (assignmentId: string, studentId: string, studentName: string, division: string, submissionText: string) => void;
  gradeAssignmentTracked: (submissionId: string, gradeScore: string, feedback: string) => void;
  createAssignment: (assignment: Omit<Assignment, "id" | "submitted">) => void;
  editAssignment: (id: string, assignment: Partial<Assignment>) => void;
  deleteAssignment: (id: string) => void;
  
  // Announcement actions
  addAnnouncement: (announcement: Omit<Announcement, "id" | "createdAt" | "createdBy" | "createdByName" | "reactions" | "readBy">) => void;
  editAnnouncement: (id: string, ann: Partial<Announcement>) => void;
  deleteAnnouncement: (id: string) => void;
  addReaction: (announcementId: string, emoji: string) => void;
  markAnnouncementAsRead: (announcementId: string) => void;
  
  // Discussion actions
  addDiscussionPost: (subjectId: string, content: string) => void;
  toggleLikeDiscussion: (postId: string) => void;
  
  // Notification actions
  markNotificationAsRead: (id: string) => void;
  clearAllNotifications: () => void;
  addManualNotification: (title: string, content: string, type: "note" | "assignment" | "announcement" | "notice", targetRole?: UserRole) => void;
  
  // Settings Actions
  updatePreferences: (prefs: Partial<UserPreferences>) => void;
  triggerPushSimulation: (title: string, content: string) => void;

  // New productive system states
  events: CalendarEvent[];
  todos: TodoTask[];
  exams: Exam[];
  studySessions: StudySession[];
  flashcards: Flashcard[];
  studyStreak: number;
  pomodoroTimeLeft: number;
  pomodoroIsRunning: boolean;
  studyGoals: StudyGoal[];

  // New actions
  addEvent: (evt: Omit<CalendarEvent, "id">) => void;
  deleteEvent: (id: string) => void;
  addTodo: (todo: Omit<TodoTask, "id" | "done">) => void;
  toggleTodo: (id: string) => void;
  deleteTodo: (id: string) => void;
  addStudySession: (session: Omit<StudySession, "id" | "completed">) => void;
  toggleStudySession: (id: string) => void;
  deleteStudySession: (id: string) => void;
  addExam: (exam: Omit<Exam, "id">) => void;
  toggleExamChecklistItem: (examId: string, itemId: string) => void;
  addExamChecklistItem: (examId: string, text: string) => void;
  deleteExam: (id: string) => void;
  addFlashcard: (flashcard: Omit<Flashcard, "id" | "createdBy" | "createdByName" | "nextReviewDate" | "intervalDays" | "easeFactor">) => void;
  reviewFlashcard: (id: string, rating: number) => void;
  deleteFlashcard: (id: string) => void;
  incrementStreak: () => void;
  setPomodoroTimeLeft: (time: number) => void;
  setPomodoroIsRunning: (running: boolean) => void;
  logStudyTime: (minutes: number) => void;
  addStudyGoal: (goal: Omit<StudyGoal, "id" | "completedHours" | "completed">) => void;
  toggleStudyGoal: (id: string) => void;
  deleteStudyGoal: (id: string) => void;
  updateStudyGoalProgress: (id: string, hours: number) => void;
  
  // Messenger Integration
  messengerTargetId: string | null;
  messengerPreFilledText: string | null;
  triggerMessengerRedirect: (targetId: string, text: string) => void;
  clearMessengerRedirect: () => void;

  // Live Classes Extension
  liveClasses: LiveClass[];
  createLiveClass: (liveClass: Omit<LiveClass, "id" | "teacherId" | "teacherName" | "attendance">) => void;
  joinLiveClass: (classId: string, googleEmail: string) => { success: boolean; error?: string };
  leaveLiveClass: (classId: string, studentId: string) => void;
  uploadRecording: (classId: string, recordingUrl: string, notes?: string, assignments?: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEYS = {
  USERS: "eduhub_users",
  CURRENT_USER: "eduhub_current_user",
  NOTES: "eduhub_notes",
  ASSIGNMENTS: "eduhub_assignments",
  ANNOUNCEMENTS: "eduhub_announcements",
  DISCUSSIONS: "eduhub_discussions",
  NOTIFICATIONS: "eduhub_notifications",
  PREFERENCES: "eduhub_preferences",
  BOOKMARKS: "eduhub_bookmarks",
  READ_ANNOUNCEMENTS: "eduhub_read_announcements",
  SUBJECTS: "eduhub_subjects",
  EVENTS: "eduhub_events",
  TODOS: "eduhub_todos",
  EXAMS: "eduhub_exams",
  STUDY_SESSIONS: "eduhub_study_sessions",
  FLASHCARDS: "eduhub_flashcards",
  STREAK: "eduhub_streak",
  STUDY_GOALS: "eduhub_study_goals",
  SUBMISSIONS: "eduhub_submissions",
  TUTOR_ATTEMPTS: "eduhub_tutor_attempts",
  LIVE_CLASSES: "eduhub_live_classes"
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Load state or load initial fallback
  const [users, setUsers] = useState<User[]>(() => {
    const cached = localStorage.getItem(STORAGE_KEYS.USERS);
    // Ensure student1 has division prefix
    const list: User[] = cached ? JSON.parse(cached) : INITIAL_USERS;
    return list.map(u => {
      if (u.id === "student1" && u.studentInfo && !u.studentInfo.division) {
        u.studentInfo.division = "A";
      }
      if (!u.arkId) {
        const prefix = u.role === "student" ? "STU" : u.role === "teacher" ? "TCH" : u.role === "parent" ? "PAR" : "ADM";
        const randDigits = Math.floor(10000 + Math.random() * 90000);
        u.arkId = `${prefix}-${randDigits}`;
      }
      return u;
    });
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const cached = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    // If we have cached active user, restore, otherwise default to Student for a warm preview
    if (cached) {
      const u = JSON.parse(cached);
      if (u.id === "student1" && u.studentInfo && !u.studentInfo.division) {
        u.studentInfo.division = "A";
      }
      if (u && !u.arkId) {
        const matching = INITIAL_USERS.find(iu => iu.id === u.id);
        u.arkId = matching?.arkId || (u.role === "student" ? "STU-10234" : u.role === "teacher" ? "TCH-00012" : u.role === "parent" ? "PAR-00451" : "ADM-00001");
      }
      return u;
    }
    const def = { ...INITIAL_USERS[0] };
    if (def.studentInfo) {
      def.studentInfo.division = "A";
    }
    return def; // Student (Alex Johnson) by default so they start immediately inside!
  });

  const [submissions, setSubmissions] = useState<Submission[]>(() => {
    const cached = localStorage.getItem(STORAGE_KEYS.SUBMISSIONS);
    return cached ? JSON.parse(cached) : [
      {
        id: "sub-1",
        assignmentId: "assign-2",
        assignmentTitle: "Hydration Reaction Synthesis Essay",
        studentId: "student1",
        studentName: "Alex Johnson",
        division: "A",
        submissionText: "Carbonation stability dictates that secondary/tertiary structures are favored over primary equivalents because of hyperconjugated electron distribution. In reactions involving 1,2-hydride or methyl shifts, the atom transfers to maximize stabilization.",
        submittedAt: "2026-06-12",
        isLate: false,
        gradeScore: "29/30",
        feedback: "Exceptional explanation, Alex. Your step-by-step structural visualization was perfect!",
        status: "Graded"
      }
    ];
  });

  const [tutorAttempts, setTutorAttempts] = useState<TutorAttempt[]>(() => {
    const cached = localStorage.getItem(STORAGE_KEYS.TUTOR_ATTEMPTS);
    return cached ? JSON.parse(cached) : [
      {
        id: "att-1",
        studentId: "student1",
        studentName: "Alex Johnson",
        topic: "AP Physics: Mechanics",
        question: "Under rapid gas compression, how does temperature behave?",
        userAnswer: "It increases immediately because no heat has time to exit.",
        isCorrect: true,
        unlockedHintLevel: 1,
        timestamp: "2026-06-14T22:30:00Z"
      }
    ];
  });

  const [subjects] = useState<Subject[]>(INITIAL_SUBJECTS);

  const [notes, setNotes] = useState<Note[]>(() => {
    const cached = localStorage.getItem(STORAGE_KEYS.NOTES);
    return cached ? JSON.parse(cached) : INITIAL_NOTES;
  });

  const [assignments, setAssignments] = useState<Assignment[]>(() => {
    const cached = localStorage.getItem(STORAGE_KEYS.ASSIGNMENTS);
    return cached ? JSON.parse(cached) : INITIAL_ASSIGNMENTS;
  });

  const [announcements, setAnnouncements] = useState<Announcement[]>(() => {
    const cached = localStorage.getItem(STORAGE_KEYS.ANNOUNCEMENTS);
    return cached ? JSON.parse(cached) : INITIAL_ANNOUNCEMENTS;
  });

  const [discussions, setDiscussions] = useState<DiscussionPost[]>(() => {
    const cached = localStorage.getItem(STORAGE_KEYS.DISCUSSIONS);
    return cached ? JSON.parse(cached) : INITIAL_DISCUSSION_POSTS;
  });

  const [notifications, setNotifications] = useState<Notification[]>(() => {
    const cached = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
    return cached ? JSON.parse(cached) : INITIAL_NOTIFICATIONS;
  });

  const [bookmarks, setBookmarks] = useState<string[]>(() => {
    const cached = localStorage.getItem(STORAGE_KEYS.BOOKMARKS);
    return cached ? JSON.parse(cached) : ["note-1"]; // initial bookmarked physics note
  });

  const [readAnnouncements, setReadAnnouncements] = useState<string[]>(() => {
    const cached = localStorage.getItem(STORAGE_KEYS.READ_ANNOUNCEMENTS);
    return cached ? JSON.parse(cached) : ["ann-1"];
  });

  const [liveClasses, setLiveClasses] = useState<LiveClass[]>(() => {
    const cached = localStorage.getItem(STORAGE_KEYS.LIVE_CLASSES);
    if (cached) return JSON.parse(cached);
    return [
      {
        id: "live-class-1",
        title: "AP Calculus BC Integration Bootcamp",
        subjectId: "subj-math",
        teacherId: "teacher1",
        teacherName: "Dr. Sarah Marcus",
        date: "2026-06-15",
        time: "10:30 AM",
        durationMinutes: 60,
        divisions: ["A", "B"],
        meetUrl: "https://meet.google.com/abc-math-rev",
        status: "upcoming",
        attendance: []
      },
      {
        id: "live-class-2",
        title: "Electromagnetic Induction Workshop",
        subjectId: "subj-phys",
        teacherId: "teacher1",
        teacherName: "Dr. Sarah Marcus",
        date: "2026-06-15",
        time: "07:15 AM",
        durationMinutes: 60,
        divisions: ["A"],
        meetUrl: "https://meet.google.com/xyz-phys-live",
        status: "live",
        attendance: [
          {
            studentId: "student2",
            studentName: "Dmitri Vance",
            googleEmail: "dmitri.vance@school.edu",
            joinTime: "07:16 AM",
            status: "Present"
          }
        ]
      },
      {
        id: "live-class-3",
        title: "Classic Newton Mechanics Session",
        subjectId: "subj-phys",
        teacherId: "teacher1",
        teacherName: "Dr. Sarah Marcus",
        date: "2026-06-14",
        time: "02:00 PM",
        durationMinutes: 45,
        divisions: [],
        meetUrl: "https://meet.google.com/mno-phys-mech",
        status: "ended",
        recordingUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        recordingNotes: "Please review integration limits in textbook. Chapter 4 worksheet dynamics are fully covered in Newton formulas.",
        recordingAssignments: "Solve Practice sheet for Newton Dynamics.",
        attendance: [
          {
            studentId: "student1",
            studentName: "Alex Johnson",
            googleEmail: "alex.johnson@school.edu",
            joinTime: "02:00 PM",
            leaveTime: "02:45 PM",
            durationMinutes: 45,
            status: "Present"
          },
          {
            studentId: "student2",
            studentName: "Dmitri Vance",
            googleEmail: "dmitri.vance@school.edu",
            joinTime: "02:10 PM",
            leaveTime: "02:45 PM",
            durationMinutes: 35,
            status: "Late"
          }
        ]
      }
    ];
  });

  const [preferences, setPreferences] = useState<UserPreferences>(() => {
    const cached = localStorage.getItem(STORAGE_KEYS.PREFERENCES);
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        return {
          ...parsed,
          darkMode: false // Override to guarantee the light theme
        };
      } catch (e) {
        // Fallback on parse failure
      }
    }
    return {
      darkMode: false,
      pushEnabled: true,
      emailAlerts: true,
      language: "en",
      privacyShowProfile: true
    };
  });

  const [activePushNotification, setActivePushNotification] = useState<{ title: string; content: string } | null>(null);

  // Expanded Productive System states
  const [events, setEvents] = useState<CalendarEvent[]>(() => {
    const cached = localStorage.getItem(STORAGE_KEYS.EVENTS);
    return cached ? JSON.parse(cached) : INITIAL_EVENTS;
  });

  const [todos, setTodos] = useState<TodoTask[]>(() => {
    const cached = localStorage.getItem(STORAGE_KEYS.TODOS);
    return cached ? JSON.parse(cached) : INITIAL_TODOS;
  });

  const [exams, setExams] = useState<Exam[]>(() => {
    const cached = localStorage.getItem(STORAGE_KEYS.EXAMS);
    return cached ? JSON.parse(cached) : INITIAL_EXAMS;
  });

  const [studySessions, setStudySessions] = useState<StudySession[]>(() => {
    const cached = localStorage.getItem(STORAGE_KEYS.STUDY_SESSIONS);
    return cached ? JSON.parse(cached) : INITIAL_STUDY_SESSIONS;
  });

  const [flashcards, setFlashcards] = useState<Flashcard[]>(() => {
    const cached = localStorage.getItem(STORAGE_KEYS.FLASHCARDS);
    return cached ? JSON.parse(cached) : INITIAL_FLASHCARDS;
  });

  const [studyStreak, setStudyStreak] = useState<number>(() => {
    const cached = localStorage.getItem(STORAGE_KEYS.STREAK);
    return cached ? Number(cached) : 4;
  });

  const [studyGoals, setStudyGoals] = useState<StudyGoal[]>(() => {
    const cached = localStorage.getItem(STORAGE_KEYS.STUDY_GOALS);
    return cached ? JSON.parse(cached) : [
      { id: "goal-1", title: "Complete AP Physics Lab Report", subjectId: "subj-phys", targetHours: 3, completedHours: 2, dueDate: "2026-06-18", completed: false },
      { id: "goal-2", title: "Review Organic Chemistry Nomenclature", subjectId: "subj-chem", targetHours: 5, completedHours: 5, dueDate: "2026-06-15", completed: true },
      { id: "goal-3", title: "Solve Advanced Calculus derivatives", subjectId: "subj-math", targetHours: 4, completedHours: 1, dueDate: "2026-06-20", completed: false }
    ];
  });

  const [pomodoroTimeLeft, setPomodoroTimeLeft] = useState<number>(1500);
  const [pomodoroIsRunning, setPomodoroIsRunning] = useState<boolean>(false);

  // Sync state with localStorage whenever keys modify
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TODOS, JSON.stringify(todos));
  }, [todos]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.EXAMS, JSON.stringify(exams));
  }, [exams]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.STUDY_SESSIONS, JSON.stringify(studySessions));
  }, [studySessions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.FLASHCARDS, JSON.stringify(flashcards));
  }, [flashcards]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.STREAK, String(studyStreak));
  }, [studyStreak]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.STUDY_GOALS, JSON.stringify(studyGoals));
  }, [studyGoals]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(currentUser));
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ASSIGNMENTS, JSON.stringify(assignments));
  }, [assignments]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ANNOUNCEMENTS, JSON.stringify(announcements));
  }, [announcements]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.DISCUSSIONS, JSON.stringify(discussions));
  }, [discussions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.BOOKMARKS, JSON.stringify(bookmarks));
  }, [bookmarks]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.READ_ANNOUNCEMENTS, JSON.stringify(readAnnouncements));
  }, [readAnnouncements]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.LIVE_CLASSES, JSON.stringify(liveClasses));
  }, [liveClasses]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(preferences));
    // Apply Dark mode root CSS class accordingly
    const root = window.document.documentElement;
    if (preferences.darkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [preferences]);

  // Push notifications generator helper
  const triggerPushSimulation = (title: string, content: string) => {
    if (!preferences.pushEnabled) return;
    setActivePushNotification({ title, content });
    
    // Automatically dismiss after 5 seconds
    setTimeout(() => {
      setActivePushNotification((prev) => (prev?.title === title ? null : prev));
    }, 5000);
  };

  // Auth Functions
  const login = (email: string, password?: string) => {
    const cleanEmail = email.trim().toLowerCase();
    const found = users.find((u) => u.email === cleanEmail);
    if (found) {
      setCurrentUser(found);
      triggerPushSimulation("Logged In Successfully", `Welcome back, ${found.name}! Active role: ${found.role.toUpperCase()}`);
      return { success: true };
    }
    return { success: false, error: "Incorrect credentials. No registered account found under this email." };
  };

  const logout = () => {
    if (currentUser) {
      triggerPushSimulation("De-authenticated", `${currentUser.name} signed out successfully.`);
    }
    setCurrentUser(null);
  };

  const signUp = (name: string, email: string, role: "student" | "teacher" | "parent" | "admin", details: any) => {
    const cleanEmail = email.trim().toLowerCase();
    
    // Check if user already exists
    if (users.some((u) => u.email === cleanEmail)) {
      return;
    }

    const defaultAvatarIds = [
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200",
      "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=200",
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=200",
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200",
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200"
    ];
    const pickedAvatar = defaultAvatarIds[Math.floor(Math.random() * defaultAvatarIds.length)];

    const prefix = role === "student" ? "STU" : role === "teacher" ? "TCH" : role === "parent" ? "PAR" : "ADM";
    const randDigits = Math.floor(10000 + Math.random() * 90000);
    const generatedArkId = `${prefix}-${randDigits}`;

    const newUser: User = {
      id: "u-" + Date.now(),
      email: cleanEmail,
      name,
      role,
      avatar: pickedAvatar,
      arkId: generatedArkId,
      studentInfo: role === "student" ? {
        email: cleanEmail,
        grade: details.grade || "Grade 11",
        rollNumber: "EH-2026-" + Math.floor(100 + Math.random() * 899),
        attendance: 100,
        gpa: details.gpa || 4.0
      } : undefined,
      teacherInfo: role === "teacher" ? {
        email: cleanEmail,
        department: details.department || "Core Sciences",
        contactInfo: details.contactInfo || `${name.toLowerCase().replace(" ", ".")}@eduhub.org`,
        subjectsTaught: details.subjectsTaught || ["subj-phys"]
      } : undefined,
      parentInfo: role === "parent" ? {
        email: cleanEmail,
        childEmail: details.childEmail || "student@eduhub.com",
        childName: details.childName || "Alex Johnson",
        relation: details.relation || "Mother"
      } : undefined,
      adminInfo: role === "admin" ? {
        email: cleanEmail,
        department: details.department || "District General Administration",
        permissions: ["MANAGE_USERS", "BROADCAST_ALERTS"]
      } : undefined
    };

    setUsers((prev) => [...prev, newUser]);
    setCurrentUser(newUser);
    triggerPushSimulation("Account Setup Complete", `Profile created for ${name}. Welcome to EduHub!`);
  };

  const resetPassword = (email: string) => {
    const cleanEmail = email.trim().toLowerCase();
    const found = users.some((u) => u.email === cleanEmail);
    if (found) {
      return { success: true, message: `A secure reset password challenge was sent to ${cleanEmail}. Please check your spam inbox.` };
    }
    return { success: false, message: "No security records verify this email address. Please try again." };
  };

  const verifyEmail = (email: string) => {
    triggerPushSimulation("Email Verification Sent", `A verification ping was dispatched to ${email}.`);
  };

  const updateProfile = (userId: string, updatedUser: Partial<User>) => {
    setUsers((prev) => 
      prev.map((u) => {
        if (u.id === userId) {
          const merged = { ...u, ...updatedUser };
          // If the profile being modified is the active user, synchronize
          if (currentUser?.id === userId) {
            setCurrentUser(merged);
          }
          return merged;
        }
        return u;
      })
    );
    triggerPushSimulation("Profile Updated", "Your EduHub profile credentials have been synchronized.");
  };

  // Notes Management Helpers
  const addNote = (noteData: Omit<Note, "id" | "date" | "createdBy" | "createdByName">) => {
    const newNote: Note = {
      ...noteData,
      id: "note-" + Date.now(),
      date: new Date().toISOString().split("T")[0],
      createdBy: currentUser?.id || "teacher1",
      createdByName: currentUser?.name || "Dr. Sarah Marcus"
    };

    setNotes((prev) => [newNote, ...prev]);

    // Push Notification
    const sub = subjects.find(s => s.id === noteData.subjectId)?.name || "Classroom";
    triggerPushSimulation(
      "📚 New Note Published",
      `${newNote.createdByName} uploaded '${newNote.title}' to ${sub}.`
    );

    // Context Notification for app center page
    const newNotif: Notification = {
      id: "notif-" + Date.now(),
      title: `New ${noteData.contentType ? noteData.contentType.replace("_", " ") : "Note"} Published`,
      content: `${newNote.createdByName} added '${newNote.title}' in ${sub} (${newNote.chapter}).`,
      type: "note",
      isRead: false,
      createdAt: new Date().toISOString(),
      subjectId: newNote.subjectId,
      contentId: newNote.id
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  const editNote = (id: string, updatedFields: Partial<Note>) => {
    setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, ...updatedFields } : n)));
    triggerPushSimulation("📚 Note Updated", `'${updatedFields.title || "Note"}' has been updated.`);
  };

  const deleteNote = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    setBookmarks((prev) => prev.filter((b) => b !== id));
  };

  const toggleBookmark = (noteId: string) => {
    setBookmarks((prev) => {
      if (prev.includes(noteId)) {
        return prev.filter((id) => id !== noteId);
      } else {
        return [...prev, noteId];
      }
    });
  };

  // Assignments Management Helpers
  const submitAssignment = (assignmentId: string, submissionText: string) => {
    setAssignments((prev) => 
      prev.map((a) => {
        if (a.id === assignmentId) {
          return {
            ...a,
            submitted: true,
            submissionText
          };
        }
        return a;
      })
    );

    const assign = assignments.find(a => a.id === assignmentId);
    triggerPushSimulation(
      "✅ Assignment Handed In",
      `Your solution for '${assign?.title || "homework"}' has been dispatched to Dr. Marcus.`
    );
  };

  const gradeAssignment = (assignmentId: string, gradeScore: string, feedback: string) => {
    setAssignments((prev) => 
      prev.map((a) => {
        if (a.id === assignmentId) {
          return {
            ...a,
            gradeScore,
            feedback
          };
        }
        return a;
      })
    );

    const assign = assignments.find(a => a.id === assignmentId);
    triggerPushSimulation(
      "⭐ Assignment Graded",
      `Your paper for '${assign?.title || "homework"}' has been graded: Result ${gradeScore}.`
    );

    // Notification
    const newNotif: Notification = {
      id: "notif-" + Date.now(),
      title: "Assignment Graded",
      content: `Your homework '${assign?.title || "Exercise"}' has been evaluated. Score: ${gradeScore}.`,
      type: "assignment",
      isRead: false,
      createdAt: new Date().toISOString()
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  const submitAssignmentTracked = (assignmentId: string, studentId: string, studentName: string, division: string, submissionText: string) => {
    const assign = assignments.find((a) => a.id === assignmentId);
    const isLate = assign ? new Date().toISOString().split("T")[0] > assign.dueDate : false;

    const newSub: Submission = {
      id: "sub-" + Date.now(),
      assignmentId,
      assignmentTitle: assign?.title || "Homework Assignment",
      studentId,
      studentName,
      division,
      submissionText,
      submittedAt: new Date().toISOString().split("T")[0],
      isLate,
      status: "Pending"
    };

    setSubmissions((prev) => [newSub, ...prev.filter(s => !(s.assignmentId === assignmentId && s.studentId === studentId))]);

    // Sync back legacy field on assignments for student dashboard views
    setAssignments((prev) => prev.map(a => a.id === assignmentId ? { ...a, submitted: true, submissionText } : a));

    // Custom alerts
    triggerPushSimulation("✅ SOLUTION RECEIVED", `Solution for '${assign?.title || "homework"}' logged.`);

    const studNotif: Notification = {
      id: "notif-" + Date.now(),
      title: "Assignment Submitted Successfully",
      content: `Your attempt for '${assign?.title || "homework"}' is saved in division records.`,
      type: "assignment",
      isRead: false,
      createdAt: new Date().toISOString(),
      targetRole: "student"
    };

    const parentNotif: Notification = {
      id: "notif-" + (Date.now() + 1),
      title: "In-App Progress Notice",
      content: `${studentName} turned in their '${assign?.title || "homework"}' assignment ${isLate ? "LATE" : "safely"}.`,
      type: "assignment",
      isRead: false,
      createdAt: new Date().toISOString(),
      targetRole: "parent"
    };

    setNotifications((prev) => [studNotif, parentNotif, ...prev]);
  };

  const gradeAssignmentTracked = (submissionId: string, gradeScore: string, feedback: string) => {
    setSubmissions((prev) => 
      prev.map((s) => {
        if (s.id === submissionId) {
          triggerPushSimulation("🥇 Assignment Evaluated", `${s.studentName}'s workbook scored: ${gradeScore}`);
          
          const studNotif: Notification = {
            id: "notif-" + Date.now(),
            title: "Performance Grade Shared",
            content: `Your homework submission for '${s.assignmentTitle}' has been evaluated. Grade: ${gradeScore}. Feedback: ${feedback}`,
            type: "assignment",
            isRead: false,
            createdAt: new Date().toISOString(),
            targetRole: "student"
          };

          const parentNotif: Notification = {
            id: "notif-" + (Date.now() + 1),
            title: "Performance Report Received",
            content: `${s.studentName} received a Grade of ${gradeScore} on assignment '${s.assignmentTitle}'.`,
            type: "assignment",
            isRead: false,
            createdAt: new Date().toISOString(),
            targetRole: "parent"
          };

          setNotifications((n) => [studNotif, parentNotif, ...n]);

          return {
            ...s,
            gradeScore,
            feedback,
            status: "Graded" as const
          };
        }
        return s;
      })
    );
  };

  const createAssignment = (assignData: Omit<Assignment, "id" | "submitted">) => {
    const newAssign: Assignment = {
      ...assignData,
      id: "assign-" + Date.now(),
      submitted: false
    };

    setAssignments((prev) => [...prev, newAssign]);

    const sub = subjects.find(s => s.id === assignData.subjectId)?.name || "Classroom";
    triggerPushSimulation(
      "📝 Assignment Created",
      `New assessment posted: '${newAssign.title}' in ${sub}. Due ${newAssign.dueDate}.`
    );

    // Notification
    const newNotif: Notification = {
      id: "notif-" + Date.now(),
      title: "New Assignment Block",
      content: `New homework '${newAssign.title}' was added for ${sub}, due on ${newAssign.dueDate}.`,
      type: "assignment",
      isRead: false,
      createdAt: new Date().toISOString()
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  const editAssignment = (id: string, updatedFields: Partial<Assignment>) => {
    setAssignments((prev) => prev.map((a) => (a.id === id ? { ...a, ...updatedFields } : a)));
    triggerPushSimulation("📝 Assignment Modified", `'${updatedFields.title || "Assignment"}' has been adjusted.`);
  };

  const deleteAssignment = (id: string) => {
    setAssignments((prev) => prev.filter((a) => a.id !== id));
    setSubmissions((prev) => prev.filter((s) => s.assignmentId !== id));
    triggerPushSimulation("🗑️ Assignment Deleted", "Required schoolwork item removed.");
  };

  // Announcements Management
  const addAnnouncement = (annData: Omit<Announcement, "id" | "createdAt" | "createdBy" | "createdByName" | "reactions" | "readBy">) => {
    const newAnn: Announcement = {
      ...annData,
      id: "ann-" + Date.now(),
      createdAt: new Date().toISOString(),
      createdBy: currentUser?.id || "admin1",
      createdByName: currentUser?.name || "Dr. Sarah Marcus",
      reactions: {},
      readBy: []
    };

    setAnnouncements((prev) => [newAnn, ...prev]);

    triggerPushSimulation(
      newAnn.isPinned ? "📌 Urgent Notice Posted" : "📢 New Announcement",
      `${newAnn.createdByName}: "${newAnn.title}"`
    );

    // Notification
    const label = annData.subjectId 
      ? `in ${subjects.find(s => s.id === annData.subjectId)?.name}` 
      : "School-Wide Alert";
    const newNotif: Notification = {
      id: "notif-" + Date.now(),
      title: label,
      content: `${newAnn.createdByName} announced: ${newAnn.title}`,
      type: "announcement",
      isRead: false,
      createdAt: new Date().toISOString()
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  const editAnnouncement = (id: string, updatedFields: Partial<Announcement>) => {
    setAnnouncements((prev) => prev.map((a) => (a.id === id ? { ...a, ...updatedFields } : a)));
    triggerPushSimulation("📢 Announcement Modified", "Urgent announcement updated.");
  };

  const deleteAnnouncement = (id: string) => {
    setAnnouncements((prev) => prev.filter((a) => a.id !== id));
    setReadAnnouncements((prev) => prev.filter((a) => a !== id));
  };

  const addReaction = (announcementId: string, emoji: string) => {
    if (!currentUser) return;
    setAnnouncements((prev) => 
      prev.map((a) => {
        if (a.id === announcementId) {
          const updatedReactions = { ...a.reactions };
          // Toggle or change reaction
          if (updatedReactions[currentUser.id] === emoji) {
            delete updatedReactions[currentUser.id];
          } else {
            updatedReactions[currentUser.id] = emoji;
          }
          return {
            ...a,
            reactions: updatedReactions
          };
        }
        return a;
      })
    );
  };

  const markAnnouncementAsRead = (announcementId: string) => {
    setReadAnnouncements((prev) => {
      if (prev.includes(announcementId)) return prev;
      return [...prev, announcementId];
    });
  };

  const addTutorAttempt = (attemptData: Omit<TutorAttempt, "id" | "timestamp">) => {
    const newAttempt: TutorAttempt = {
      ...attemptData,
      id: "att-" + Date.now(),
      timestamp: new Date().toISOString()
    };
    setTutorAttempts((prev) => [newAttempt, ...prev]);
  };

  const addManualNotification = (title: string, content: string, type: "note" | "assignment" | "announcement" | "notice", targetRole?: UserRole) => {
    const newNotif: Notification = {
      id: "notif-" + Date.now(),
      title,
      content,
      type,
      isRead: false,
      createdAt: new Date().toISOString(),
      targetRole
    };
    setNotifications((prev) => [newNotif, ...prev]);
    triggerPushSimulation(title, content);
  };

  // Discussions Management
  const addDiscussionPost = (subjectId: string, content: string) => {
    if (!currentUser) return;
    const newPost: DiscussionPost = {
      id: "disc-" + Date.now(),
      subjectId,
      authorId: currentUser.id,
      authorName: currentUser.name,
      authorRole: currentUser.role,
      authorAvatar: currentUser.avatar,
      content,
      createdAt: new Date().toISOString(),
      likes: []
    };

    setDiscussions((prev) => [...prev, newPost]);
  };

  const toggleLikeDiscussion = (postId: string) => {
    if (!currentUser) return;
    setDiscussions((prev) => 
      prev.map((d) => {
        if (d.id === postId) {
          const likes = [...d.likes];
          if (likes.includes(currentUser.id)) {
            return {
              ...d,
              likes: likes.filter((uid) => uid !== currentUser.id)
            };
          } else {
            return {
              ...d,
              likes: [...likes, currentUser.id]
            };
          }
        }
        return d;
      })
    );
  };

  // Notifications Management
  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) => 
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const clearAllNotifications = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    triggerPushSimulation("Clear Alerts", "All notifications marked as read.");
  };

  // Settings Preferences
  const updatePreferences = (updatedPrefs: Partial<UserPreferences>) => {
    setPreferences((prev) => ({ ...prev, ...updatedPrefs }));
  };

  // 1. MASTER SCHOOL CALENDAR ACTIONS
  const addEvent = (evtData: Omit<CalendarEvent, "id">) => {
    const newEvt: CalendarEvent = {
      ...evtData,
      id: "evt-" + Date.now()
    };
    setEvents((prev) => [...prev, newEvt]);
    triggerPushSimulation("📅 Event Scheduled", `'${newEvt.title}' added to master agenda.`);
  };

  const deleteEvent = (id: string) => {
    setEvents((prev) => prev.filter((e) => e.id !== id));
  };

  // 2. TO-DO MANAGER ACTIONS
  const addTodo = (todoData: Omit<TodoTask, "id" | "done">) => {
    const newTodo: TodoTask = {
      ...todoData,
      id: "todo-" + Date.now(),
      done: false
    };
    setTodos((prev) => [newTodo, ...prev]);
  };

  const toggleTodo = (id: string) => {
    setTodos((prev) => 
      prev.map((t) => {
        if (t.id === id) {
          const newDone = !t.done;
          if (newDone) {
            triggerPushSimulation("✅ Task Completed", `"${t.title}" checked off!`);
          }
          return { ...t, done: newDone };
        }
        return t;
      })
    );
  };

  const deleteTodo = (id: string) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  };

  // 3. STUDY PLANNER ACTIONS
  const addStudySession = (sessData: Omit<StudySession, "id" | "completed">) => {
    const newSess: StudySession = {
      ...sessData,
      id: "sess-" + Date.now(),
      completed: false
    };
    setStudySessions((prev) => [...prev, newSess]);
    triggerPushSimulation("⏳ Study Session Slot Added", `Scheduled "${newSess.title}" for ${newSess.date}.`);
  };

  const toggleStudySession = (id: string) => {
    setStudySessions((prev) => 
      prev.map((s) => {
        if (s.id === id) {
          const nextVal = !s.completed;
          if (nextVal) {
            triggerPushSimulation("🏆 Session Completed!", `Logged ${s.durationMinutes} mins towards study streak.`);
            setStudyStreak((st) => st + 1);
          }
          return { ...s, completed: nextVal };
        }
        return s;
      })
    );
  };

  const deleteStudySession = (id: string) => {
    setStudySessions((prev) => prev.filter((s) => s.id !== id));
  };

  // 4. EXAM TRACKER ACTIONS
  const addExam = (examData: Omit<Exam, "id">) => {
    const newExam: Exam = {
      ...examData,
      id: "exm-" + Date.now()
    };
    setExams((prev) => [...prev, newExam]);
    triggerPushSimulation("🎯 Exam Target Added", `Exam "${newExam.title}" is set for ${newExam.date}.`);
  };

  const toggleExamChecklistItem = (examId: string, itemId: string) => {
    setExams((prev) => 
      prev.map((e) => {
        if (e.id === examId) {
          return {
            ...e,
            checklist: e.checklist.map((item) => 
              item.id === itemId ? { ...item, done: !item.done } : item
            )
          };
        }
        return e;
      })
    );
  };

  const addExamChecklistItem = (examId: string, text: string) => {
    const newItem = { id: "chk-" + Date.now(), text, done: false };
    setExams((prev) => 
      prev.map((e) => {
        if (e.id === examId) {
          return {
            ...e,
            checklist: [...e.checklist, newItem]
          };
        }
        return e;
      })
    );
  };

  const deleteExam = (id: string) => {
    setExams((prev) => prev.filter((e) => e.id !== id));
  };

  // 5. FLASHCARD SYSTEM ACTIONS WITH SPACED REPETITION (SM-2 ALGORITHM)
  const addFlashcard = (fcData: Omit<Flashcard, "id" | "createdBy" | "createdByName" | "nextReviewDate" | "intervalDays" | "easeFactor">) => {
    const newFc: Flashcard = {
      ...fcData,
      id: "fc-" + Date.now(),
      createdBy: currentUser?.id || "student-generic",
      createdByName: currentUser?.name || "Anonymous",
      nextReviewDate: new Date().toISOString().split("T")[0],
      intervalDays: 1,
      easeFactor: 2.5
    };
    setFlashcards((prev) => [newFc, ...prev]);
    triggerPushSimulation("🗂️ Cue Card Created", `Rehearsal cue added to subject list.`);
  };

  const reviewFlashcard = (id: string, score: number) => {
    setFlashcards((prev) => 
      prev.map((fc) => {
        if (fc.id === id) {
          // SM-2 Spaced Rehearsal logic
          let ef = fc.easeFactor + (0.1 - (5 - score) * (0.08 + (5 - score) * 0.02));
          if (ef < 1.3) ef = 1.3;
          let days = 1;
          if (score >= 3) {
            if (fc.intervalDays === 1) days = 3;
            else if (fc.intervalDays === 3) days = 6;
            else days = Math.round(fc.intervalDays * ef);
          } else {
            days = 1; // reset on poor performance
          }
          const nextReview = new Date();
          nextReview.setDate(nextReview.getDate() + days);
          return {
            ...fc,
            easeFactor: ef,
            intervalDays: days,
            nextReviewDate: nextReview.toISOString().split("T")[0]
          };
        }
        return fc;
      })
    );
    triggerPushSimulation("📦 Spaced Repetition Updated", `Next review in due cycle. (Ease Factor applied: ${score}/5)`);
  };

  const deleteFlashcard = (id: string) => {
    setFlashcards((prev) => prev.filter((fc) => fc.id !== id));
  };

  const incrementStreak = () => {
    setStudyStreak((s) => s + 1);
  };

  const logStudyTime = (minutes: number) => {
    triggerPushSimulation("⏱️ Activity Logged", `Logged ${minutes} mins study time to daily goal!`);
    setStudyStreak((s) => s + 1);
  };

  const addStudyGoal = (goalData: Omit<StudyGoal, "id" | "completedHours" | "completed">) => {
    const newGoal: StudyGoal = {
      ...goalData,
      id: "goal-" + Date.now(),
      completedHours: 0,
      completed: false
    };
    setStudyGoals((prev) => [newGoal, ...prev]);
    triggerPushSimulation("🎯 Study Goal Set", `New goal created: "${newGoal.title}".`);
  };

  const toggleStudyGoal = (id: string) => {
    setStudyGoals((prev) => 
      prev.map((g) => {
        if (g.id === id) {
          const nextVal = !g.completed;
          if (nextVal) {
            triggerPushSimulation("🏆 Goal Achieved!", `Earned 50 Scholar Points.`);
            setStudyStreak((st) => st + 1);
          }
          return { 
            ...g, 
            completed: nextVal,
            completedHours: nextVal ? g.targetHours : g.completedHours
          };
        }
        return g;
      })
    );
  };

  const deleteStudyGoal = (id: string) => {
    setStudyGoals((prev) => prev.filter((g) => g.id !== id));
  };

  const updateStudyGoalProgress = (id: string, hours: number) => {
    setStudyGoals((prev) => 
      prev.map((g) => {
        if (g.id === id) {
          const freshCompleted = Math.max(0, Math.min(g.targetHours, hours));
          const nowDone = freshCompleted >= g.targetHours;
          if (nowDone && !g.completed) {
            triggerPushSimulation("🏆 Goal Achieved!", `Earned 50 Scholar Points.`);
            setStudyStreak((st) => st + 1);
          }
          return { 
            ...g, 
            completedHours: freshCompleted,
            completed: nowDone
          };
        }
        return g;
      })
    );
  };

  // Messenger State
  const [messengerTargetId, setMessengerTargetId] = useState<string | null>(null);
  const [messengerPreFilledText, setMessengerPreFilledText] = useState<string | null>(null);

  const triggerMessengerRedirect = (targetId: string, text: string) => {
    setMessengerTargetId(targetId);
    setMessengerPreFilledText(text);
  };

  const clearMessengerRedirect = () => {
    setMessengerTargetId(null);
    setMessengerPreFilledText(null);
  };

  // Live Classes Actions
  const createLiveClass = (newClassData: Omit<LiveClass, "id" | "teacherId" | "teacherName" | "attendance">) => {
    if (!currentUser) return;
    const newId = "live-class-" + Date.now();
    const generatedMeet = newClassData.meetUrl || `https://meet.google.com/${Math.random().toString(36).slice(2, 5)}-${Math.random().toString(36).slice(2, 6)}-${Math.random().toString(36).slice(2, 5)}`;
    
    const newClass: LiveClass = {
      ...newClassData,
      id: newId,
      teacherId: currentUser.id,
      teacherName: currentUser.name,
      meetUrl: generatedMeet,
      attendance: []
    };

    setLiveClasses((prev) => [newClass, ...prev]);

    // 1. Add notification for student roles
    const subjectName = INITIAL_SUBJECTS.find(s => s.id === newClassData.subjectId)?.name || "Subject";
    addManualNotification(
      `🔴 Scheduled: ${newClassData.title}`,
      `A live classes session for ${subjectName} has been scheduled for ${newClassData.date} at ${newClassData.time}.`,
      "notice",
      "student"
    );

    // 2. Add matching Calendar Event
    const newEvent: CalendarEvent = {
      id: "evt-live-" + Date.now(),
      title: `🔴 Live Class: ${newClassData.title}`,
      description: `Target: ${newClassData.divisions.length > 0 ? newClassData.divisions.join(", ") : "Entire Grade"}. Join using your authorized high-security school email.`,
      date: newClassData.date,
      time: newClassData.time,
      type: "event",
      subjectId: newClassData.subjectId,
      location: "Google Meet Intranet Portal"
    };
    
    setEvents((prev) => [newEvent, ...prev]);
  };

  const joinLiveClass = (classId: string, googleEmail: string) => {
    if (!currentUser) return { success: false, error: "No authenticated user session found." };
    
    const foundClass = liveClasses.find(c => c.id === classId);
    if (!foundClass) return { success: false, error: "Live Class not found." };

    // Check division restrictions
    const studentDiv = currentUser.studentInfo?.division || "A";
    if (foundClass.divisions.length > 0 && !foundClass.divisions.includes(studentDiv)) {
      return { 
        success: false, 
        error: `Access Denied: Your division (${studentDiv}) is not invited to this session. Only Class ${foundClass.divisions.join(", ")} is permitted.` 
      };
    }

    // Google Email Verification: Must use registered school Google Account (e.g. ends in @school.edu or @eduhub.com)
    const domain = googleEmail.split("@")[1];
    const allowedDomains = ["school.edu", "eduhub.com", "eduhub.org", "school.org"];
    if (!googleEmail || !googleEmail.includes("@") || !allowedDomains.includes(domain)) {
      return {
        success: false,
        error: "Direct Identity Failure: Please sign in with your authorized school Google account ending with @school.edu or @eduhub.com."
      };
    }

    const timestampString = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const recordExistInClassIndex = foundClass.attendance.findIndex(att => att.studentId === currentUser.id);

    const newRecord: AttendanceRecord = {
      studentId: currentUser.id,
      studentName: currentUser.name,
      googleEmail: googleEmail,
      joinTime: timestampString,
      status: "Present" // Will parse duration when they leave or class ends
    };

    setLiveClasses((prev) => 
      prev.map((c) => {
        if (c.id === classId) {
          const attendanceList = [...c.attendance];
          if (recordExistInClassIndex >= 0) {
            attendanceList[recordExistInClassIndex] = {
              ...attendanceList[recordExistInClassIndex],
              googleEmail,
              joinTime: timestampString,
              status: "Present"
            };
          } else {
            attendanceList.push(newRecord);
          }
          return {
            ...c,
            status: "live", // Upgrade state to live dynamically if student joins
            attendance: attendanceList
          };
        }
        return c;
      })
    );

    triggerPushSimulation(
      "🟢 Google Intranet Auth verified",
      `Student Identity Secure: Joined sessions with verified school profile: ${googleEmail}`
    );

    return { success: true };
  };

  const leaveLiveClass = (classId: string, studentId: string) => {
    const timestampString = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    
    setLiveClasses((prev) => 
      prev.map((c) => {
        if (c.id === classId) {
          const updatedAttendance = c.attendance.map((att) => {
            if (att.studentId === studentId) {
              const joinHourStr = att.joinTime.split(":")[0];
              const joinMinStr = att.joinTime.split(":")[1]?.slice(0, 2);
              const joinTimeMins = parseInt(joinHourStr) * 60 + parseInt(joinMinStr || "0");
              
              const leaveHourStr = timestampString.split(":")[0];
              const leaveMinStr = timestampString.split(":")[1]?.slice(0, 2);
              const leaveTimeMins = parseInt(leaveHourStr) * 60 + parseInt(leaveMinStr || "0");
              
              let diff = Math.abs(leaveTimeMins - joinTimeMins);
              if (diff === 0 || isNaN(diff)) diff = Math.floor(Math.random() * 15) + 30; // 30-45 min fallback

              return {
                ...att,
                leaveTime: timestampString,
                durationMinutes: diff,
                status: diff > 40 ? "Present" : "Late" as "Present" | "Late" | "Absent"
              };
            }
            return att;
          });
          return {
            ...c,
            attendance: updatedAttendance
          };
        }
        return c;
      })
    );
  };

  const uploadRecording = (classId: string, recordingUrl: string, recNotes?: string, recAssignments?: string) => {
    setLiveClasses((prev) => 
      prev.map((c) => {
        if (c.id === classId) {
          // If students joined but didn't have a leaveTime, let's auto-generate leave info for completion
          const finalizedAttendance = c.attendance.map(att => {
            if (!att.leaveTime) {
              const dur = Math.floor(Math.random() * 15) + 35; // e.g. 35 to 50 mins
              const joinHour = parseInt(att.joinTime.split(":")[0]);
              const joinMin = parseInt(att.joinTime.split(":")[1]?.slice(0,2) || "0");
              let leaveMin = joinMin + dur;
              let leaveHour = joinHour;
              if (leaveMin >= 60) {
                leaveHour += 1;
                leaveMin -= 60;
              }
              const leaveStr = `${String(leaveHour).padStart(2, "0")}:${String(leaveMin).padStart(2, "0")} PM`;
              return {
                ...att,
                leaveTime: leaveStr,
                durationMinutes: dur,
                status: (dur >= 40 ? "Present" : "Late") as "Present" | "Late" | "Absent"
              };
            }
            return att;
          });

          return {
            ...c,
            status: "ended",
            recordingUrl,
            recordingNotes: recNotes || "",
            recordingAssignments: recAssignments || "",
            attendance: finalizedAttendance
          };
        }
        return c;
      })
    );

    triggerPushSimulation(
      "📹 Lecture Recording Published",
      "Replays and learning handouts archived in Class Recordings successfully."
    );
  };

  return (
    <AppContext.Provider value={{
      currentUser,
      users,
      subjects,
      notes,
      assignments,
      announcements,
      discussions,
      notifications,
      preferences,
      bookmarks,
      readAnnouncements,
      activePushNotification,
      
      // Messenger Redirection
      messengerTargetId,
      messengerPreFilledText,
      triggerMessengerRedirect,
      clearMessengerRedirect,
      
      // Custom Trackers
      submissions,
      tutorAttempts,
      addTutorAttempt,
      
      login,
      logout,
      signUp,
      resetPassword,
      verifyEmail,
      updateProfile,
      addNote,
      editNote,
      deleteNote,
      toggleBookmark,
      submitAssignment,
      gradeAssignment,
      submitAssignmentTracked,
      gradeAssignmentTracked,
      createAssignment,
      editAssignment,
      deleteAssignment,
      addAnnouncement,
      editAnnouncement,
      deleteAnnouncement,
      addReaction,
      markAnnouncementAsRead,
      addDiscussionPost,
      toggleLikeDiscussion,
      markNotificationAsRead,
      clearAllNotifications,
      addManualNotification,
      updatePreferences,
      triggerPushSimulation,
      
      // New outputs
      events,
      todos,
      exams,
      studySessions,
      flashcards,
      studyStreak,
      pomodoroTimeLeft,
      pomodoroIsRunning,
      studyGoals,
      
      addEvent,
      deleteEvent,
      addTodo,
      toggleTodo,
      deleteTodo,
      addStudySession,
      toggleStudySession,
      deleteStudySession,
      addExam,
      toggleExamChecklistItem,
      addExamChecklistItem,
      deleteExam,
      addFlashcard,
      reviewFlashcard,
      deleteFlashcard,
      incrementStreak,
      setPomodoroTimeLeft,
      setPomodoroIsRunning,
      logStudyTime,
      addStudyGoal,
      toggleStudyGoal,
      deleteStudyGoal,
      updateStudyGoalProgress,

      // Live Classes Addition
      liveClasses,
      createLiveClass,
      joinLiveClass,
      leaveLiveClass,
      uploadRecording
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useApp must be used inside an AppProvider context.");
  }
  return context;
};
