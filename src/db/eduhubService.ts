import { and, count, desc, eq, ilike, or, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  adminPermissions,
  announcements,
  assignments,
  assignmentSubmissions,
  auditLogs,
  buses,
  classNotes,
  drivers,
  notifications,
  parents,
  parentStudentLinks,
  passengerAttendance,
  profiles,
  registrationApplications,
  roadblockReports,
  routes,
  routeStops,
  schoolClasses,
  studentAttendance,
  students,
  studentTransportAssignments,
  subjects,
  teacherClassAssignments,
  teachers,
  tripLocations,
  trips,
} from './schema.ts';
import { ensureEduHubSeeded } from './seed.ts';

type EventSubscriber = (event: { type: string; payload: unknown; timestamp: string }) => void;
const subscribers = new Set<EventSubscriber>();

export function subscribeEcosystemEvents(fn: EventSubscriber): () => void {
  subscribers.add(fn);
  return () => subscribers.delete(fn);
}

export function broadcastEcosystemEvent(type: string, payload: unknown): void {
  const evt = { type, payload, timestamp: new Date().toISOString() };
  for (const fn of subscribers) {
    try {
      fn(evt);
    } catch (_) {}
  }
}

export async function logAudit(params: {
  actorId?: string | null;
  actorRole?: string;
  action: string;
  targetType: string;
  targetId?: string | null;
  details?: Record<string, unknown>;
}) {
  try {
    await db.insert(auditLogs).values({
      actorId: params.actorId ?? null,
      actorRole: params.actorRole ?? 'system',
      action: params.action,
      targetType: params.targetType,
      targetId: params.targetId ?? null,
      details: params.details ?? {},
    });
  } catch (err) {
    console.error('Audit log insert failed:', err);
  }
}

export async function createNotification(params: {
  recipientId: string;
  type: string;
  title: string;
  message: string;
  relatedId?: string;
}) {
  try {
    const [created] = await db
      .insert(notifications)
      .values({
        recipientId: params.recipientId,
        type: params.type,
        title: params.title,
        message: params.message,
        relatedId: params.relatedId ?? null,
      })
      .returning();
    broadcastEcosystemEvent('NOTIFICATION_CREATED', created);
    return created;
  } catch (err) {
    console.error('Failed to insert notification:', err);
    return null;
  }
}

export async function notifyAdmins(type: string, title: string, message: string, relatedId?: string) {
  const adminRows = await db
    .select({ id: profiles.id })
    .from(profiles)
    .where(and(eq(profiles.role, 'admin'), eq(profiles.accountStatus, 'ACTIVE')));
  await Promise.all(
    adminRows.map((a) =>
      createNotification({ recipientId: a.id, type, title, message, relatedId })
    )
  );
}

export async function getPublicCatalog() {
  await ensureEduHubSeeded();
  const [classRows, subjectRows, teacherRows, assignmentRows, routeRows] = await Promise.all([
    db.select().from(schoolClasses).orderBy(schoolClasses.code),
    db.select().from(subjects).orderBy(subjects.name),
    db
      .select({
        teacherId: teachers.id,
        profileId: profiles.id,
        fullName: profiles.fullName,
        specialization: teachers.specialization,
        department: teachers.department,
        accountStatus: profiles.accountStatus,
      })
      .from(teachers)
      .innerJoin(profiles, eq(teachers.profileId, profiles.id)),
    db.select().from(teacherClassAssignments),
    db.select().from(routes).where(eq(routes.active, true)),
  ]);

  const activeTeachers = teacherRows.filter((t) => t.accountStatus === 'ACTIVE');
  return {
    classes: classRows,
    subjects: subjectRows,
    teachers: activeTeachers,
    teacherClassAssignments: assignmentRows,
    routes: routeRows,
  };
}

export async function resolveLoginIdentity(identifier: string) {
  await ensureEduHubSeeded();
  const clean = identifier.trim().toLowerCase();
  const rows = await db
    .select({
      id: profiles.id,
      username: profiles.username,
      email: profiles.email,
      fullName: profiles.fullName,
      role: profiles.role,
      accountStatus: profiles.accountStatus,
    })
    .from(profiles)
    .where(or(ilike(profiles.email, clean), ilike(profiles.username, clean)))
    .limit(1);
  return rows[0] ?? null;
}

