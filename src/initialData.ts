import { Subject, Note, Assignment, Announcement, DiscussionPost, Notification, User, CalendarEvent, TodoTask, Exam, StudySession, Flashcard } from "./types";

export const INITIAL_USERS: User[] = [
  {
    id: "student1",
    email: "student@eduhub.com",
    name: "Alex Johnson",
    role: "student",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop",
    arkId: "STU-10234",
    studentInfo: {
      email: "student@eduhub.com",
      phone: "+1 (555) 321-9876",
      address: "415 Pinecrest Blvd, Sector 7, Commonwealth",
      dob: "2010-02-14",
      grade: "Grade 11",
      division: "A",
      rollNumber: "EH-2026-089",
      attendance: 94.2,
      gpa: 3.84,
      parents: [
        {
          name: "Michael Johnson",
          email: "parent@eduhub.com",
          phone: "+1 (555) 438-9911",
          relation: "Father"
        }
      ],
      documents: [
        {
          id: "doc-1",
          name: "Academic_Consent_Form_2026.pdf",
          category: "Permission Slip",
          uploadedAt: "2026-01-10",
          size: "420 KB"
        },
        {
          id: "doc-2",
          name: "Term_1_Transcript_Official.pdf",
          category: "Report Card",
          uploadedAt: "2026-03-15",
          size: "1.2 MB"
        }
      ],
      communications: [
        {
          id: "com-1",
          date: "2026-05-14",
          teacherName: "Dr. Sarah Marcus",
          channel: "Portal Message",
          summary: "Discussed extra research ideas in mechanics of gravity. Alex is showing immense interest."
        },
        {
          id: "com-2",
          date: "2026-06-02",
          teacherName: "Dr. Sarah Marcus",
          channel: "Email",
          summary: "Reminded about upcoming laboratory worksheet submissions."
        }
      ],
      timeline: [
        {
          id: "tl-1",
          date: "2025-09-01",
          title: "Grade 11 Enrolled",
          description: "Alex enrolled into division A with AP focus tracks.",
          type: "enrollment"
        },
        {
          id: "tl-2",
          date: "2026-02-18",
          title: "Math Olympiad Recognition",
          description: "Earned 2nd runner up in inter-school mathematics conference.",
          type: "achievement"
        },
        {
          id: "tl-3",
          date: "2026-03-20",
          title: "First-Term Report Card Issued",
          description: "Achieved term GPA of 3.86. Excellent remarks.",
          type: "academic"
        },
        {
          id: "tl-4",
          date: "2026-05-10",
          title: "Brief Sickness Leave",
          description: "Reported absent due to medical flu. Sick note uploaded.",
          type: "attendance"
        }
      ]
    }
  },
  {
    id: "teacher1",
    email: "teacher@eduhub.com",
    name: "Dr. Sarah Marcus",
    role: "teacher",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200&auto=format&fit=crop",
    arkId: "TCH-00012",
    teacherInfo: {
      email: "teacher@eduhub.com",
      department: "Science Faculty",
      contactInfo: "s.marcus@eduhub.org",
      subjectsTaught: ["subj-phys", "subj-chem"]
    }
  },
  {
    id: "parent1",
    email: "parent@eduhub.com",
    name: "Michael Johnson",
    role: "parent",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop",
    arkId: "PAR-00451",
    parentInfo: {
      email: "parent@eduhub.com",
      childEmail: "student@eduhub.com",
      childName: "Alex Johnson",
      relation: "Father"
    }
  },
  {
    id: "admin1",
    email: "admin@eduhub.com",
    name: "Principal Arthur Pendelton",
    role: "admin",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=200&auto=format&fit=crop",
    arkId: "ADM-00001",
    adminInfo: {
      email: "admin@eduhub.com",
      department: "Main Administration Office",
      permissions: ["MANAGE_USERS", "BROADCAST_ALERTS", "CURRICULUM_SETUP"]
    }
  },
  {
    id: "driver1",
    email: "driver@eduhub.com",
    name: "Marcus Vance",
    role: "driver",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200&auto=format&fit=crop",
    arkId: "DRV-00104",
    driverInfo: {
      email: "driver@eduhub.com",
      busId: "bus-104",
      busNumber: "BUS-104",
      routeId: "route-north",
      licenseNumber: "CDL-CA-88421",
      phone: "+1 (650) 555-0148"
    }
  }
];

export const INITIAL_SUBJECTS: Subject[] = [
  {
    id: "subj-phys",
    name: "AP Physics: Mechanics",
    code: "PHY-301",
    grade: "Grade 11",
    color: "indigo",
    icon: "Atom",
    description: "Explore the laws of motion, force, gravitational fields, momentum, work, and energy."
  },
  {
    id: "subj-chem",
    name: "Organic Chemistry",
    code: "CHM-202",
    grade: "Grade 11",
    color: "emerald",
    icon: "FlaskConical",
    description: "Introduction to structure, bonding, synthesis, and thermodynamic behavior of carbon composites."
  },
  {
    id: "subj-math",
    name: "Advanced Calculus BC",
    code: "MTH-401",
    grade: "Grade 11",
    color: "purple",
    icon: "Calculator",
    description: "Master differential equations, polar coordinates, infinite series, Taylor polynomials, and integration."
  },
  {
    id: "subj-hist",
    name: "AP United States History",
    code: "HST-210",
    grade: "Grade 11",
    color: "amber",
    icon: "BookOpen",
    description: "Analyzing the cultural, social, political, and economic patterns shaping the Americas."
  },
  {
    id: "subj-lit",
    name: "World Literature Honors",
    code: "LIT-112",
    grade: "Grade 11",
    color: "rose",
    icon: "PenTool",
    description: "Analyzing classic prose, rhetoric, short drama, and philosophical letters across key historical periods."
  }
];

