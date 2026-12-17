import {
  boolean,
  doublePrecision,
  integer,
  jsonb,
  pgTable,
  real,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';

// 1. Identity & Access
export const profiles = pgTable('profiles', {
  id: uuid('id').defaultRandom().primaryKey(),
  uid: text('uid').unique(), // Firebase Auth UID (null until first verified sign-in or provisioning)
  username: text('username').notNull().unique(),
  email: text('email').notNull(),
  fullName: text('full_name').notNull(),
  phone: text('phone').default(''),
  nationalId: text('national_id').default(''),
  dateOfBirth: text('date_of_birth').default(''),
  avatarUrl: text('avatar_url').default(''),
  role: text('role').notNull(), // 'student' | 'teacher' | 'parent' | 'admin' | 'driver'
  accountStatus: text('account_status').notNull().default('PENDING'), // 'PENDING' | 'UNDER_REVIEW' | 'CHANGES_REQUESTED' | 'ACTIVE' | 'REJECTED' | 'SUSPENDED'
  arkId: text('ark_id').notNull().unique(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const adminPermissions = pgTable('admin_permissions', {
  id: uuid('id').defaultRandom().primaryKey(),
  profileId: uuid('profile_id')
    .references(() => profiles.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  adminLevel: text('admin_level').notNull().default('ACADEMIC_ADMIN'), // 'SUPER_ADMIN' | 'ACADEMIC_ADMIN' | 'CLASS_ADMIN' | 'TRANSPORT_ADMIN'
  department: text('department').default('Administration'),
  assignedClassIds: jsonb('assigned_class_ids').$type<string[]>().default([]).notNull(),
  canApproveRegistrations: boolean('can_approve_registrations').default(true).notNull(),
  canManageTransport: boolean('can_manage_transport').default(true).notNull(),
  canManageAcademics: boolean('can_manage_academics').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 2. Academic Structure
export const schoolClasses = pgTable('school_classes', {
  id: uuid('id').defaultRandom().primaryKey(),
  code: text('code').notNull().unique(), // e.g., '8B3', '11A1'
  grade: text('grade').notNull(), // e.g., 'Grade 8', 'Grade 11'
  division: text('division').notNull(), // e.g., 'B3', 'A1'
  academicYear: text('academic_year').notNull().default('2026-2027'),
  capacity: integer('capacity').notNull().default(35),
  classTeacherId: uuid('class_teacher_id'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const subjects = pgTable('subjects', {
  id: uuid('id').defaultRandom().primaryKey(),
  code: text('code').notNull().unique(),
  name: text('name').notNull(),
  description: text('description').default(''),
  color: text('color').default('indigo').notNull(),
});

export const teachers = pgTable('teachers', {
  id: uuid('id').defaultRandom().primaryKey(),
  profileId: uuid('profile_id')
    .references(() => profiles.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  employeeId: text('employee_id').default(''),
  specialization: text('specialization').default(''),
  department: text('department').default('Core Faculty'),
});

export const teacherClassAssignments = pgTable('teacher_class_assignments', {
  id: uuid('id').defaultRandom().primaryKey(),
  teacherId: uuid('teacher_id')
    .references(() => teachers.id, { onDelete: 'cascade' })
    .notNull(),
  classId: uuid('class_id')
    .references(() => schoolClasses.id, { onDelete: 'cascade' })
    .notNull(),
  subjectId: uuid('subject_id')
    .references(() => subjects.id, { onDelete: 'cascade' })
    .notNull(),
  isClassTeacher: boolean('is_class_teacher').default(false).notNull(),
});

export const students = pgTable('students', {
  id: uuid('id').defaultRandom().primaryKey(),
  profileId: uuid('profile_id')
    .references(() => profiles.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  rollNumber: text('roll_number').default(''),
  classId: uuid('class_id').references(() => schoolClasses.id, { onDelete: 'set null' }),
  grade: text('grade').default('Grade 8'),
  division: text('division').default('B3'),
  guardianContact: text('guardian_contact').default(''),
  gpa: real('gpa').default(3.8).notNull(),
  attendanceRate: real('attendance_rate').default(96).notNull(),
});

export const parents = pgTable('parents', {
  id: uuid('id').defaultRandom().primaryKey(),
  profileId: uuid('profile_id')
    .references(() => profiles.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  relationship: text('relationship').default('Parent').notNull(),
});

export const parentStudentLinks = pgTable('parent_student_links', {
  id: uuid('id').defaultRandom().primaryKey(),
  parentId: uuid('parent_id')
    .references(() => parents.id, { onDelete: 'cascade' })
    .notNull(),
  studentId: uuid('student_id')
    .references(() => students.id, { onDelete: 'cascade' })
    .notNull(),
  relationship: text('relationship').notNull().default('Guardian'),
  status: text('status').notNull().default('PENDING'), // 'PENDING' | 'APPROVED' | 'REJECTED'
  verifiedBy: uuid('verified_by').references(() => profiles.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  verifiedAt: timestamp('verified_at'),
});

// 3. Registration & Approval Center
export const registrationApplications = pgTable('registration_applications', {
  id: uuid('id').defaultRandom().primaryKey(),
  referenceCode: text('reference_code').notNull().unique(),
  profileId: uuid('profile_id')
    .references(() => profiles.id, { onDelete: 'cascade' })
    .notNull(),
  requestedRole: text('requested_role').notNull(),
  requestedClassId: uuid('requested_class_id').references(() => schoolClasses.id, { onDelete: 'set null' }),
  requestedTeacherId: uuid('requested_teacher_id').references(() => teachers.id, { onDelete: 'set null' }),
  status: text('status').notNull().default('PENDING'), // 'PENDING' | 'UNDER_REVIEW' | 'CHANGES_REQUESTED' | 'APPROVED' | 'REJECTED'
  payload: jsonb('payload').$type<Record<string, unknown>>().default({}).notNull(),
  reviewNotes: text('review_notes').default(''),
  assignedAdminId: uuid('assigned_admin_id').references(() => profiles.id, { onDelete: 'set null' }),
  reviewedBy: uuid('reviewed_by').references(() => profiles.id, { onDelete: 'set null' }),
  version: integer('version').notNull().default(1),
  submittedAt: timestamp('submitted_at').defaultNow().notNull(),
  reviewedAt: timestamp('reviewed_at'),
});

// 4. Learning, Notes, Announcements & Attendance
export const assignments = pgTable('assignments', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: text('title').notNull(),
  description: text('description').default(''),
  subjectId: uuid('subject_id').references(() => subjects.id, { onDelete: 'set null' }),
  classId: uuid('class_id').references(() => schoolClasses.id, { onDelete: 'set null' }),
  teacherId: uuid('teacher_id').references(() => teachers.id, { onDelete: 'set null' }),
  dueDate: text('due_date').notNull(),
  allowSubmissions: boolean('allow_submissions').default(true).notNull(),
  attachmentUrl: text('attachment_url').default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const assignmentSubmissions = pgTable('assignment_submissions', {
  id: uuid('id').defaultRandom().primaryKey(),
  assignmentId: uuid('assignment_id')
    .references(() => assignments.id, { onDelete: 'cascade' })
    .notNull(),
  studentId: uuid('student_id')
    .references(() => students.id, { onDelete: 'cascade' })
    .notNull(),
  submissionText: text('submission_text').default(''),
  attachmentUrl: text('attachment_url').default(''),
  status: text('status').notNull().default('SUBMITTED'), // 'NEW' | 'IN_PROGRESS' | 'SUBMITTED' | 'REVIEWED' | 'OVERDUE'
  gradeScore: text('grade_score').default(''),
  feedback: text('feedback').default(''),
  submittedAt: timestamp('submitted_at').defaultNow().notNull(),
  reviewedAt: timestamp('reviewed_at'),
});

export const classNotes = pgTable('class_notes', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: text('title').notNull(),
  content: text('content').notNull(),
  subjectId: uuid('subject_id').references(() => subjects.id, { onDelete: 'set null' }),
  classId: uuid('class_id').references(() => schoolClasses.id, { onDelete: 'set null' }),
  teacherId: uuid('teacher_id').references(() => teachers.id, { onDelete: 'set null' }),
  attachmentUrl: text('attachment_url').default(''),
  visibleToParents: boolean('visible_to_parents').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const announcements = pgTable('announcements', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: text('title').notNull(),
  content: text('content').notNull(),
  targetRole: text('target_role').default('ALL').notNull(),
  classId: uuid('class_id').references(() => schoolClasses.id, { onDelete: 'set null' }),
  authorId: uuid('author_id').references(() => profiles.id, { onDelete: 'set null' }),
  isPinned: boolean('is_pinned').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const studentAttendance = pgTable('student_attendance', {
  id: uuid('id').defaultRandom().primaryKey(),
  studentId: uuid('student_id')
    .references(() => students.id, { onDelete: 'cascade' })
    .notNull(),
  classId: uuid('class_id').references(() => schoolClasses.id, { onDelete: 'set null' }),
  date: text('date').notNull(),
  status: text('status').notNull().default('PRESENT'), // 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED'
  markedBy: uuid('marked_by').references(() => profiles.id, { onDelete: 'set null' }),
  remarks: text('remarks').default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 5. Transport, Driver Trips & Live GPS
export const drivers = pgTable('drivers', {
  id: uuid('id').defaultRandom().primaryKey(),
  profileId: uuid('profile_id')
    .references(() => profiles.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  employeeId: text('employee_id').default(''),
  licenseNumber: text('license_number').notNull(),
  licenseExpiry: text('license_expiry').default(''),
  licenseDocumentUrl: text('license_document_url').default(''),
  emergencyContact: text('emergency_contact').default(''),
});

export const routes = pgTable('routes', {
  id: uuid('id').defaultRandom().primaryKey(),
  code: text('code').notNull().unique(),
  name: text('name').notNull(),
  direction: text('direction').notNull().default('Morning Pickup'),
  color: text('color').notNull().default('#4f46e5'),
  active: boolean('active').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const routeStops = pgTable('route_stops', {
  id: uuid('id').defaultRandom().primaryKey(),
  routeId: uuid('route_id')
    .references(() => routes.id, { onDelete: 'cascade' })
    .notNull(),
  name: text('name').notNull(),
  address: text('address').notNull(),
  lat: doublePrecision('lat').notNull(),
  lng: doublePrecision('lng').notNull(),
  scheduledTime: text('scheduled_time').notNull(),
  stopOrder: integer('stop_order').notNull(),
});

export const buses = pgTable('buses', {
  id: uuid('id').defaultRandom().primaryKey(),
  busNumber: text('bus_number').notNull().unique(),
  plateNumber: text('plate_number').notNull(),
  capacity: integer('capacity').notNull().default(40),
  driverId: uuid('driver_id').references(() => drivers.id, { onDelete: 'set null' }),
  routeId: uuid('route_id').references(() => routes.id, { onDelete: 'set null' }),
  status: text('status').notNull().default('Parked'), // 'Parked' | 'En Route' | 'Approaching Stop' | 'Delayed' | 'At Campus Gate'
  currentLat: doublePrecision('current_lat').default(37.4419),
  currentLng: doublePrecision('current_lng').default(-122.143),
  heading: integer('heading').default(0).notNull(),
  speedMph: integer('speed_mph').default(0).notNull(),
  lastUpdated: timestamp('last_updated').defaultNow().notNull(),
});

export const studentTransportAssignments = pgTable('student_transport_assignments', {
  id: uuid('id').defaultRandom().primaryKey(),
  studentId: uuid('student_id')
    .references(() => students.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  busId: uuid('bus_id').references(() => buses.id, { onDelete: 'set null' }),
  routeId: uuid('route_id').references(() => routes.id, { onDelete: 'set null' }),
  pickupStopId: uuid('pickup_stop_id').references(() => routeStops.id, { onDelete: 'set null' }),
  dropoffStopId: uuid('dropoff_stop_id').references(() => routeStops.id, { onDelete: 'set null' }),
  arrivalAlertEnabled: boolean('arrival_alert_enabled').default(true).notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const trips = pgTable('trips', {
  id: uuid('id').defaultRandom().primaryKey(),
  busId: uuid('bus_id')
    .references(() => buses.id, { onDelete: 'cascade' })
    .notNull(),
  driverId: uuid('driver_id')
    .references(() => drivers.id, { onDelete: 'cascade' })
    .notNull(),
  routeId: uuid('route_id')
    .references(() => routes.id, { onDelete: 'cascade' })
    .notNull(),
  status: text('status').notNull().default('EN_ROUTE'), // 'EN_ROUTE' | 'COMPLETED' | 'CANCELLED'
  startedAt: timestamp('started_at').defaultNow().notNull(),
  endedAt: timestamp('ended_at'),
  lastLat: doublePrecision('last_lat'),
  lastLng: doublePrecision('last_lng'),
  lastLocationAt: timestamp('last_location_at'),
});

export const tripLocations = pgTable('trip_locations', {
  id: uuid('id').defaultRandom().primaryKey(),
  tripId: uuid('trip_id')
    .references(() => trips.id, { onDelete: 'cascade' })
    .notNull(),
  lat: doublePrecision('lat').notNull(),
  lng: doublePrecision('lng').notNull(),
  accuracy: real('accuracy'),
  speedMph: real('speed_mph'),
  recordedAt: timestamp('recorded_at').defaultNow().notNull(),
});

export const passengerAttendance = pgTable('passenger_attendance', {
  id: uuid('id').defaultRandom().primaryKey(),
  tripId: uuid('trip_id').references(() => trips.id, { onDelete: 'cascade' }),
  studentId: uuid('student_id')
    .references(() => students.id, { onDelete: 'cascade' })
    .notNull(),
  stopId: uuid('stop_id').references(() => routeStops.id, { onDelete: 'set null' }),
  status: text('status').notNull().default('Waiting at Stop'), // 'Waiting at Stop' | 'Boarded' | 'Dropped Off' | 'Absent Today'
  markedBy: uuid('marked_by').references(() => profiles.id, { onDelete: 'set null' }),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const roadblockReports = pgTable('roadblock_reports', {
  id: uuid('id').defaultRandom().primaryKey(),
  busId: uuid('bus_id').references(() => buses.id, { onDelete: 'set null' }),
  routeId: uuid('route_id').references(() => routes.id, { onDelete: 'set null' }),
  tripId: uuid('trip_id').references(() => trips.id, { onDelete: 'set null' }),
  reportedBy: uuid('reported_by')
    .references(() => profiles.id, { onDelete: 'cascade' })
    .notNull(),
  title: text('title').notNull(),
  category: text('category').notNull(),
  severity: text('severity').notNull(),
  description: text('description').default(''),
  locationLabel: text('location_label').notNull(),
  lat: doublePrecision('lat').notNull(),
  lng: doublePrecision('lng').notNull(),
  status: text('status').notNull().default('Active'),
  reportedAt: timestamp('reported_at').defaultNow().notNull(),
  resolvedAt: timestamp('resolved_at'),
});

// 6. Notifications & Security Audit Logs
export const notifications = pgTable('notifications', {
  id: uuid('id').defaultRandom().primaryKey(),
  recipientId: uuid('recipient_id')
    .references(() => profiles.id, { onDelete: 'cascade' })
    .notNull(),
  type: text('type').notNull(),
  title: text('title').notNull(),
  message: text('message').notNull(),
  relatedId: text('related_id'),
  isRead: boolean('is_read').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const auditLogs = pgTable('audit_logs', {
  id: uuid('id').defaultRandom().primaryKey(),
  actorId: uuid('actor_id').references(() => profiles.id, { onDelete: 'set null' }),
  actorRole: text('actor_role').default('system'),
  action: text('action').notNull(),
  targetType: text('target_type').notNull(),
  targetId: text('target_id'),
  details: jsonb('details').$type<Record<string, unknown>>().default({}).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