export async function getUserContextByEmailOrUid(uid: string, email: string) {
  await ensureEduHubSeeded();
  let rows = await db.select().from(profiles).where(eq(profiles.uid, uid)).limit(1);
  if (!rows[0] && email) {
    rows = await db.select().from(profiles).where(ilike(profiles.email, email)).limit(1);
    if (rows[0]) {
      const [updated] = await db
        .update(profiles)
        .set({ uid, updatedAt: new Date() })
        .where(eq(profiles.id, rows[0].id))
        .returning();
      rows = [updated];
    }
  }
  const profile = rows[0];
  if (!profile) return null;

  const [perms, studentRow, teacherRow, parentRow, driverRow, regApps] = await Promise.all([
    db.select().from(adminPermissions).where(eq(adminPermissions.profileId, profile.id)).limit(1),
    db.select().from(students).where(eq(students.profileId, profile.id)).limit(1),
    db.select().from(teachers).where(eq(teachers.profileId, profile.id)).limit(1),
    db.select().from(parents).where(eq(parents.profileId, profile.id)).limit(1),
    db.select().from(drivers).where(eq(drivers.profileId, profile.id)).limit(1),
    db
      .select()
      .from(registrationApplications)
      .where(eq(registrationApplications.profileId, profile.id))
      .orderBy(desc(registrationApplications.submittedAt))
      .limit(1),
  ]);

  return {
    profile,
    adminPermissions: perms[0] ?? null,
    student: studentRow[0] ?? null,
    teacher: teacherRow[0] ?? null,
    parent: parentRow[0] ?? null,
    driver: driverRow[0] ?? null,
    latestApplication: regApps[0] ?? null,
  };
}

export async function submitRegistrationApplication(input: {
  uid?: string | null;
  role: 'student' | 'teacher' | 'parent' | 'driver' | 'admin';
  fullName: string;
  username: string;
  email: string;
  phone?: string;
  nationalId?: string;
  dateOfBirth?: string;
  requestedClassId?: string | null;
  requestedTeacherId?: string | null;
  payload: Record<string, unknown>;
}) {
  await ensureEduHubSeeded();
  if (input.role === 'admin') {
    throw new Error('Administrator accounts can only be provisioned by an existing Super Administrator.');
  }

  const cleanUsername = input.username.trim().toLowerCase();
  const cleanEmail = (input.email || `${cleanUsername}@eduhub.local`).trim().toLowerCase();

  const existing = await db
    .select({ id: profiles.id })
    .from(profiles)
    .where(or(ilike(profiles.username, cleanUsername), ilike(profiles.email, cleanEmail)))
    .limit(1);

  if (existing.length > 0) {
    throw new Error('An account with this username or email already exists.');
  }

  const prefixMap: Record<string, string> = {
    student: 'STU',
    teacher: 'TCH',
    parent: 'PAR',
    driver: 'DRV',
  };
  const rand = Math.floor(10000 + Math.random() * 89999);
  const arkId = `${prefixMap[input.role] || 'USR'}-${rand}`;
  const referenceCode = `REG-2026-${rand}`;

  const [createdProfile] = await db
    .insert(profiles)
    .values({
      uid: input.uid ?? null,
      username: cleanUsername,
      email: cleanEmail,
      fullName: input.fullName.trim(),
      phone: (input.phone || '').trim(),
      nationalId: (input.nationalId || '').trim(),
      dateOfBirth: (input.dateOfBirth || '').trim(),
      role: input.role,
      accountStatus: 'PENDING',
      arkId,
    })
    .returning();

  const [app] = await db
    .insert(registrationApplications)
    .values({
      referenceCode,
      profileId: createdProfile.id,
      requestedRole: input.role,
      requestedClassId: input.requestedClassId || null,
      requestedTeacherId: input.requestedTeacherId || null,
      status: 'PENDING',
      payload: input.payload,
      version: 1,
    })
    .returning();

  await notifyAdmins(
    'REGISTRATION_PENDING',
    `New ${input.role.toUpperCase()} Registration`,
    `${input.fullName} submitted application ${referenceCode} for review.`,
    app.id
  );

  await logAudit({
    actorId: createdProfile.id,
    actorRole: input.role,
    action: 'REGISTRATION_SUBMITTED',
    targetType: 'registration_application',
    targetId: app.id,
    details: { referenceCode, requestedRole: input.role },
  });

  broadcastEcosystemEvent('REGISTRATION_UPDATED', app);
  return { profile: createdProfile, application: app };
}

export async function listRegistrationsForAdmin() {
  await ensureEduHubSeeded();
  const rows = await db
    .select({
      application: registrationApplications,
      profile: {
        id: profiles.id,
        username: profiles.username,
        email: profiles.email,
        fullName: profiles.fullName,
        phone: profiles.phone,
        dateOfBirth: profiles.dateOfBirth,
        role: profiles.role,
        accountStatus: profiles.accountStatus,
        arkId: profiles.arkId,
      },
    })
    .from(registrationApplications)
    .innerJoin(profiles, eq(registrationApplications.profileId, profiles.id))
    .orderBy(desc(registrationApplications.submittedAt));

  return rows.map((r) => ({
    ...r.application,
    applicant: r.profile,
  }));
}