export const INITIAL_NOTES: Note[] = [
  {
    id: "note-1",
    title: "Thermodynamics & Thermal Equilibrium",
    description: "Complete study guide covering the Zeroth, First, and Second laws of thermodynamics with practice formulas.",
    fileType: "pdf",
    fileName: "Physics_Unit3_Thermodynamics.pdf",
    fileSize: "2.4 MB",
    grade: "Grade 11",
    subjectId: "subj-phys",
    chapter: "Chapter 5: Heat Transfer Mechanics",
    date: "2026-06-10",
    createdBy: "teacher1",
    createdByName: "Dr. Sarah Marcus",
    contentMarkdown: `## Unit 3: Thermodynamics & Heat Mechanics
Recommended Reading: Knight Physics, Ch 16-19.

### 1. The Laws of Thermodynamics
*   **Zeroth Law**: If systems A and B are in thermal equilibrium with system C, then they are in thermal equilibrium with each other. This establishes temperature ($T$) as a fundamental property.
*   **First Law**: Conservation of energy. $dU = dQ - dW$.
    *   $dU$: Change in internal energy.
    *   $dQ$: Heat added to the system.
    *   $dW$: Work done *by* the system.
*   **Second Law**: The total entropy ($S$) of an isolated system always increases over time. Heat flows spontaneously from higher temperature to lower temperature.

### 2. State Indicators & Gas Formulas
Ideal Gas Equation:  
$$P V = n R T$$  
Where $R = 8.314 \\text{ J/(mol K)}$.

### 3. Practice Exercises
1. Determine the work done by $2.0\\text{ mol}$ of helium gas expanding isothermally at $300\\text{ K}$ from $10\\text{L}$ to $30\\text{L}$.
   * *Formula*: $W = nRT \\ln(V_f / V_i)$
   * *Solution*: $W = 2.0 \\times 8.314 \\times 300 \\times \\ln(3) \\approx 5,480\\text{ J}$`
  },
  {
    id: "note-2",
    title: "Introduction to Alkenes & Catalyst Hydration",
    description: "Worksheet explaining mechanisms of electrophilic additions, Markovnikov's rule, and acid-catalyzed reactions.",
    fileType: "worksheet",
    fileName: "Alkenes_Reaction_Mechanisms.pdf",
    fileSize: "1.1 MB",
    grade: "Grade 11",
    subjectId: "subj-chem",
    chapter: "Chapter 4: Alkenes and Alkynes",
    date: "2026-06-12",
    createdBy: "teacher1",
    createdByName: "Dr. Sarah Marcus",
    contentMarkdown: `## Organic Chemistry: Hydration Mech of Alkenes

### Key Concepts

1. **Electrophilic Addition**:
   The electron-dense carbon-carbon double bond acts as a nucleophile, reacting with an electrophile.

2. **Markovnikov's Rule**:
   In additions of HX to unsymmetric alkenes, the hydrogen atom adds to the carbon atom with the greater number of hydrogen substituents, yielding the more stable carbocation intermediate (tertiary > secondary > primary).

### Reaction Process
- Step 1: Protonation of double bond to form carbocation (Rate-determining step).
- Step 2: Nucleophilic attack by water.
- Step 3: Deprotonation by safe solvent water molecule to form alcohol.

### Study Work assignments
- Draw structural formulas for the major organic products formed when 2-methyl-2-butene reacts with dilute aqueous $H_2SO_4$.`
  },
  {
    id: "note-3",
    title: "Infinite Sequences, Series, and Convergence Tests",
    description: "A lecture presentation covering the Integral, Ratio, Root, Comparison, and Alternating series tests.",
    fileType: "ppt",
    fileName: "Calculus_Unit_6_Series.pptx",
    fileSize: "6.8 MB",
    grade: "Grade 11",
    subjectId: "subj-math",
    chapter: "Chapter 8: Series & Convergence",
    date: "2026-06-08",
    createdBy: "teacher1",
    createdByName: "Dr. Sarah Marcus",
    contentMarkdown: `# Infinite Series Master Slides

### Slide 1: Defining Convergence
A series $\\sum a_n$ converges if its sequence of partial sums has a finite limit.

### Slide 2: Critical Convergence Tests
*   **Divergence Test**: If $\\lim a_n \\neq 0$, the series must diverge.
*   **Geometric Series**: $\\sum a r^n$ converges if $|r| < 1$, sum is $a / (1-r)$.
*   **Integral Test**: If $f(x)$ is positive, continuous, and decreasing, then $\\sum a_n$ and $\\int f(x)dx$ share convergence characteristics.
*   **Ratio Test**: Check $L = \\lim |a_{n+1} / a_n|$. Convergent if $L < 1$. Divergent if $L > 1$.

### Slide 3: Practice Formulas
Determine convergence for:
*   $\\sum_{n=1}^{\\infty} \\frac{3n}{5n^2 + 1}$ (Use limit comparison with harmonic series).`
  },
  {
    id: "note-4",
    title: "Post-WWI Isolationism & The Great Depression",
    description: "Detailed historical context summaries, critical primary documents, and essay prompts on the 1920s economic pivot.",
    fileType: "notes",
    fileName: "APUSH_1920s_Decade.txt",
    fileSize: "850 KB",
    grade: "Grade 11",
    subjectId: "subj-hist",
    chapter: "Chapter 22: Interwar Period",
    date: "2026-06-05",
    createdBy: "teacher1",
    createdByName: "Dr. Sarah Marcus",
    contentMarkdown: `## Historical Notes: The Roaring Twenties & Interwar Economy

### 1. Cultural & Political Shift
Following Woodrow Wilson's internationalism, the 1920 presidential election of Warren G. Harding marked a "Return to Normalcy" - high protective tariffs (Fordney-McCumber Tariff), strictly capped immigration limits, and isolationist diplomacy (Washington Naval Conference).

### 2. Seeds of the Great Depression
- Extreme wage inequalities across agricultural vs industry labor.
- Speculative stock behavior backed by unstable margin buying.
- High tariff barriers which choked international trading networks.

### 3. Key Vocabulary to Memorize
*   **Black Tuesday**: October 29, 1929.
*   **Hawley-Smoot Tariff (1930)**: Exacerbated global crisis by freezing international commerce.`
  },
  {
    id: "math-note-1",
    title: "Introduction to Derivatives & Limits",
    description: "Fundamental concept note on the rate of change and limit calculation tests.",
    fileType: "pdf",
    fileName: "Introduction.pdf",
    fileSize: "1.2 MB",
    grade: "Grade 11",
    subjectId: "subj-math",
    chapter: "Chapter 1",
    date: "2026-06-11",
    createdBy: "teacher1",
    createdByName: "Dr. Sarah Marcus",
    contentType: "notes",
    divisions: ["A", "B"],
    contentMarkdown: `## Chapter 1: Introduction to Calculus & Limits
    
Review basic functions and limits here. A limit describes the value a function approaches as its input approaches a target.`
  },
  {
    id: "math-note-2",
    title: "Limits Chapter Exercise Notes",
    description: "Sample problems, formula derivations, and step-by-step limits solutions sheet.",
    fileType: "pdf",
    fileName: "Exercise Notes.pdf",
    fileSize: "850 KB",
    grade: "Grade 11",
    subjectId: "subj-math",
    chapter: "Chapter 1",
    date: "2026-06-12",
    createdBy: "teacher1",
    createdByName: "Dr. Sarah Marcus",
    contentType: "notes",
    divisions: ["A"],
    contentMarkdown: `## Chapter 1 Practice Notes
    
These are the hand-solved exercise notes demonstrating epsilon-delta proofs and sandwhich theorems.`
  },
  {
    id: "math-note-3",
    title: "Linear Equations Mastery Outline",
    description: "Theory summary covering vector systems and equations standard outline.",
    fileType: "pdf",
    fileName: "Linear Equations.pdf",
    fileSize: "2.1 MB",
    grade: "Grade 11",
    subjectId: "subj-math",
    chapter: "Chapter 2",
    date: "2026-06-13",
    createdBy: "teacher1",
    createdByName: "Dr. Sarah Marcus",
    contentType: "notes",
    divisions: ["A"],
    contentMarkdown: `## Chapter 2: Linear Equations & Matrix Solutions
    
Study matrix algebra and operations on multi-variable linear networks.`
  },
  {
    id: "math-note-4",
    title: "Linear Equation Practice Problems",
    description: "Detailed challenge sheet on systems of linear inequalities and graphing.",
    fileType: "pdf",
    fileName: "Practice Problems.pdf",
    fileSize: "1.4 MB",
    grade: "Grade 11",
    subjectId: "subj-math",
    chapter: "Chapter 2",
    date: "2026-06-14",
    createdBy: "teacher1",
    createdByName: "Dr. Sarah Marcus",
    contentType: "notes",
    divisions: ["A", "C"],
    contentMarkdown: `## Practice Exercises: Systems of equations
    
Please verify convergence of row reductions and pivot states before handing in.`
  },
  {
    id: "math-note-5",
    title: "Coordinate Plane Graphs Notes",
    description: "Mastering graph sketching, intercept tracing, and gradient calculations.",
    fileType: "pdf",
    fileName: "Graphs Notes.pdf",
    fileSize: "1.7 MB",
    grade: "Grade 11",
    subjectId: "subj-math",
    chapter: "Chapter 3",
    date: "2026-06-15",
    createdBy: "teacher1",
    createdByName: "Dr. Sarah Marcus",
    contentType: "notes",
    divisions: ["A"],
    contentMarkdown: `## Chapter 3: Graph Coordinate Planes & Conics
    
Complete guides regarding plotting curves, finding slopes, and estimating asymptotic growth.`
  },
  {
    id: "math-note-6",
    title: "Graph Interpretation Handout Worksheet",
    description: "Coordinate geometries and parabola/hyperbola worksheet template.",
    fileType: "pdf",
    fileName: "Worksheet.pdf",
    fileSize: "1.1 MB",
    grade: "Grade 11",
    subjectId: "subj-math",
    chapter: "Chapter 3",
    date: "2026-06-15",
    createdBy: "teacher1",
    createdByName: "Dr. Sarah Marcus",
    contentType: "notes",
    divisions: ["A", "B", "C"],
    contentMarkdown: `## Chapter 3: Curvatures & Graph Geometry
    
Complete section 3.5 problems by tracking symmetry across the coordinate axes.`
  },
  {
    id: "math-qb-1",
    title: "Advanced Derivatives Challenge Bank",
    description: "Set of 50 comprehensive multiple-choice and free-response calculus questions.",
    fileType: "notes",
    fileName: "Calculus_MCQ_Bank_Ch1-3.pdf",
    fileSize: "2.9 MB",
    grade: "Grade 11",
    subjectId: "subj-math",
    chapter: "Chapter 2",
    date: "2026-06-14",
    createdBy: "teacher1",
    createdByName: "Dr. Sarah Marcus",
    contentType: "question_bank",
    divisions: ["A"]
  },
  {
    id: "math-pp-1",
    title: "State Championship Math Past Paper 2025",
    description: "Full exam with official scoring rubric and grading guidelines.",
    fileType: "pdf",
    fileName: "PastPaper_2025_BC_Calculus.pdf",
    fileSize: "3.4 MB",
    grade: "Grade 11",
    subjectId: "subj-math",
    chapter: "Chapter 3",
    date: "2026-06-10",
    createdBy: "teacher1",
    createdByName: "Dr. Sarah Marcus",
    contentType: "past_paper",
    divisions: ["A"]
  },
  {
    id: "math-vid-1",
    title: "Understanding Epsilon-Delta Limits Visual Tutorial",
    description: "Interactive animated explanation of limit definition and convergence proofs video.",
    fileType: "ppt",
    fileName: "Limits_Animated_Video_Clip.mp4",
    fileSize: "18.5 MB",
    grade: "Grade 11",
    subjectId: "subj-math",
    chapter: "Chapter 1",
    date: "2026-06-11",
    createdBy: "teacher1",
    createdByName: "Dr. Sarah Marcus",
    contentType: "video",
    divisions: []
  },
  {
    id: "math-res-1",
    title: "Syllabus Formulas, Rules, & Trig Substitutions Index",
    description: "Permanent cheat sheet with standard algebraic and differential equations cheat cards index.",
    fileType: "notes",
    fileName: "CheatSheet_BC_Formulas.pdf",
    fileSize: "420 KB",
    grade: "Grade 11",
    subjectId: "subj-math",
    chapter: "Chapter 1",
    date: "2026-06-05",
    createdBy: "teacher1",
    createdByName: "Dr. Sarah Marcus",
    contentType: "resource",
    divisions: []
  }
];

