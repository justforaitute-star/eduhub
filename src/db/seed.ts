import { count, eq } from 'drizzle-orm';
import { db } from './index.ts';
import {
  adminPermissions,
  announcements,
  assignments,
  auditLogs,
  buses,
  classNotes,
  drivers,
  notifications,
  parents,
  parentStudentLinks,
  passengerAttendance,
  profiles,
  routeStops,
  routes,
  schoolClasses,
  studentTransportAssignments,
  students,
  subjects,
  teacherClassAssignments,
  teachers,
} from './schema.ts';

let seedPromise: Promise<void> | null = null;

export async function ensureEduHubSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeed().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}

async function runSeed(): Promise<void> {
  const existing = await db.select({ total: count() }).from(profiles);
  if ((existing[0]?.total ?? 0) > 0) {
    return;
  }

  // 1. Seed School Classes
  const [cls8B1, cls8B2, cls8B3, cls9A1, cls11A] = await db
    .insert(schoolClasses)
    .values([
      { code: '8B1', grade: 'Grade 8', division: 'B1', academicYear: '2026-2027', capacity: 32 },
      { code: '8B2', grade: 'Grade 8', division: 'B2', academicYear: '2026-2027', capacity: 32 },
      { code: '8B3', grade: 'Grade 8', division: 'B3', academicYear: '2026-2027', capacity: 30 },
      { code: '9A1', grade: 'Grade 9', division: 'A1', academicYear: '2026-2027', capacity: 34 },
      { code: '11A', grade: 'Grade 11', division: 'A', academicYear: '2026-2027', capacity: 35 },
    ])
    .returning();

  // 2. Seed Subjects
  const [subjMath, subjPhys, subjChem, subjLit] = await db
    .insert(subjects)
    .values([
      { code: 'MTH-401', name: 'Advanced Calculus & Math', description: 'Functions, Limits & Integrals', color: 'purple' },
      { code: 'PHY-301', name: 'Physics', description: 'Classical Mechanics & Thermodynamics', color: 'indigo' },
      { code: 'CHM-202', name: 'Organic Chemistry', description: 'Hydrocarbons & Reactions', color: 'emerald' },
      { code: 'LIT-112', name: 'World Literature Honors', description: 'Global Classics & Rhetoric', color: 'rose' },
    ])
    .returning();

  // 3. Seed Profiles (5 Verified Core Roles + Sarah Marcus for Grade 8B3)
  const [adminProf, teacherProf, sarahProf, studentProf, parentProf, driverProf] = await db
    .insert(profiles)
    .values([
      {
        username: 'admin.pendelton',
        email: 'admin@eduhub.com',
        fullName: 'Principal Arthur Pendelton',
        phone: '+1 (650) 555-0100',
        role: 'admin',
        accountStatus: 'ACTIVE',
        arkId: 'ADM-00001',
      },
      {
        username: 'dr.vance',
        email: 'teacher@eduhub.com',
        fullName: 'Dr. Eleanor Vance',
        phone: '+1 (650) 555-0111',
        role: 'teacher',
        accountStatus: 'ACTIVE',
        arkId: 'TCH-00012',
      },
      {
        username: 'sarah.marcus',
        email: 'sarah.marcus@eduhub.com',
        fullName: 'Sarah Marcus',
        phone: '+1 (650) 555-0115',
        role: 'teacher',
        accountStatus: 'ACTIVE',
        arkId: 'TCH-00018',
      },
      {
        username: 'alex.johnson',
        email: 'student@eduhub.com',
        fullName: 'Alex Johnson',
        phone: '+1 (650) 555-0122',
        dateOfBirth: '2011-05-14',
        role: 'student',
        accountStatus: 'ACTIVE',
        arkId: 'STU-00101',
      },
      {
        username: 'david.johnson',
        email: 'parent@eduhub.com',
        fullName: 'David Johnson',
        phone: '+1 (650) 555-0133',
        role: 'parent',
        accountStatus: 'ACTIVE',
        arkId: 'PAR-00101',
      },
      {
        username: 'marcus.vance',
        email: 'driver@eduhub.com',
        fullName: 'Marcus Vance',
        phone: '+1 (650) 555-0148',
        role: 'driver',
        accountStatus: 'ACTIVE',
        arkId: 'DRV-00104',
      },
    ])
    .returning();

  await db.insert(adminPermissions).values({
    profileId: adminProf.id,
    adminLevel: 'SUPER_ADMIN',
    department: 'Executive School Board',
    assignedClassIds: [],
    canApproveRegistrations: true,
    canManageTransport: true,
    canManageAcademics: true,
  });

  const [eleanorTeacher, sarahTeacher] = await db
    .insert(teachers)
    .values([
      {
        profileId: teacherProf.id,
        employeeId: 'EMP-TCH-102',
        specialization: 'Mathematics',
        department: 'STEM Faculty',
      },
      {
        profileId: sarahProf.id,
        employeeId: 'EMP-TCH-108',
        specialization: 'Physics',
        department: 'Physical Sciences',
      },
    ])
    .returning();

  // Assign Sarah Marcus as Physics Class Teacher of Grade 8B3, Eleanor to 11A & 8B1
  await db.insert(teacherClassAssignments).values([
    { teacherId: sarahTeacher.id, classId: cls8B3.id, subjectId: subjPhys.id, isClassTeacher: true },
    { teacherId: eleanorTeacher.id, classId: cls11A.id, subjectId: subjMath.id, isClassTeacher: true },
    { teacherId: eleanorTeacher.id, classId: cls8B1.id, subjectId: subjMath.id, isClassTeacher: true },
    { teacherId: eleanorTeacher.id, classId: cls8B2.id, subjectId: subjChem.id, isClassTeacher: true },
    { teacherId: sarahTeacher.id, classId: cls9A1.id, subjectId: subjLit.id, isClassTeacher: true },
  ]);

  await db
    .update(schoolClasses)
    .set({ classTeacherId: sarahTeacher.id })
    .where(eq(schoolClasses.id, cls8B3.id));
  await db
    .update(schoolClasses)
    .set({ classTeacherId: eleanorTeacher.id })
    .where(eq(schoolClasses.id, cls11A.id));

  const [alexStudent] = await db
    .insert(students)
    .values({
      profileId: studentProf.id,
      rollNumber: 'EH-2026-001',
      classId: cls8B3.id,
      grade: 'Grade 8',
      division: 'B3',
      guardianContact: '+1 (650) 555-0133',
      gpa: 3.85,
      attendanceRate: 97,
    })
    .returning();

  const [davidParent] = await db
    .insert(parents)
    .values({
      profileId: parentProf.id,
      relationship: 'Father',
    })
    .returning();

  await db.insert(parentStudentLinks).values({
    parentId: davidParent.id,
    studentId: alexStudent.id,
    relationship: 'Father',
    status: 'APPROVED',
    verifiedBy: adminProf.id,
    verifiedAt: new Date(),
  });

  // 4. Transport Infrastructure
  const [driverRec] = await db
    .insert(drivers)
    .values({
      profileId: driverProf.id,
      employeeId: 'EMP-DRV-104',
      licenseNumber: 'CDL-CA-88421',
      licenseExpiry: '2029-08-31',
      emergencyContact: '+1 (650) 555-0199',
    })
    .returning();

  const [routeNorth] = await db
    .insert(routes)
    .values({
      code: 'RT-104',
      name: 'North Corridor Express',
      direction: 'Morning Pickup',
      color: '#4f46e5',
      active: true,
    })
    .returning();

  const stops = await db
    .insert(routeStops)
    .values([
      {
        routeId: routeNorth.id,
        name: 'Menlo Oak Transit Hub',
        address: 'El Camino Real & Oak Grove Ave',
        lat: 37.4547,
        lng: -122.1817,
        scheduledTime: '07:20 AM',
        stopOrder: 1,
      },
      {
        routeId: routeNorth.id,
        name: 'University Ave & Middlefield',
        address: 'Middlefield Rd & University Ave',
        lat: 37.4485,
        lng: -122.1542,
        scheduledTime: '07:32 AM',
        stopOrder: 2,
      },
      {
        routeId: routeNorth.id,
        name: 'EduHub North Campus Gate',
        address: 'Main Campus Bus Loop',
        lat: 37.4377,
        lng: -122.1558,
        scheduledTime: '07:50 AM',
        stopOrder: 3,
      },
    ])
    .returning();

  const [bus104] = await db
    .insert(buses)
    .values({
      busNumber: 'BUS-104',
      plateNumber: 'EDU-8842',
      capacity: 42,
      driverId: driverRec.id,
      routeId: routeNorth.id,
      status: 'Parked',
      currentLat: 37.4547,
      currentLng: -122.1817,
      heading: 120,
      speedMph: 0,
    })
    .returning();

  await db.insert(studentTransportAssignments).values({
    studentId: alexStudent.id,
    busId: bus104.id,
    routeId: routeNorth.id,
    pickupStopId: stops[1]?.id ?? stops[0].id,
    dropoffStopId: stops[2]?.id ?? stops[0].id,
    arrivalAlertEnabled: true,
  });

  await db.insert(passengerAttendance).values({
    studentId: alexStudent.id,
    stopId: stops[1]?.id ?? stops[0].id,
    status: 'Waiting at Stop',
    markedBy: driverProf.id,
  });

  // 5. Initial Academic Assignments, Notes, Announcements & Notifications
  await db.insert(assignments).values({
    title: 'Kinematics Lab Report: Projectile Motion',
    description: 'Analyze horizontal vs vertical acceleration components using lab telemetry.',
    subjectId: subjPhys.id,
    classId: cls8B3.id,
    teacherId: sarahTeacher.id,
    dueDate: '2026-12-24',
    allowSubmissions: true,
  });

  await db.insert(classNotes).values({
    title: 'Newton’s Laws & Friction Vectors',
    content: 'Review free-body diagram decomposition and static vs kinetic friction coefficients.',
    subjectId: subjPhys.id,
    classId: cls8B3.id,
    teacherId: sarahTeacher.id,
    visibleToParents: true,
  });

  await db.insert(announcements).values({
    title: 'Welcome to EduHub Relational School Ecosystem',
    content: 'Registration verification, live driver GPS trip dispatch, and parent-student linking are active.',
    targetRole: 'ALL',
    authorId: adminProf.id,
    isPinned: true,
  });

  await db.insert(notifications).values({
    recipientId: studentProf.id,
    type: 'ACADEMIC',
    title: 'Physics Class Assigned',
    message: 'You are enrolled in Grade 8B3 with class teacher Sarah Marcus.',
  });

  await db.insert(auditLogs).values({
    actorId: adminProf.id,
    actorRole: 'admin',
    action: 'SYSTEM_SEED',
    targetType: 'database',
    details: { classes: 5, subjects: 4, profiles: 6 },
  });
}