export async function reviewRegistrationApplication(params: {
  adminProfile: typeof profiles.$inferSelect;
  applicationId: string;
  decision: 'UNDER_REVIEW' | 'CHANGES_REQUESTED' | 'APPROVED' | 'REJECTED';
  reviewNotes?: string;
  expectedVersion: number;
  assignedClassId?: string | null;
}) {
  const { adminProfile, applicationId, decision, reviewNotes, expectedVersion, assignedClassId } = params;

  const updatedApps = await db
    .update(registrationApplications)
    .set({
      status: decision,
      reviewNotes: reviewNotes ?? '',
      reviewedBy: adminProfile.id,
      reviewedAt: new Date(),
      version: sql`${registrationApplications.version} + 1`,
    })
    .where(
      and(
        eq(registrationApplications.id, applicationId),
        eq(registrationApplications.version, expectedVersion)
      )
    )
    .returning();

  if (updatedApps.length === 0) {
    throw new Error('Concurrent review conflict: another administrator already updated this application.');
  }

  const app = updatedApps[0];
  const [applicant] = await db
    .select()
    .from(profiles)
    .where(eq(profiles.id, app.profileId))
    .limit(1);

  if (!applicant) throw new Error('Applicant profile not found.');

  if (decision === 'APPROVED') {
    await db
      .update(profiles)
      .set({ accountStatus: 'ACTIVE', updatedAt: new Date() })
      .where(eq(profiles.id, applicant.id));

    const payload = (app.payload || {}) as Record<string, any>;

    if (app.requestedRole === 'student') {
      const targetClassId = assignedClassId || app.requestedClassId;
      let grade = String(payload.grade || 'Grade 8');
      let division = String(payload.division || 'B3');
      if (targetClassId) {
        const clsRows = await db
          .select()
          .from(schoolClasses)
          .where(eq(schoolClasses.id, targetClassId))
          .limit(1);
        if (clsRows[0]) {
          grade = clsRows[0].grade;
          division = clsRows[0].division;
        }
      }
      await db
        .insert(students)
        .values({
          profileId: applicant.id,
          rollNumber: `EH-2026-${Math.floor(100 + Math.random() * 899)}`,
          classId: targetClassId || null,
          grade,
          division,
          guardianContact: String(payload.guardianContact || ''),
        })
        .onConflictDoNothing();
    } else if (app.requestedRole === 'teacher') {
      await db
        .insert(teachers)
        .values({
          profileId: applicant.id,
          employeeId: String(payload.employeeId || `EMP-${Math.floor(100 + Math.random() * 899)}`),
          specialization: String(payload.specialization || 'General Studies'),
          department: String(payload.department || 'Academic Faculty'),
        })
        .onConflictDoNothing();
    } else if (app.requestedRole === 'parent') {
      await db
        .insert(parents)
        .values({
          profileId: applicant.id,
          relationship: String(payload.relationship || 'Parent'),
        })
        .onConflictDoNothing();
    } else if (app.requestedRole === 'driver') {
      await db
        .insert(drivers)
        .values({
          profileId: applicant.id,
          employeeId: String(payload.employeeId || `DRV-${Math.floor(100 + Math.random() * 899)}`),
          licenseNumber: String(payload.licenseNumber || 'CDL-PENDING'),
          licenseExpiry: String(payload.licenseExpiry || ''),
          licenseDocumentUrl: String(payload.licenseDocumentUrl || ''),
          emergencyContact: String(payload.emergencyContact || ''),
        })
        .onConflictDoNothing();
    }
  } else if (decision === 'REJECTED') {
    await db
      .update(profiles)
      .set({ accountStatus: 'REJECTED', updatedAt: new Date() })
      .where(eq(profiles.id, applicant.id));
  }

  await createNotification({
    recipientId: applicant.id,
    type: 'REGISTRATION_STATUS',
    title: `Application ${decision}`,
    message: reviewNotes || `Your ${app.requestedRole} application (${app.referenceCode}) is now ${decision}.`,
    relatedId: app.id,
  });

  await logAudit({
    actorId: adminProfile.id,
    actorRole: adminProfile.role,
    action: `REGISTRATION_${decision}`,
    targetType: 'registration_application',
    targetId: app.id,
    details: { referenceCode: app.referenceCode, reviewNotes },
  });

  broadcastEcosystemEvent('REGISTRATION_UPDATED', app);
  return app;
}

export async function createAdminBySuperAdmin(params: {
  actorProfile: typeof profiles.$inferSelect;
  actorPerms: typeof adminPermissions.$inferSelect | null;
  fullName: string;
  username: string;
  email: string;
  phone?: string;
  employeeId?: string;
  department: string;
  adminLevel: 'SUPER_ADMIN' | 'ACADEMIC_ADMIN' | 'CLASS_ADMIN' | 'TRANSPORT_ADMIN';
  assignedClassIds?: string[];
}) {
  if (params.actorPerms?.adminLevel !== 'SUPER_ADMIN') {
    throw new Error('Only a Super Administrator can provision new Administrator accounts.');
  }
  const cleanUser = params.username.trim().toLowerCase();
  const [created] = await db
    .insert(profiles)
    .values({
      username: cleanUser,
      email: params.email.trim().toLowerCase(),
      fullName: params.fullName.trim(),
      phone: params.phone || '',
      role: 'admin',
      accountStatus: 'ACTIVE',
      arkId: `ADM-${Math.floor(10000 + Math.random() * 89999)}`,
    })
    .returning();

  const [perms] = await db
    .insert(adminPermissions)
    .values({
      profileId: created.id,
      adminLevel: params.adminLevel,
      department: params.department,
      assignedClassIds: params.assignedClassIds || [],
      canApproveRegistrations: true,
      canManageTransport:
        params.adminLevel === 'SUPER_ADMIN' || params.adminLevel === 'TRANSPORT_ADMIN',
      canManageAcademics:
        params.adminLevel === 'SUPER_ADMIN' ||
        params.adminLevel === 'ACADEMIC_ADMIN' ||
        params.adminLevel === 'CLASS_ADMIN',
    })
    .returning();

  await logAudit({
    actorId: params.actorProfile.id,
    actorRole: 'admin',
    action: 'ADMIN_CREATED',
    targetType: 'profile',
    targetId: created.id,
    details: { adminLevel: params.adminLevel, department: params.department },
  });

  return { profile: created, permissions: perms };
}