export const INITIAL_ASSIGNMENTS: Assignment[] = [
  {
    id: "assign-1",
    title: "Thermodynamics Problem Sheet",
    description: "Complete the questions on thermodynamic work, Carnot engines, and state properties in the uploaded PDF. Show all intermediate formulas for full credit.",
    dueDate: "2026-06-18",
    subjectId: "subj-phys",
    grade: "Grade 11",
    points: 50,
    submitted: false
  },
  {
    id: "assign-2",
    title: "Hydration Reaction Synthesis Essay",
    description: "Write a short synthesis detailing Markovnikov's carbocation stability and why hydration leads to rearrangements. Outline each intermediate state.",
    dueDate: "2026-06-21",
    subjectId: "subj-chem",
    grade: "Grade 11",
    points: 30,
    submitted: true,
    submissionText: "Submitted on June 12. Carbonation stability dictates that secondary/tertiary structures are favored over primary equivalents because of hyperconjugated electron distribution. In reactions involving 1,2-hydride or methyl shifts, the atom transfers to maximize stabilization.",
    gradeScore: "29/30",
    feedback: "Exceptional explanation, Alex. Your step-by-step structural visualization was perfect!"
  },
  {
    id: "assign-3",
    title: "Taylor Series Polynomial Approximations",
    description: "Solve problems 1-15 on Chapter 8 handout. Derive Taylor series expansions centered at a = 2.",
    dueDate: "2026-06-16",
    subjectId: "subj-math",
    grade: "Grade 11",
    points: 40,
    submitted: false
  }
];