export async function requestParentStudentLink(params: {
  parentProfile: typeof profiles.$inferSelect;
  studentIdentifier: string;
  relationship: string;
}) {
  const [parentRec] = await db
    .select()
    .from(parents)
    .where(eq(parents.profileId, params.parentProfile.id))
    .limit(1);

  if (!parentRec) throw new Error('Parent profile record not initialized.');

  const q = params.studentIdentifier.trim();
  const studentMatches = await db
    .select({
      studentId: students.id,
      profileId: profiles.id,
      fullName: profiles.fullName,
      username: profiles.username,
      arkId: profiles.arkId,
      grade: students.grade,
      division: students.division,
    })
    .from(students)
    .innerJoin(profiles, eq(students.profileId, profiles.id))
    .where(or(ilike(profiles.username, q), ilike(profiles.arkId, q), ilike(profiles.email, q)))
    .limit(1);

  if (!studentMatches[0]) {
    throw new Error('No matching student found for that school username or student ID.');
  }

  const target = studentMatches[0];
  const existing = await db
    .select()
    .from(parentStudentLinks)
    .where(
      and(
        eq(parentStudentLinks.parentId, parentRec.id),
        eq(parentStudentLinks.studentId, target.studentId)
      )
    )
    .limit(1);

  if (existing[0]) {
    throw new Error(`A linking request for ${target.fullName} is already ${existing[0].status}.`);
  }

  const [created] = await db
    .insert(parentStudentLinks)
    .values({
      parentId: parentRec.id,
      studentId: target.studentId,
      relationship: params.relationship || 'Guardian',
      status: 'PENDING',
    })
    .returning();

  await notifyAdmins(
    'PARENT_LINK_REQUEST',
    'Parent-Student Link Request',
    `${params.parentProfile.fullName} requested guardianship access for ${target.fullName} (${target.arkId}).`,
    created.id
  );

  await logAudit({
    actorId: params.parentProfile.id,
    actorRole: 'parent',
    action: 'PARENT_LINK_REQUESTED',
    targetType: 'parent_student_link',
    targetId: created.id,
    details: { studentId: target.studentId, studentName: target.fullName },
  });

  broadcastEcosystemEvent('PARENT_LINK_UPDATED', created);
  return { link: created, studentName: target.fullName, grade: target.grade, division: target.division };
}

export async function listParentLinkRequests() {
  await ensureEduHubSeeded();
  const links = await db
    .select()
    .from(parentStudentLinks)
    .orderBy(desc(parentStudentLinks.createdAt));

  const results = [];
  for (const link of links) {
    const [pRow] = await db
      .select({ fullName: profiles.fullName, email: profiles.email, arkId: profiles.arkId })
      .from(parents)
      .innerJoin(profiles, eq(parents.profileId, profiles.id))
      .where(eq(parents.id, link.parentId))
      .limit(1);
    const [sRow] = await db
      .select({
        fullName: profiles.fullName,
        arkId: profiles.arkId,
        grade: students.grade,
        division: students.division,
      })
      .from(students)
      .innerJoin(profiles, eq(students.profileId, profiles.id))
      .where(eq(students.id, link.studentId))
      .limit(1);

    results.push({
      ...link,
      parentName: pRow?.fullName || 'Parent',
      parentEmail: pRow?.email || '',
      studentName: sRow?.fullName || 'Student',
      studentArkId: sRow?.arkId || '',
      studentClass: sRow ? `${sRow.grade} ${sRow.division}` : '',
    });
  }
  return results;
}