export const INITIAL_ANNOUNCEMENTS: Announcement[] = [
  {
    id: "ann-1",
    title: "🎓 End of Term Examination Schedule Released",
    content: "The official examination board schedule has been published. Grade 11 exams will commence on June 22 and conclude on June 29. Make sure to download the exam guidelines booklet from the general resources repository. Study halls will remain open until 8:00 PM starting this Wednesday. Good luck to everyone with their preparation!",
    isPinned: true,
    isScheduled: false,
    createdBy: "admin1",
    createdByName: "Principal Arthur Pendelton",
    createdAt: "2026-06-13T09:12:00Z",
    reactions: {
      student1: "👍",
      parent1: "🙏"
    },
    readBy: ["student1", "parent1"]
  },
  {
    id: "ann-2",
    title: "⚡ Physics Lab Equipment Work: Bring Safety Goggles",
    content: "Tomorrow during the AP Physics double block, we will perform practical experiments containing hot water baths and light heating filaments. Each student is required to bring standard high-impact safety goggles and active-experiment notebooks. If you need clean safety wear, report to the lab assistant 10 minutes prior to class kickoff.",
    subjectId: "subj-phys",
    isPinned: false,
    isScheduled: false,
    attachmentName: "Lab_Safety_Checklist.pdf",
    attachmentType: "pdf",
    createdBy: "teacher1",
    createdByName: "Dr. Sarah Marcus",
    createdAt: "2026-06-14T08:30:00Z",
    reactions: {
      student1: "🔥"
    },
    readBy: ["student1"]
  },
  {
    id: "ann-3",
    title: "📝 Midterm Organic Chemistry Review Session",
    content: "To support all Grade 11 chemistry students, I will conduct an evening interactive Q&A livestream this Thursday at 5:00 PM over our chat console. Prepare 2 specific questions about resonance structures or IUPAC systematic naming protocols. Active attendees earn 5 extra credit participation marks.",
    subjectId: "subj-chem",
    isPinned: true,
    isScheduled: false,
    createdBy: "teacher1",
    createdByName: "Dr. Sarah Marcus",
    createdAt: "2026-06-12T14:40:00Z",
    reactions: {},
    readBy: []
  }
];

export const INITIAL_DISCUSSION_POSTS: DiscussionPost[] = [
  {
    id: "disc-1",
    subjectId: "subj-phys",
    authorId: "teacher1",
    authorName: "Dr. Sarah Marcus",
    authorRole: "teacher",
    authorAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200&auto=format&fit=crop",
    content: "Welcome to the Chapter 5 Physics discussion space! Use this public area to coordinate study groups and seek clarification on Thermodynamics exercises. Please avoid posting direct answer keys.",
    createdAt: "2026-06-10T10:00:00Z",
    likes: ["student1"]
  },
  {
    id: "disc-2",
    subjectId: "subj-phys",
    authorId: "student1",
    authorName: "Alex Johnson",
    authorRole: "student",
    authorAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop",
    content: "Hi Dr. Marcus, on Practice Question #1 under isothermal gas expansion, how do we evaluate the temperature changes in cycles where pressure peaks? Does thermal equilibrium occur instantaneously?",
    createdAt: "2026-06-11T16:22:00Z",
    likes: []
  },
  {
    id: "disc-3",
    subjectId: "subj-phys",
    authorId: "teacher1",
    authorName: "Dr. Sarah Marcus",
    authorRole: "teacher",
    authorAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200&auto=format&fit=crop",
    content: "Great question, Alex! For ideal 'isothermal' expansions, temperature by definition remains absolute constant because the thermal bath provides exact heat replacement to balance out expansion work. If the expansion changes rapidly (e.g., adiabatics), temperature changes immediately because no heat transfers.",
    createdAt: "2026-06-11T17:40:00Z",
    likes: ["student1"]
  }
];