export async function verifyParentLinkRequest(params: {
  adminProfile: typeof profiles.$inferSelect;
  linkId: string;
  decision: 'APPROVED' | 'REJECTED';
}) {
  const [updated] = await db
    .update(parentStudentLinks)
    .set({
      status: params.decision,
      verifiedBy: params.adminProfile.id,
      verifiedAt: new Date(),
    })
    .where(eq(parentStudentLinks.id, params.linkId))
    .returning();

  if (!updated) throw new Error('Parent link request not found.');

  const [parentRec] = await db
    .select({ profileId: parents.profileId })
    .from(parents)
    .where(eq(parents.id, updated.parentId))
    .limit(1);

  if (parentRec) {
    await createNotification({
      recipientId: parentRec.profileId,
      type: 'PARENT_LINK_STATUS',
      title: `Child Link ${params.decision}`,
      message: `Your parent-student verification request was ${params.decision.toLowerCase()}.`,
      relatedId: updated.id,
    });
  }

  await logAudit({
    actorId: params.adminProfile.id,
    actorRole: 'admin',
    action: `PARENT_LINK_${params.decision}`,
    targetType: 'parent_student_link',
    targetId: updated.id,
  });

  broadcastEcosystemEvent('PARENT_LINK_UPDATED', updated);
  return updated;
}

export async function getVerifiedChildrenForParent(parentProfileId: string) {
  const [parentRec] = await db
    .select()
    .from(parents)
    .where(eq(parents.profileId, parentProfileId))
    .limit(1);

  if (!parentRec) return [];

  const rows = await db
    .select({
      linkId: parentStudentLinks.id,
      relationship: parentStudentLinks.relationship,
      studentId: students.id,
      profileId: profiles.id,
      fullName: profiles.fullName,
      username: profiles.username,
      arkId: profiles.arkId,
      rollNumber: students.rollNumber,
      classId: students.classId,
      grade: students.grade,
      division: students.division,
      gpa: students.gpa,
      attendanceRate: students.attendanceRate,
    })
    .from(parentStudentLinks)
    .innerJoin(students, eq(parentStudentLinks.studentId, students.id))
    .innerJoin(profiles, eq(students.profileId, profiles.id))
    .where(
      and(
        eq(parentStudentLinks.parentId, parentRec.id),
        eq(parentStudentLinks.status, 'APPROVED')
      )
    );

  return rows;
}

export async function getEcosystemOverview() {
  await ensureEduHubSeeded();
  const [
    stuCount,
    tchCount,
    parCount,
    admCount,
    drvCount,
    busRows,
    pendingRegCount,
    activeTripCount,
    pendingLinksCount,
    openRoadblocksCount,
  ] = await Promise.all([
    db.select({ c: count() }).from(profiles).where(and(eq(profiles.role, 'student'), eq(profiles.accountStatus, 'ACTIVE'))),
    db.select({ c: count() }).from(profiles).where(and(eq(profiles.role, 'teacher'), eq(profiles.accountStatus, 'ACTIVE'))),
    db.select({ c: count() }).from(profiles).where(and(eq(profiles.role, 'parent'), eq(profiles.accountStatus, 'ACTIVE'))),
    db.select({ c: count() }).from(profiles).where(and(eq(profiles.role, 'admin'), eq(profiles.accountStatus, 'ACTIVE'))),
    db.select({ c: count() }).from(profiles).where(and(eq(profiles.role, 'driver'), eq(profiles.accountStatus, 'ACTIVE'))),
    db.select().from(buses),
    db.select({ c: count() }).from(registrationApplications).where(eq(registrationApplications.status, 'PENDING')),
    db.select({ c: count() }).from(trips).where(eq(trips.status, 'EN_ROUTE')),
    db.select({ c: count() }).from(parentStudentLinks).where(eq(parentStudentLinks.status, 'PENDING')),
    db.select({ c: count() }).from(roadblockReports).where(eq(roadblockReports.status, 'Active')),
  ]);

  const activeBuses = busRows.filter((b) => b.status !== 'Parked').length;
  const recentAudit = await db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(20);

  return {
    totalStudents: stuCount[0]?.c ?? 0,
    totalTeachers: tchCount[0]?.c ?? 0,
    totalParents: parCount[0]?.c ?? 0,
    totalAdmins: admCount[0]?.c ?? 0,
    activeDrivers: drvCount[0]?.c ?? 0,
    totalBuses: busRows.length,
    activeBuses,
    pendingApplications: pendingRegCount[0]?.c ?? 0,
    activeTrips: activeTripCount[0]?.c ?? 0,
    pendingParentLinks: pendingLinksCount[0]?.c ?? 0,
    activeRoadblocks: openRoadblocksCount[0]?.c ?? 0,
    recentAudit,
  };
}

export async function getTransportSnapshot(actorProfile?: typeof profiles.$inferSelect) {
  await ensureEduHubSeeded();
  const [busRows, routeRows, stopRows, tripRows, roadblockRows, driverRows, assignRows, paxRows] =
    await Promise.all([
      db.select().from(buses),
      db.select().from(routes),
      db.select().from(routeStops).orderBy(routeStops.stopOrder),
      db.select().from(trips).orderBy(desc(trips.startedAt)).limit(25),
      db.select().from(roadblockReports).orderBy(desc(roadblockReports.reportedAt)),
      db
        .select({
          driverId: drivers.id,
          profileId: profiles.id,
          fullName: profiles.fullName,
          phone: profiles.phone,
          licenseNumber: drivers.licenseNumber,
        })
        .from(drivers)
        .innerJoin(profiles, eq(drivers.profileId, profiles.id)),
      db
        .select({
          assignmentId: studentTransportAssignments.id,
          studentId: students.id,
          studentName: profiles.fullName,
          grade: students.grade,
          division: students.division,
          busId: studentTransportAssignments.busId,
          routeId: studentTransportAssignments.routeId,
          pickupStopId: studentTransportAssignments.pickupStopId,
          dropoffStopId: studentTransportAssignments.dropoffStopId,
          arrivalAlertEnabled: studentTransportAssignments.arrivalAlertEnabled,
        })
        .from(studentTransportAssignments)
        .innerJoin(students, eq(studentTransportAssignments.studentId, students.id))
        .innerJoin(profiles, eq(students.profileId, profiles.id)),
      db.select().from(passengerAttendance),
    ]);

  // Scope visibility if student or parent is querying
  let scopedAssignments = assignRows;
  let scopedBusIds: Set<string> | null = null;

  if (actorProfile?.role === 'student') {
    const [stu] = await db.select().from(students).where(eq(students.profileId, actorProfile.id)).limit(1);
    if (stu) {
      scopedAssignments = assignRows.filter((a) => a.studentId === stu.id);
      scopedBusIds = new Set(scopedAssignments.map((a) => a.busId).filter(Boolean) as string[]);
    }
  } else if (actorProfile?.role === 'parent') {
    const children = await getVerifiedChildrenForParent(actorProfile.id);
    const childIds = new Set(children.map((c) => c.studentId));
    scopedAssignments = assignRows.filter((a) => childIds.has(a.studentId));
    scopedBusIds = new Set(scopedAssignments.map((a) => a.busId).filter(Boolean) as string[]);
  }

  return {
    buses: scopedBusIds ? busRows.filter((b) => scopedBusIds!.has(b.id)) : busRows,
    routes: routeRows.map((r) => ({
      ...r,
      stops: stopRows.filter((s) => s.routeId === r.id),
    })),
    trips: scopedBusIds ? tripRows.filter((t) => scopedBusIds!.has(t.busId)) : tripRows,
    roadblocks: roadblockRows,
    drivers: driverRows,
    studentAssignments: scopedAssignments,
    passengerAttendance: paxRows,
  };
}

export async function startDriverTrip(driverProfile: typeof profiles.$inferSelect) {
  if (driverProfile.role !== 'driver' || driverProfile.accountStatus !== 'ACTIVE') {
    throw new Error('Only approved active drivers may start a bus route.');
  }
  const [driverRec] = await db
    .select()
    .from(drivers)
    .where(eq(drivers.profileId, driverProfile.id))
    .limit(1);
  if (!driverRec) throw new Error('Driver record not found.');

  const [assignedBus] = await db
    .select()
    .from(buses)
    .where(eq(buses.driverId, driverRec.id))
    .limit(1);
  if (!assignedBus || !assignedBus.routeId) {
    throw new Error('No bus or route assigned by Transport Administrator yet.');
  }

  // Prevent duplicate active trip
  const existingTrip = await db
    .select()
    .from(trips)
    .where(and(eq(trips.busId, assignedBus.id), eq(trips.status, 'EN_ROUTE')))
    .limit(1);

  if (existingTrip[0]) {
    return existingTrip[0];
  }

  const [trip] = await db
    .insert(trips)
    .values({
      busId: assignedBus.id,
      driverId: driverRec.id,
      routeId: assignedBus.routeId,
      status: 'EN_ROUTE',
      lastLat: assignedBus.currentLat,
      lastLng: assignedBus.currentLng,
      lastLocationAt: new Date(),
    })
    .returning();

  await db
    .update(buses)
    .set({ status: 'En Route', lastUpdated: new Date() })
    .where(eq(buses.id, assignedBus.id));

  // Notify linked students & approved parents
  const riders = await db
    .select({
      studentId: students.id,
      profileId: students.profileId,
    })
    .from(studentTransportAssignments)
    .innerJoin(students, eq(studentTransportAssignments.studentId, students.id))
    .where(eq(studentTransportAssignments.busId, assignedBus.id));

  for (const r of riders) {
    await createNotification({
      recipientId: r.profileId,
      type: 'BUS_STARTED',
      title: `${assignedBus.busNumber} Route Started`,
      message: `${driverProfile.fullName} started your bus trip. Live map tracking is active.`,
      relatedId: trip.id,
    });
    const linkedParents = await db
      .select({ profileId: parents.profileId })
      .from(parentStudentLinks)
      .innerJoin(parents, eq(parentStudentLinks.parentId, parents.id))
      .where(
        and(eq(parentStudentLinks.studentId, r.studentId), eq(parentStudentLinks.status, 'APPROVED'))
      );
    for (const lp of linkedParents) {
      await createNotification({
        recipientId: lp.profileId,
        type: 'BUS_STARTED',
        title: `${assignedBus.busNumber} En Route`,
        message: `Your child's bus has started its route.`,
        relatedId: trip.id,
      });
    }
  }

  await logAudit({
    actorId: driverProfile.id,
    actorRole: 'driver',
    action: 'TRIP_STARTED',
    targetType: 'trip',
    targetId: trip.id,
    details: { busId: assignedBus.id, routeId: assignedBus.routeId },
  });

  broadcastEcosystemEvent('TRIP_UPDATED', trip);
  return trip;
}