export const INITIAL_NOTIFICATIONS: Notification[] = [
  {
    id: "notif-1",
    title: "New Note Uploaded in Advanced Calculus",
    content: "Mr. Marcus uploaded 'Taylor Series Expansion Basics' note in Chapter 8: Series & Convergence.",
    type: "note",
    isRead: false,
    createdAt: "2026-06-14T10:15:00Z"
  },
  {
    id: "notif-2",
    title: "Physics Homework Deadline Approaching",
    content: "Thermodynamics Problem Sheet is due in 4 days (June 18). Ensure you show work.",
    type: "assignment",
    isRead: false,
    createdAt: "2026-06-14T08:00:00Z",
    targetRole: "student"
  },
  {
    id: "notif-3",
    title: "End of Term Term Schedule Published",
    content: "Principal Arthur published testing arrangements beginning June 22. Exam guides are available.",
    type: "announcement",
    isRead: true,
    createdAt: "2026-06-13T09:15:00Z"
  }
];

export const INITIAL_EVENTS: CalendarEvent[] = [
  {
    id: "evt-1",
    title: "AP Physics Mechanics Exam",
    description: "Final written exam covering Laws of Motion and Thermodynamics. 3 hours long.",
    date: "2026-06-22",
    type: "exam",
    subjectId: "subj-phys",
    time: "09:00 AM",
    location: "Main Assembly Hall"
  },
  {
    id: "evt-2",
    title: "Organic Chemistry Semester Exam",
    description: "Comprehensive molecular mapping and reaction synthesis paper.",
    date: "2026-06-23",
    type: "exam",
    subjectId: "subj-chem",
    time: "01:00 PM",
    location: "Chemistry Lab A"
  },
  {
    id: "evt-3",
    title: "World War II Essay Due Date",
    description: "Deadline to hand in the 2,500-word interwar andisolationism analysis.",
    date: "2026-06-19",
    type: "assignment",
    subjectId: "subj-hist",
    time: "11:59 PM"
  },
  {
    id: "evt-4",
    title: "National Math Olympiad Competition",
    description: "Regional calculus and integration tournament matching local high schools.",
    date: "2026-06-17",
    type: "competition",
    subjectId: "subj-math",
    time: "10:00 AM",
    location: "State Technical College"
  },
  {
    id: "evt-5",
    title: "Term Evaluation Parent Meeting",
    description: "Discussing Grade 11 attendance and performance indicators.",
    date: "2020-06-20", // Since current dates are around June 14-20, let's use 2026-06-20
    type: "parent-meeting",
    time: "04:30 PM",
    location: "Virtual Meeting Room B"
  },
  {
    id: "evt-5-adjust",
    title: "Parent-Teacher Advisory",
    description: "Reviewing college prep guidelines and GPA tracking.",
    date: "2026-06-20",
    type: "parent-meeting",
    time: "04:30 PM",
    location: "Online Portal Link"
  },
  {
    id: "evt-6",
    title: "Summer Solstice Outing",
    description: "Annual varsity track and field tournament sports meet.",
    date: "2026-06-26",
    type: "sports",
    time: "08:00 AM",
    location: "Main Campus Field"
  },
  {
    id: "evt-7",
    title: "Summer Break begins!",
    description: "Campus closed for summer vacations.",
    date: "2026-06-30",
    type: "holiday"
  }
];

export const INITIAL_TODOS: TodoTask[] = [
  {
    id: "todo-1",
    title: "Draw chemical diagrams for alkene catalytic hydration",
    category: "homework",
    priority: "high",
    dueDate: "2026-06-16",
    done: false
  },
  {
    id: "todo-2",
    title: "Proofread and upload WW2 history essay outline",
    category: "school",
    priority: "medium",
    dueDate: "2026-06-18",
    done: true
  },
  {
    id: "todo-3",
    title: "Review calculus series convergence integration tests",
    category: "homework",
    priority: "high",
    dueDate: "2026-06-15",
    done: false
  },
  {
    id: "todo-4",
    title: "Purchase supplementary college physics guide book",
    category: "personal",
    priority: "low",
    dueDate: "2026-06-25",
    done: false
  }
];

export const INITIAL_EXAMS: Exam[] = [
  {
    id: "exm-1",
    title: "AP Physics Mechanics Exam",
    subjectId: "subj-phys",
    date: "2026-06-22",
    time: "09:00 AM",
    checklist: [
      { id: "chk-1-1", text: "Memorize Laws of Motion (Newtonian Mechanics)", done: true },
      { id: "chk-1-2", text: "Practice Isothermal expansion gas calculations", done: false },
      { id: "chk-1-3", text: "Review Carnot Engine thermodynamic limit theorem", done: false },
      { id: "chk-1-4", text: "Complete energy conservation handouts", done: true }
    ]
  },
  {
    id: "exm-2",
    title: "Organic Chemistry Final",
    subjectId: "subj-chem",
    date: "2026-06-23",
    time: "01:00 PM",
    checklist: [
      { id: "chk-2-1", text: "Revise IUPAC Alkene classification naming conventions", done: true },
      { id: "chk-2-2", text: "Rehearse Markovnikov acid-catalyzed hydration mechanism", done: false },
      { id: "chk-2-3", text: "Memorize stereocenter nomenclature", done: false }
    ]
  }
];

export const INITIAL_STUDY_SESSIONS: StudySession[] = [
  {
    id: "sess-1",
    title: "Thermodynamics Q&A Rehearsal",
    goal: "Review isothermal expand/compress cycle questions",
    subjectId: "subj-phys",
    date: "2026-06-14",
    durationMinutes: 45,
    completed: true
  },
  {
    id: "sess-2",
    title: "Series Convergence Tests Practise",
    goal: "Solve ratio tests and infinite alternating geometric items",
    subjectId: "subj-math",
    date: "2026-06-15",
    durationMinutes: 60,
    completed: false
  },
  {
    id: "sess-3",
    title: "Alkene hydration mapping marathon",
    goal: "Draft mechanisms for 2-methyl-2-butene reaction intermediates",
    subjectId: "subj-chem",
    date: "2026-06-16",
    durationMinutes: 30,
    completed: false
  }
];