export async function updateTripLocation(params: {
  driverProfile: typeof profiles.$inferSelect;
  tripId: string;
  lat: number;
  lng: number;
  accuracy?: number;
  speedMph?: number;
}) {
  const [trip] = await db.select().from(trips).where(eq(trips.id, params.tripId)).limit(1);
  if (!trip || trip.status !== 'EN_ROUTE') {
    throw new Error('Active trip not found.');
  }
  const [driverRec] = await db
    .select()
    .from(drivers)
    .where(eq(drivers.profileId, params.driverProfile.id))
    .limit(1);

  if (!driverRec || trip.driverId !== driverRec.id) {
    throw new Error('Unauthorized: trip belongs to another driver.');
  }

  // Duplicate prevention within 1m / 2s
  if (
    trip.lastLat !== null &&
    trip.lastLng !== null &&
    Math.abs(trip.lastLat - params.lat) < 0.00001 &&
    Math.abs(trip.lastLng - params.lng) < 0.00001 &&
    trip.lastLocationAt &&
    Date.now() - trip.lastLocationAt.getTime() < 2000
  ) {
    return trip;
  }

  await db.insert(tripLocations).values({
    tripId: trip.id,
    lat: params.lat,
    lng: params.lng,
    accuracy: params.accuracy ?? null,
    speedMph: params.speedMph ?? 0,
  });

  const [updatedTrip] = await db
    .update(trips)
    .set({
      lastLat: params.lat,
      lastLng: params.lng,
      lastLocationAt: new Date(),
    })
    .where(eq(trips.id, trip.id))
    .returning();

  await db
    .update(buses)
    .set({
      currentLat: params.lat,
      currentLng: params.lng,
      speedMph: Math.round(params.speedMph ?? 18),
      lastUpdated: new Date(),
    })
    .where(eq(buses.id, trip.busId));

  broadcastEcosystemEvent('BUS_LOCATION_UPDATED', {
    tripId: trip.id,
    busId: trip.busId,
    lat: params.lat,
    lng: params.lng,
    speedMph: params.speedMph ?? 18,
  });

  return updatedTrip;
}

export async function endDriverTrip(driverProfile: typeof profiles.$inferSelect, tripId: string) {
  const [trip] = await db.select().from(trips).where(eq(trips.id, tripId)).limit(1);
  if (!trip) throw new Error('Trip not found.');
  if (trip.status === 'COMPLETED') {
    throw new Error('This trip has already been completed.');
  }

  if (driverProfile.role === 'driver') {
    const [driverRec] = await db
      .select()
      .from(drivers)
      .where(eq(drivers.profileId, driverProfile.id))
      .limit(1);
    if (!driverRec || trip.driverId !== driverRec.id) {
      throw new Error('Unauthorized: only the assigned driver or administrator may end this trip.');
    }
  } else if (driverProfile.role !== 'admin') {
    throw new Error('Unauthorized to end trip.');
  }

  const [completed] = await db
    .update(trips)
    .set({ status: 'COMPLETED', endedAt: new Date() })
    .where(and(eq(trips.id, tripId), eq(trips.status, 'EN_ROUTE')))
    .returning();

  if (!completed) throw new Error('Trip could not be completed or was already closed.');

  await db
    .update(buses)
    .set({ status: 'Parked', speedMph: 0, lastUpdated: new Date() })
    .where(eq(buses.id, completed.busId));

  const riders = await db
    .select({ studentId: students.id, profileId: students.profileId })
    .from(studentTransportAssignments)
    .innerJoin(students, eq(studentTransportAssignments.studentId, students.id))
    .where(eq(studentTransportAssignments.busId, completed.busId));

  for (const r of riders) {
    await createNotification({
      recipientId: r.profileId,
      type: 'BUS_COMPLETED',
      title: 'Bus Trip Completed',
      message: 'Your bus trip has safely completed and location sharing has stopped.',
      relatedId: completed.id,
    });
    const linkedParents = await db
      .select({ profileId: parents.profileId })
      .from(parentStudentLinks)
      .innerJoin(parents, eq(parentStudentLinks.parentId, parents.id))
      .where(
        and(eq(parentStudentLinks.studentId, r.studentId), eq(parentStudentLinks.status, 'APPROVED'))
      );
    for (const lp of linkedParents) {
      await createNotification({
        recipientId: lp.profileId,
        type: 'BUS_COMPLETED',
        title: 'Bus Trip Completed',
        message: 'Your child’s bus route has concluded safely.',
        relatedId: completed.id,
      });
    }
  }

  await logAudit({
    actorId: driverProfile.id,
    actorRole: driverProfile.role,
    action: 'TRIP_ENDED',
    targetType: 'trip',
    targetId: completed.id,
  });

  broadcastEcosystemEvent('TRIP_UPDATED', completed);
  return completed;
}