export const INITIAL_FLASHCARDS: Flashcard[] = [
  {
    id: "fc-1",
    subjectId: "subj-phys",
    question: "What is Carnot's Theorem?",
    answer: "No engine operating between two heat reservoirs can be more efficient than a reversible Carnot engine operating between the same temperatures.",
    createdBy: "teacher1",
    createdByName: "Dr. Sarah Marcus",
    nextReviewDate: "2026-06-14",
    intervalDays: 1,
    easeFactor: 2.5
  },
  {
    id: "fc-2",
    subjectId: "subj-chem",
    question: "State Markovnikov's Rule.",
    answer: "In the addition of a protic acid HX to an asymmetric alkene, the acid hydrogen adds to the carbon atom with the greater number of hydrogen substituents.",
    createdBy: "teacher1",
    createdByName: "Dr. Sarah Marcus",
    nextReviewDate: "2026-06-14",
    intervalDays: 1,
    easeFactor: 2.5
  },
  {
    id: "fc-3",
    subjectId: "subj-hist",
    question: "What was Woodrow Wilson's core post-WWI foreign plan?",
    answer: "The 'Fourteen Points', centering on the creation of the League of Nations and national self-determination.",
    createdBy: "student1",
    createdByName: "Alex Johnson",
    nextReviewDate: "2026-06-15",
    intervalDays: 2,
    easeFactor: 2.5
  }
];

export const INITIAL_ERP_INVOICES = [
  {
    id: "inv-1",
    studentId: "student1",
    studentName: "Alex Johnson",
    category: "Tuition Fee" as const,
    amount: 1500,
    dueDate: "2026-06-30",
    issuedDate: "2026-06-01",
    status: "Unpaid" as const
  },
  {
    id: "inv-2",
    studentId: "student1",
    studentName: "Alex Johnson",
    category: "Lab Fee" as const,
    amount: 120,
    dueDate: "2026-06-15",
    issuedDate: "2026-06-01",
    status: "Paid" as const,
    paymentMethod: "Credit Card" as const,
    transactionId: "TXN-778912304",
    paidAt: "2026-06-10"
  },
  {
    id: "inv-3",
    studentId: "student1",
    studentName: "Alex Johnson",
    category: "Athletics Fee" as const,
    amount: 75,
    dueDate: "2026-05-15",
    issuedDate: "2026-05-01",
    status: "Paid" as const,
    paymentMethod: "Bank Transfer" as const,
    transactionId: "TXN-109283742",
    paidAt: "2026-05-12"
  },
  {
    id: "inv-4",
    studentId: "student1",
    studentName: "Alex Johnson",
    category: "Library Fee" as const,
    amount: 25,
    dueDate: "2026-04-10",
    issuedDate: "2026-04-01",
    status: "Paid" as const,
    paymentMethod: "Digital Wallet" as const,
    transactionId: "TXN-293847291",
    paidAt: "2026-04-05"
  },
  {
    id: "inv-5",
    studentId: "student_doe",
    studentName: "Michael Doe",
    category: "Tuition Fee" as const,
    amount: 1500,
    dueDate: "2026-05-30",
    issuedDate: "2026-05-01",
    status: "Overdue" as const
  }
];

export const INITIAL_ERP_TIMETABLE_SLOTS = [
  {
    id: "slot-1",
    subjectId: "subj-phys",
    subjectName: "AP Physics: Mechanics",
    teacherId: "teacher1",
    teacherName: "Dr. Sarah Marcus",
    dayOfWeek: "Monday" as const,
    timeSlot: "08:30 AM - 09:50 AM",
    room: "Lab Room 402",
    grade: "Grade 11",
    division: "A"
  },
  {
    id: "slot-2",
    subjectId: "subj-chem",
    subjectName: "Organic Chemistry",
    teacherId: "teacher1",
    teacherName: "Dr. Sarah Marcus",
    dayOfWeek: "Monday" as const,
    timeSlot: "10:10 AM - 11:30 AM",
    room: "Chem Hall B",
    grade: "Grade 11",
    division: "A"
  },
  {
    id: "slot-3",
    subjectId: "subj-math",
    subjectName: "Advanced Calculus BC",
    teacherId: "teacher1",
    teacherName: "Dr. Sarah Marcus",
    dayOfWeek: "Monday" as const,
    timeSlot: "12:30 PM - 01:50 PM",
    room: "Room 109",
    grade: "Grade 11",
    division: "A"
  },
  {
    id: "slot-4",
    subjectId: "subj-lit",
    subjectName: "World Literature Honors",
    teacherId: "teacher2",
    teacherName: "Prof. Arthur Pendelton",
    dayOfWeek: "Monday" as const,
    timeSlot: "02:10 PM - 03:30 PM",
    room: "Library West Wing",
    grade: "Grade 11",
    division: "A"
  },
  {
    id: "slot-5",
    subjectId: "subj-phys",
    subjectName: "AP Physics: Mechanics",
    teacherId: "teacher1",
    teacherName: "Dr. Sarah Marcus",
    dayOfWeek: "Wednesday" as const,
    timeSlot: "08:30 AM - 09:50 AM",
    room: "Lab Room 402",
    grade: "Grade 11",
    division: "A"
  },
  {
    id: "slot-6",
    subjectId: "subj-chem",
    subjectName: "Organic Chemistry",
    teacherId: "teacher1",
    teacherName: "Dr. Sarah Marcus",
    dayOfWeek: "Wednesday" as const,
    timeSlot: "10:10 AM - 11:30 AM",
    room: "Chem Hall B",
    grade: "Grade 11",
    division: "A"
  },
  {
    id: "slot-7",
    subjectId: "subj-math",
    subjectName: "Advanced Calculus BC",
    teacherId: "teacher1",
    teacherName: "Dr. Sarah Marcus",
    dayOfWeek: "Friday" as const,
    timeSlot: "12:30 PM - 01:50 PM",
    room: "Room 109",
    grade: "Grade 11",
    division: "A"
  },
  {
    id: "slot-8",
    subjectId: "subj-lit",
    subjectName: "World Literature Honors",
    teacherId: "teacher2",
    teacherName: "Prof. Arthur Pendelton",
    dayOfWeek: "Friday" as const,
    timeSlot: "02:10 PM - 03:30 PM",
    room: "Library West Wing",
    grade: "Grade 11",
    division: "A"
  }
];

export const INITIAL_ERP_PAYROLL = [
  {
    id: "pay-1",
    teacherId: "teacher1",
    teacherName: "Dr. Sarah Marcus",
    month: "May 2026",
    baseSalary: 4500,
    allowances: 350,
    deductions: 480,
    status: "Paid" as const,
    releasedAt: "2026-05-25",
    paidAt: "2026-05-28",
    transactionId: "TXN-PR-5520194"
  },
  {
    id: "pay-2",
    teacherId: "teacher1",
    teacherName: "Dr. Sarah Marcus",
    month: "June 2026",
    baseSalary: 4500,
    allowances: 350,
    deductions: 480,
    status: "Released" as const,
    releasedAt: "2026-06-15"
  },
  {
    id: "pay-3",
    teacherId: "teacher2",
    teacherName: "Prof. Arthur Pendelton",
    month: "June 2026",
    baseSalary: 5200,
    allowances: 500,
    deductions: 620,
    status: "Draft" as const
  }
];

export const INITIAL_ERP_REPORT_CARDS = [
  {
    id: "rc-1",
    studentId: "student1",
    studentName: "Alex Johnson",
    rollNumber: "EH-2026-001",
    grade: "Grade 11",
    division: "A",
    term: "Term 1" as const,
    cumulativeGPA: 3.82,
    remarks: "Alex has shown exceptional rigor in analytical reasoning, excelling in mathematical and scientific investigations.",
    status: "Published" as const,
    publishedAt: "2026-02-15",
    courses: [
      {
        subjectId: "subj-math",
        subjectName: "Advanced Calculus BC",
        subjectCode: "MTH-401",
        classTestsScore: 95,
        midtermScore: 92,
        finalExamScore: 96,
        weightedOverall: 95,
        letterGrade: "A+",
        gpaPoints: 4.0
      },
      {
        subjectId: "subj-phys",
        subjectName: "AP Physics: Mechanics",
        subjectCode: "PHY-301",
        classTestsScore: 88,
        midtermScore: 90,
        finalExamScore: 94,
        weightedOverall: 92,
        letterGrade: "A",
        gpaPoints: 3.9
      },
      {
        subjectId: "subj-chem",
        subjectName: "Organic Chemistry",
        subjectCode: "CHM-202",
        classTestsScore: 84,
        midtermScore: 88,
        finalExamScore: 85,
        weightedOverall: 86,
        letterGrade: "B+",
        gpaPoints: 3.5
      },
      {
        subjectId: "subj-lit",
        subjectName: "World Literature Honors",
        subjectCode: "LIT-112",
        classTestsScore: 92,
        midtermScore: 95,
        finalExamScore: 91,
        weightedOverall: 93,
        letterGrade: "A",
        gpaPoints: 3.9
      }
    ]
  }
];

export const INITIAL_BUS_ROUTES = [
  {
    id: "route-north",
    code: "RT-104",
    name: "North Corridor Express",
    color: "#4f46e5",
    direction: "Morning Pickup" as const,
    active: true,
    updatedAt: "2026-06-15T07:30:00Z",
    stops: [
      {
        id: "stop-n1",
        name: "Menlo Oak Transit Hub",
        address: "El Camino Real & Oak Grove Ave",
        lat: 37.4547,
        lng: -122.1817,
        scheduledTime: "07:20 AM",
        order: 1
      },
      {
        id: "stop-n2",
        name: "University Station Stop",
        address: "University Ave & Alma St",
        lat: 37.4435,
        lng: -122.1649,
        scheduledTime: "07:32 AM",
        order: 2
      },
      {
        id: "stop-n3",
        name: "Middlefield Commons",
        address: "Middlefield Rd & Addison Ave",
        lat: 37.4441,
        lng: -122.1489,
        scheduledTime: "07:44 AM",
        order: 3
      },
      {
        id: "stop-n4",
        name: "EduHub Main Campus Gate A",
        address: "Embarcadero Rd & El Camino Real",
        lat: 37.4377,
        lng: -122.1558,
        scheduledTime: "08:00 AM",
        order: 4
      }
    ]
  },
  {
    id: "route-south",
    code: "RT-208",
    name: "South Hills Shuttle",
    color: "#059669",
    direction: "Morning Pickup" as const,
    active: true,
    updatedAt: "2026-06-15T07:35:00Z",
    stops: [
      {
        id: "stop-s1",
        name: "Charleston Meadow Bay",
        address: "Charleston Rd & Middlefield Rd",
        lat: 37.4209,
        lng: -122.1213,
        scheduledTime: "07:25 AM",
        order: 1
      },
      {
        id: "stop-s2",
        name: "California Ave Plaza",
        address: "California Ave & Park Blvd",
        lat: 37.4292,
        lng: -122.1422,
        scheduledTime: "07:38 AM",
        order: 2
      },
      {
        id: "stop-s3",
        name: "Oregon Expressway Gate",
        address: "Oregon Expy & Waverley St",
        lat: 37.4337,
        lng: -122.1449,
        scheduledTime: "07:49 AM",
        order: 3
      },
      {
        id: "stop-s4",
        name: "EduHub Main Campus Gate B",
        address: "Embarcadero Rd & El Camino Real",
        lat: 37.4377,
        lng: -122.1558,
        scheduledTime: "08:02 AM",
        order: 4
      }
    ]
  },
  {
    id: "route-west",
    code: "RT-312",
    name: "West Ridge Athletic Loop",
    color: "#d97706",
    direction: "Afternoon Dismissal" as const,
    active: true,
    updatedAt: "2026-06-15T07:40:00Z",
    stops: [
      {
        id: "stop-w1",
        name: "EduHub Main Campus Gate A",
        address: "Embarcadero Rd & El Camino Real",
        lat: 37.4377,
        lng: -122.1558,
        scheduledTime: "03:35 PM",
        order: 1
      },
      {
        id: "stop-w2",
        name: "Arboretum Science Annex",
        address: "Galvez St & Arboretum Rd",
        lat: 37.4366,
        lng: -122.1643,
        scheduledTime: "03:45 PM",
        order: 2
      },
      {
        id: "stop-w3",
        name: "Sand Hill Junction",
        address: "Sand Hill Rd & Arboretum Rd",
        lat: 37.4423,
        lng: -122.1726,
        scheduledTime: "03:58 PM",
        order: 3
      },
      {
        id: "stop-w4",
        name: "Alameda Highlands Stop",
        address: "Santa Cruz Ave & Junipero Serra Blvd",
        lat: 37.4316,
        lng: -122.1897,
        scheduledTime: "04:12 PM",
        order: 4
      }
    ]
  }
];