export async function reassignStudentClass(params: {
  adminProfile: typeof profiles.$inferSelect;
  studentId: string;
  classId: string;
}) {
  const [cls] = await db
    .select()
    .from(schoolClasses)
    .where(eq(schoolClasses.id, params.classId))
    .limit(1);
  if (!cls) throw new Error('Target school class not found.');

  const [updatedStudent] = await db
    .update(students)
    .set({
      classId: cls.id,
      grade: cls.grade,
      division: cls.division,
    })
    .where(eq(students.id, params.studentId))
    .returning();

  if (!updatedStudent) throw new Error('Student record not found.');

  await createNotification({
    recipientId: updatedStudent.profileId,
    type: 'CLASS_UPDATED',
    title: `Assigned to ${cls.code}`,
    message: `Your class enrollment has been updated to ${cls.grade} (${cls.code}).`,
    relatedId: cls.id,
  });

  await logAudit({
    actorId: params.adminProfile.id,
    actorRole: 'admin',
    action: 'STUDENT_CLASS_CHANGED',
    targetType: 'student',
    targetId: updatedStudent.id,
    details: { classCode: cls.code },
  });

  broadcastEcosystemEvent('ACADEMIC_UPDATED', { type: 'CLASS_CHANGED', student: updatedStudent });
  return updatedStudent;
}

export async function createAssignmentForClass(params: {
  teacherProfile: typeof profiles.$inferSelect;
  classId: string;
  subjectId: string;
  title: string;
  description: string;
  dueDate: string;
  attachmentUrl?: string;
}) {
  const [teacherRec] = await db
    .select()
    .from(teachers)
    .where(eq(teachers.profileId, params.teacherProfile.id))
    .limit(1);

  const [created] = await db
    .insert(assignments)
    .values({
      title: params.title.trim(),
      description: params.description.trim(),
      subjectId: params.subjectId || null,
      classId: params.classId || null,
      teacherId: teacherRec?.id ?? null,
      dueDate: params.dueDate,
      attachmentUrl: params.attachmentUrl || '',
    })
    .returning();

  if (params.classId) {
    const classStudents = await db
      .select({ profileId: students.profileId })
      .from(students)
      .where(eq(students.classId, params.classId));
    for (const s of classStudents) {
      await createNotification({
        recipientId: s.profileId,
        type: 'ASSIGNMENT_PUBLISHED',
        title: `New Homework: ${created.title}`,
        message: `Due ${created.dueDate}. Check your Assignments tab.`,
        relatedId: created.id,
      });
    }
  }

  broadcastEcosystemEvent('ACADEMIC_UPDATED', { type: 'ASSIGNMENT_CREATED', assignment: created });
  return created;
}

export async function createClassNoteForClass(params: {
  teacherProfile: typeof profiles.$inferSelect;
  classId: string;
  subjectId: string;
  title: string;
  content: string;
  visibleToParents: boolean;
  attachmentUrl?: string;
}) {
  const [teacherRec] = await db
    .select()
    .from(teachers)
    .where(eq(teachers.profileId, params.teacherProfile.id))
    .limit(1);

  const [note] = await db
    .insert(classNotes)
    .values({
      title: params.title.trim(),
      content: params.content.trim(),
      subjectId: params.subjectId || null,
      classId: params.classId || null,
      teacherId: teacherRec?.id ?? null,
      visibleToParents: params.visibleToParents,
      attachmentUrl: params.attachmentUrl || '',
    })
    .returning();

  if (params.classId) {
    const classStudents = await db
      .select({ studentId: students.id, profileId: students.profileId })
      .from(students)
      .where(eq(students.classId, params.classId));
    for (const s of classStudents) {
      await createNotification({
        recipientId: s.profileId,
        type: 'CLASS_NOTE',
        title: `New Class Note: ${note.title}`,
        message: note.content.slice(0, 120),
        relatedId: note.id,
      });
      if (params.visibleToParents) {
        const linkedParents = await db
          .select({ profileId: parents.profileId })
          .from(parentStudentLinks)
          .innerJoin(parents, eq(parentStudentLinks.parentId, parents.id))
          .where(
            and(eq(parentStudentLinks.studentId, s.studentId), eq(parentStudentLinks.status, 'APPROVED'))
          );
        for (const lp of linkedParents) {
          await createNotification({
            recipientId: lp.profileId,
            type: 'CLASS_NOTE',
            title: `Class Note Shared: ${note.title}`,
            message: note.content.slice(0, 120),
            relatedId: note.id,
          });
        }
      }
    }
  }

  broadcastEcosystemEvent('ACADEMIC_UPDATED', { type: 'CLASS_NOTE_CREATED', note });
  return note;
}