export const INITIAL_BUS_VEHICLES = [
  {
    id: "bus-104",
    busNumber: "BUS-104",
    plateNumber: "EDU-4092",
    routeId: "route-north",
    driverName: "Marcus Vance",
    driverPhone: "+1 (650) 555-0148",
    attendantName: "Elena Morales",
    capacity: 42,
    onboardCount: 24,
    lat: 37.4438,
    lng: -122.1569,
    heading: 95,
    speedMph: 26,
    status: "En Route" as const,
    nextStopId: "stop-n3",
    etaMinutes: 4,
    lastUpdated: "2026-06-15T07:40:00Z"
  },
  {
    id: "bus-208",
    busNumber: "BUS-208",
    plateNumber: "EDU-8120",
    routeId: "route-south",
    driverName: "Diane Holloway",
    driverPhone: "+1 (650) 555-0192",
    attendantName: "Samuel Chen",
    capacity: 38,
    onboardCount: 19,
    lat: 37.4292,
    lng: -122.1422,
    heading: 330,
    speedMph: 18,
    status: "Approaching Stop" as const,
    nextStopId: "stop-s3",
    etaMinutes: 3,
    lastUpdated: "2026-06-15T07:40:00Z"
  },
  {
    id: "bus-312",
    busNumber: "BUS-312",
    plateNumber: "EDU-3315",
    routeId: "route-west",
    driverName: "Victor Alvarez",
    driverPhone: "+1 (650) 555-0164",
    attendantName: "Priya Nair",
    capacity: 40,
    onboardCount: 0,
    lat: 37.4377,
    lng: -122.1558,
    heading: 245,
    speedMph: 0,
    status: "At Campus Gate" as const,
    nextStopId: "stop-w2",
    etaMinutes: 10,
    lastUpdated: "2026-06-15T07:40:00Z"
  }
];

export const INITIAL_STUDENT_BUS_ASSIGNMENTS = [
  {
    id: "sba-student1",
    studentId: "student1",
    studentName: "Alex Johnson",
    grade: "Grade 11",
    division: "A",
    parentEmail: "parent@eduhub.com",
    routeId: "route-north",
    busId: "bus-104",
    stopId: "stop-n3",
    boardingStatus: "Waiting at Stop" as const,
    arrivalAlertEnabled: true,
    updatedAt: "2026-06-15T07:35:00Z"
  },
  {
    id: "sba-student_doe",
    studentId: "student_doe",
    studentName: "Michael Doe",
    grade: "Grade 11",
    division: "A",
    parentEmail: "parent.doe@eduhub.com",
    routeId: "route-south",
    busId: "bus-208",
    stopId: "stop-s2",
    boardingStatus: "Boarded" as const,
    arrivalAlertEnabled: true,
    updatedAt: "2026-06-15T07:38:00Z"
  },
  {
    id: "sba-student_maya",
    studentId: "student_maya",
    studentName: "Maya Patel",
    grade: "Grade 11",
    division: "A",
    parentEmail: "patel.family@eduhub.com",
    routeId: "route-north",
    busId: "bus-104",
    stopId: "stop-n1",
    boardingStatus: "Boarded" as const,
    arrivalAlertEnabled: true,
    updatedAt: "2026-06-15T07:25:00Z"
  },
  {
    id: "sba-student_liam",
    studentId: "student_liam",
    studentName: "Liam Chen",
    grade: "Grade 10",
    division: "B",
    parentEmail: "chen.family@eduhub.com",
    routeId: "route-north",
    busId: "bus-104",
    stopId: "stop-n2",
    boardingStatus: "Waiting at Stop" as const,
    arrivalAlertEnabled: true,
    updatedAt: "2026-06-15T07:31:00Z"
  },
  {
    id: "sba-student_sofia",
    studentId: "student_sofia",
    studentName: "Sofia Alvarez",
    grade: "Grade 12",
    division: "A",
    parentEmail: "alvarez.family@eduhub.com",
    routeId: "route-north",
    busId: "bus-104",
    stopId: "stop-n2",
    boardingStatus: "Waiting at Stop" as const,
    arrivalAlertEnabled: false,
    updatedAt: "2026-06-15T07:32:00Z"
  }
];

export const INITIAL_ROAD_BLOCK_REPORTS = [
  {
    id: "rb-sample-1",
    busId: "bus-208",
    busNumber: "BUS-208",
    routeId: "route-south",
    driverName: "Diane Holloway",
    reportedByUid: "driver-208",
    title: "Utility Trench Lane Closure",
    category: "Construction" as const,
    severity: "Moderate (Lane Closed)" as const,
    description: "Northbound right lane blocked near Oregon Expy & Waverley St; minor detour via Bryant St.",
    locationLabel: "Oregon Expy & Waverley St",
    lat: 37.4337,
    lng: -122.1449,
    status: "Active" as const,
    reportedAt: "2026-06-15T07:36:00Z"
  }
];




