import express from 'express';
import { and, desc, eq, inArray } from 'drizzle-orm';
import { requireAuth, requireActiveRole, type AuthRequest } from '../middleware/auth.ts';
import { db } from '../db/index.ts';
import {
  adminPermissions,
  announcements,
  assignments,
  assignmentSubmissions,
  buses,
  classNotes,
  drivers,
  notifications,
  parents,
  parentStudentLinks,
  passengerAttendance,
  profiles,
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
} from '../db/schema.ts';
import {
  broadcastEcosystemEvent,
  createAdminBySuperAdmin,
  createAssignmentForClass,
  createClassNoteForClass,
  createNotification,
  endDriverTrip,
  getEcosystemOverview,
  getPublicCatalog,
  getTransportSnapshot,
  getUserContextByEmailOrUid,
  getVerifiedChildrenForParent,
  listParentLinkRequests,
  listRegistrationsForAdmin,
  logAudit,
  reassignStudentClass,
  requestParentStudentLink,
  resolveLoginIdentity,
  reviewRegistrationApplication,
  startDriverTrip,
  submitRegistrationApplication,
  subscribeEcosystemEvents,
  updateTripLocation,
  verifyParentLinkRequest,
} from '../db/eduhubService.ts';
import { ensureEduHubSeeded } from '../db/seed.ts';

const router = express.Router();

// Server-Sent Events real-time stream (replaces Supabase Realtime subscriptions over Cloud SQL)
router.get('/realtime/stream', async (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  res.write(`data: ${JSON.stringify({ type: 'CONNECTED', timestamp: new Date().toISOString() })}\n\n`);

  const unsubscribe = subscribeEcosystemEvents((evt) => {
    res.write(`data: ${JSON.stringify(evt)}\n\n`);
  });

  const keepAlive = setInterval(() => {
    res.write(': keepalive\n\n');
  }, 20000);

  req.on('close', () => {
    clearInterval(keepAlive);
    unsubscribe();
    res.end();
  });
});

// Public catalog: dynamic classes, subjects, verified class teachers, and active bus routes
router.get('/catalog', async (_req, res) => {
  try {
    const catalog = await getPublicCatalog();
    res.json(catalog);
  } catch (err: unknown) {
    console.error('Failed to load catalog:', err);
    res.status(500).json({ error: 'Failed to load dynamic school catalog.' });
  }
});

// Username-or-email lookup for login screen (returns only email + status, never sensitive PII)
router.post('/auth/resolve-identifier', async (req, res) => {
  try {
    const { identifier } = req.body as { identifier?: string };
    if (!identifier?.trim()) {
      res.status(400).json({ error: 'Username or email is required.' });
      return;
    }
    const found = await resolveLoginIdentity(identifier);
    if (!found) {
      res.status(404).json({ error: 'No EduHub profile found for that username or email.' });
      return;
    }
    res.json(found);
  } catch (err: unknown) {
    console.error('Resolve identifier failed:', err);
    res.status(500).json({ error: 'Unable to verify account identifier.' });
  }
});

// Authenticated user session hydration & auto-provision for verified owner admin
router.get('/me', requireAuth, async (req: AuthRequest, res) => {
  try {
    await ensureEduHubSeeded();
    const uid = req.user!.uid;
    const email = (req.user!.email || '').toLowerCase();

    let ctx = await getUserContextByEmailOrUid(uid, email);

    // Bootstrap owner email as SUPER_ADMIN if signed in directly without a profile yet
    if (!ctx && email === 'justforaitute@gmail.com' && req.user!.email_verified) {
      const [created] = await db
        .insert(profiles)
        .values({
          uid,
          username: 'superadmin.eduhub',
          email,
          fullName: req.user!.name || 'EduHub Super Administrator',
          role: 'admin',
          accountStatus: 'ACTIVE',
          arkId: 'ADM-00000',
        })
        .returning();

      await db.insert(adminPermissions).values({
        profileId: created.id,
        adminLevel: 'SUPER_ADMIN',
        department: 'Platform Governance',
        assignedClassIds: [],
        canApproveRegistrations: true,
        canManageTransport: true,
        canManageAcademics: true,
      });

      ctx = await getUserContextByEmailOrUid(uid, email);
    }

    if (!ctx) {
      res.status(404).json({ error: 'Profile not registered yet.', needsRegistration: true });
      return;
    }

    res.json(ctx);
  } catch (err: unknown) {
    console.error('Failed to hydrate user context:', err);
    res.status(500).json({ error: 'Failed to retrieve account profile.' });
  }
});

// Public / authenticated registration submission (strictly sets PENDING, prevents admin elevation)
router.post('/register', async (req, res) => {
  try {
    const body = req.body || {};
    const {
      uid,
      role,
      fullName,
      username,
      email,
      phone,
      nationalId,
      dateOfBirth,
      requestedClassId,
      requestedTeacherId,
      payload,
    } = body;

    if (!role || !fullName || !username) {
      res.status(400).json({ error: 'Full name, username, and role are required.' });
      return;
    }

    const result = await submitRegistrationApplication({
      uid: uid || null,
      role,
      fullName,
      username,
      email: email || '',
      phone,
      nationalId,
      dateOfBirth,
      requestedClassId: requestedClassId || null,
      requestedTeacherId: requestedTeacherId || null,
      payload: payload || {},
    });

    res.status(201).json(result);
  } catch (err: unknown) {
    console.error('Registration submission failed:', err);
    res.status(400).json({
      error: err instanceof Error ? err.message : 'Failed to submit registration.',
    });
  }
});

// Notifications feed for the authenticated profile
router.get('/notifications', requireAuth, async (req: AuthRequest, res) => {
  try {
    if (!req.profile) {
      res.json([]);
      return;
    }
    const list = await db
      .select()
      .from(notifications)
      .where(eq(notifications.recipientId, req.profile.id))
      .orderBy(desc(notifications.createdAt))
      .limit(40);
    res.json(list);
  } catch (err: unknown) {
    console.error('Failed to fetch notifications:', err);
    res.status(500).json({ error: 'Failed to load notifications.' });
  }
});

router.post('/notifications/:id/read', requireAuth, async (req: AuthRequest, res) => {
  try {
    if (!req.profile) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }
    const [updated] = await db
      .update(notifications)
      .set({ isRead: true })
      .where(and(eq(notifications.id, req.params.id), eq(notifications.recipientId, req.profile.id)))
      .returning();
    res.json(updated ?? { ok: true });
  } catch (err: unknown) {
    res.status(500).json({ error: 'Failed to mark notification as read.' });
  }
});

// ==================== ADMIN ROUTES ====================
router.get('/admin/overview', requireAuth, requireActiveRole(['admin']), async (_req, res) => {
  try {
    const overview = await getEcosystemOverview();
    res.json(overview);
  } catch (err: unknown) {
    console.error('Admin overview failed:', err);
    res.status(500).json({ error: 'Failed to load real-time admin statistics.' });
  }
});

router.get('/admin/registrations', requireAuth, requireActiveRole(['admin']), async (_req, res) => {
  try {
    const list = await listRegistrationsForAdmin();
    res.json(list);
  } catch (err: unknown) {
    console.error('List registrations failed:', err);
    res.status(500).json({ error: 'Failed to load registration queue.' });
  }
});

router.post(
  '/admin/registrations/:id/review',
  requireAuth,
  requireActiveRole(['admin']),
  async (req: AuthRequest, res) => {
    try {
      if (!req.adminPerms?.canApproveRegistrations && req.adminPerms?.adminLevel !== 'SUPER_ADMIN') {
        res.status(403).json({ error: 'Your admin tier lacks registration approval permission.' });
        return;
      }
      const { decision, reviewNotes, expectedVersion, assignedClassId } = req.body;
      const updated = await reviewRegistrationApplication({
        adminProfile: req.profile!,
        applicationId: req.params.id,
        decision,
        reviewNotes,
        expectedVersion: Number(expectedVersion ?? 1),
        assignedClassId: assignedClassId || null,
      });
      res.json(updated);
    } catch (err: unknown) {
      res.status(409).json({
        error: err instanceof Error ? err.message : 'Unable to review registration.',
      });
    }
  }
);

router.post('/admin/admins', requireAuth, requireActiveRole(['admin']), async (req: AuthRequest, res) => {
  try {
    const created = await createAdminBySuperAdmin({
      actorProfile: req.profile!,
      actorPerms: req.adminPerms ?? null,
      ...req.body,
    });
    res.status(201).json(created);
  } catch (err: unknown) {
    res.status(403).json({
      error: err instanceof Error ? err.message : 'Unable to create administrator.',
    });
  }
});

router.get('/admin/parent-links', requireAuth, requireActiveRole(['admin']), async (_req, res) => {
  try {
    const list = await listParentLinkRequests();
    res.json(list);
  } catch (err: unknown) {
    res.status(500).json({ error: 'Failed to load parent linking requests.' });
  }
});

router.post(
  '/admin/parent-links/:id/verify',
  requireAuth,
  requireActiveRole(['admin']),
  async (req: AuthRequest, res) => {
    try {
      const { decision } = req.body as { decision: 'APPROVED' | 'REJECTED' };
      const updated = await verifyParentLinkRequest({
        adminProfile: req.profile!,
        linkId: req.params.id,
        decision,
      });
      res.json(updated);
    } catch (err: unknown) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Failed to verify parent link.',
      });
    }
  }
);

router.get('/admin/directory', requireAuth, requireActiveRole(['admin']), async (_req, res) => {
  try {
    await ensureEduHubSeeded();
    const [allProfiles, allStudents, allTeachers, allDrivers, allClasses, allSubjects] =
      await Promise.all([
        db.select().from(profiles).orderBy(desc(profiles.createdAt)),
        db.select().from(students),
        db.select().from(teachers),
        db.select().from(drivers),
        db.select().from(schoolClasses).orderBy(schoolClasses.code),
        db.select().from(subjects).orderBy(subjects.name),
      ]);

    res.json({
      profiles: allProfiles.map(({ nationalId: _masked, ...rest }) => rest),
      students: allStudents,
      teachers: allTeachers,
      drivers: allDrivers,
      classes: allClasses,
      subjects: allSubjects,
    });
  } catch (err: unknown) {
    res.status(500).json({ error: 'Failed to load school directory.' });
  }
});

router.post('/admin/classes', requireAuth, requireActiveRole(['admin']), async (req: AuthRequest, res) => {
  try {
    const { code, grade, division, academicYear, capacity, classTeacherId } = req.body;
    const [created] = await db
      .insert(schoolClasses)
      .values({
        code: String(code).trim().toUpperCase(),
        grade: String(grade).trim(),
        division: String(division).trim(),
        academicYear: academicYear || '2026-2027',
        capacity: Number(capacity || 35),
        classTeacherId: classTeacherId || null,
      })
      .returning();
    await logAudit({
      actorId: req.profile!.id,
      actorRole: 'admin',
      action: 'CLASS_CREATED',
      targetType: 'school_class',
      targetId: created.id,
      details: { code: created.code },
    });
    broadcastEcosystemEvent('ACADEMIC_UPDATED', { type: 'CLASS_CREATED', created });
    res.status(201).json(created);
  } catch (err: unknown) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Failed to create class.' });
  }
});

router.post(
  '/admin/teacher-assignments',
  requireAuth,
  requireActiveRole(['admin']),
  async (req: AuthRequest, res) => {
    try {
      const { teacherId, classId, subjectId, isClassTeacher } = req.body;
      const [created] = await db
        .insert(teacherClassAssignments)
        .values({
          teacherId,
          classId,
          subjectId,
          isClassTeacher: Boolean(isClassTeacher),
        })
        .returning();

      if (isClassTeacher) {
        await db
          .update(schoolClasses)
          .set({ classTeacherId: teacherId })
          .where(eq(schoolClasses.id, classId));
      }

      await logAudit({
        actorId: req.profile!.id,
        actorRole: 'admin',
        action: 'TEACHER_ASSIGNED',
        targetType: 'teacher_class_assignment',
        targetId: created.id,
        details: { teacherId, classId, subjectId, isClassTeacher },
      });
      broadcastEcosystemEvent('ACADEMIC_UPDATED', { type: 'TEACHER_ASSIGNED', created });
      res.status(201).json(created);
    } catch (err: unknown) {
      res.status(400).json({ error: 'Failed to assign teacher to class.' });
    }
  }
);

router.post(
  '/admin/students/:studentId/class',
  requireAuth,
  requireActiveRole(['admin']),
  async (req: AuthRequest, res) => {
    try {
      const { classId } = req.body as { classId: string };
      const updated = await reassignStudentClass({
        adminProfile: req.profile!,
        studentId: req.params.studentId,
        classId,
      });
      res.json(updated);
    } catch (err: unknown) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Class update failed.' });
    }
  }
);

router.post(
  '/admin/profiles/:profileId/status',
  requireAuth,
  requireActiveRole(['admin']),
  async (req: AuthRequest, res) => {
    try {
      const { accountStatus } = req.body as { accountStatus: 'ACTIVE' | 'SUSPENDED' };
      const [updated] = await db
        .update(profiles)
        .set({ accountStatus, updatedAt: new Date() })
        .where(eq(profiles.id, req.params.profileId))
        .returning();
      await logAudit({
        actorId: req.profile!.id,
        actorRole: 'admin',
        action: `ACCOUNT_${accountStatus}`,
        targetType: 'profile',
        targetId: req.params.profileId,
      });
      res.json(updated);
    } catch (err: unknown) {
      res.status(400).json({ error: 'Failed to update account status.' });
    }
  }
);

// ==================== PARENT LINKING & CHILD SCOPED ACCESS ====================
router.post('/parent/link-request', requireAuth, requireActiveRole(['parent']), async (req: AuthRequest, res) => {
  try {
    const { studentIdentifier, relationship } = req.body;
    const result = await requestParentStudentLink({
      parentProfile: req.profile!,
      studentIdentifier,
      relationship: relationship || 'Parent',
    });
    res.status(201).json(result);
  } catch (err: unknown) {
    res.status(400).json({
      error: err instanceof Error ? err.message : 'Could not submit parent link request.',
    });
  }
});

router.get('/parent/children', requireAuth, requireActiveRole(['parent']), async (req: AuthRequest, res) => {
  try {
    const children = await getVerifiedChildrenForParent(req.profile!.id);
    const enriched = [];
    for (const child of children) {
      const classAssignments = child.classId
        ? await db.select().from(assignments).where(eq(assignments.classId, child.classId))
        : [];
      const classNoteRows = child.classId
        ? await db
            .select()
            .from(classNotes)
            .where(and(eq(classNotes.classId, child.classId), eq(classNotes.visibleToParents, true)))
        : [];
      const attRows = await db
        .select()
        .from(studentAttendance)
        .where(eq(studentAttendance.studentId, child.studentId))
        .orderBy(desc(studentAttendance.createdAt))
        .limit(10);
      enriched.push({
        ...child,
        assignments: classAssignments,
        classNotes: classNoteRows,
        attendance: attRows,
      });
    }
    res.json(enriched);
  } catch (err: unknown) {
    res.status(500).json({ error: 'Failed to load verified linked children.' });
  }
});

// ==================== ACADEMIC WORKSPACE (TEACHERS & STUDENTS) ====================
router.get('/academic/feed', requireAuth, async (req: AuthRequest, res) => {
  try {
    if (!req.profile || req.profile.accountStatus !== 'ACTIVE') {
      res.status(403).json({ error: 'Account pending administrator approval.' });
      return;
    }

    const [allSubjects, allClasses, allAnnouncements] = await Promise.all([
      db.select().from(subjects),
      db.select().from(schoolClasses),
      db.select().from(announcements).orderBy(desc(announcements.createdAt)).limit(30),
    ]);

    let visibleAssignments = [];
    let visibleNotes = [];
    let visibleSubmissions = [];

    if (req.profile.role === 'student') {
      const [stu] = await db.select().from(students).where(eq(students.profileId, req.profile.id)).limit(1);
      if (stu?.classId) {
        visibleAssignments = await db.select().from(assignments).where(eq(assignments.classId, stu.classId));
        visibleNotes = await db.select().from(classNotes).where(eq(classNotes.classId, stu.classId));
      }
      if (stu) {
        visibleSubmissions = await db
          .select()
          .from(assignmentSubmissions)
          .where(eq(assignmentSubmissions.studentId, stu.id));
      }
    } else if (req.profile.role === 'teacher' || req.profile.role === 'admin') {
      visibleAssignments = await db.select().from(assignments).orderBy(desc(assignments.createdAt));
      visibleNotes = await db.select().from(classNotes).orderBy(desc(classNotes.createdAt));
      visibleSubmissions = await db.select().from(assignmentSubmissions);
    } else if (req.profile.role === 'parent') {
      const children = await getVerifiedChildrenForParent(req.profile.id);
      const classIds = [...new Set(children.map((c) => c.classId).filter(Boolean) as string[])];
      if (classIds.length > 0) {
        visibleAssignments = await db.select().from(assignments).where(inArray(assignments.classId, classIds));
        visibleNotes = await db
          .select()
          .from(classNotes)
          .where(and(inArray(classNotes.classId, classIds), eq(classNotes.visibleToParents, true)));
      }
    }

    res.json({
      subjects: allSubjects,
      classes: allClasses,
      announcements: allAnnouncements,
      assignments: visibleAssignments,
      classNotes: visibleNotes,
      submissions: visibleSubmissions,
    });
  } catch (err: unknown) {
    res.status(500).json({ error: 'Failed to load academic feed.' });
  }
});

router.post(
  '/academic/assignments',
  requireAuth,
  requireActiveRole(['teacher', 'admin']),
  async (req: AuthRequest, res) => {
    try {
      const created = await createAssignmentForClass({
        teacherProfile: req.profile!,
        ...req.body,
      });
      res.status(201).json(created);
    } catch (err: unknown) {
      res.status(400).json({ error: 'Failed to create assignment.' });
    }
  }
);

router.post(
  '/academic/notes',
  requireAuth,
  requireActiveRole(['teacher', 'admin']),
  async (req: AuthRequest, res) => {
    try {
      const created = await createClassNoteForClass({
        teacherProfile: req.profile!,
        ...req.body,
      });
      res.status(201).json(created);
    } catch (err: unknown) {
      res.status(400).json({ error: 'Failed to publish class note.' });
    }
  }
);

router.post(
  '/academic/assignments/:id/submit',
  requireAuth,
  requireActiveRole(['student']),
  async (req: AuthRequest, res) => {
    try {
      const [stu] = await db.select().from(students).where(eq(students.profileId, req.profile!.id)).limit(1);
      if (!stu) {
        res.status(404).json({ error: 'Student record not found.' });
        return;
      }
      const [sub] = await db
        .insert(assignmentSubmissions)
        .values({
          assignmentId: req.params.id,
          studentId: stu.id,
          submissionText: req.body.submissionText || '',
          attachmentUrl: req.body.attachmentUrl || '',
          status: 'SUBMITTED',
        })
        .returning();
      broadcastEcosystemEvent('ACADEMIC_UPDATED', { type: 'SUBMISSION', submission: sub });
      res.status(201).json(sub);
    } catch (err: unknown) {
      res.status(400).json({ error: 'Failed to submit assignment.' });
    }
  }
);

router.post(
  '/academic/attendance',
  requireAuth,
  requireActiveRole(['teacher', 'admin']),
  async (req: AuthRequest, res) => {
    try {
      const { studentId, classId, date, status, remarks } = req.body;
      const [record] = await db
        .insert(studentAttendance)
        .values({
          studentId,
          classId,
          date: date || new Date().toISOString().split('T')[0],
          status: status || 'PRESENT',
          markedBy: req.profile!.id,
          remarks: remarks || '',
        })
        .returning();
      broadcastEcosystemEvent('ATTENDANCE_UPDATED', record);
      res.status(201).json(record);
    } catch (err: unknown) {
      res.status(400).json({ error: 'Failed to record class attendance.' });
    }
  }
);

// ==================== TRANSPORT, DRIVER TRIPS & ROADBLOCKS ====================
router.get('/transport/snapshot', requireAuth, async (req: AuthRequest, res) => {
  try {
    if (!req.profile || req.profile.accountStatus !== 'ACTIVE') {
      res.status(403).json({ error: 'Account pending administrator approval.' });
      return;
    }
    const snap = await getTransportSnapshot(req.profile);
    res.json(snap);
  } catch (err: unknown) {
    res.status(500).json({ error: 'Failed to load transport snapshot.' });
  }
});

router.post('/transport/buses', requireAuth, requireActiveRole(['admin']), async (req: AuthRequest, res) => {
  try {
    const { busNumber, plateNumber, capacity, driverId, routeId } = req.body;
    const [bus] = await db
      .insert(buses)
      .values({
        busNumber: String(busNumber).trim().toUpperCase(),
        plateNumber: String(plateNumber).trim().toUpperCase(),
        capacity: Number(capacity || 40),
        driverId: driverId || null,
        routeId: routeId || null,
        status: 'Parked',
      })
      .returning();
    await logAudit({
      actorId: req.profile!.id,
      actorRole: 'admin',
      action: 'BUS_REGISTERED',
      targetType: 'bus',
      targetId: bus.id,
    });
    broadcastEcosystemEvent('TRANSPORT_UPDATED', bus);
    res.status(201).json(bus);
  } catch (err: unknown) {
    res.status(400).json({ error: 'Failed to register bus.' });
  }
});

router.post('/transport/routes', requireAuth, requireActiveRole(['admin']), async (req: AuthRequest, res) => {
  try {
    const { code, name, direction, color, stops } = req.body;
    const [route] = await db
      .insert(routes)
      .values({
        code: String(code).trim().toUpperCase(),
        name: String(name).trim(),
        direction: direction || 'Morning Pickup',
        color: color || '#4f46e5',
      })
      .returning();

    if (Array.isArray(stops) && stops.length > 0) {
      await db.insert(routeStops).values(
        stops.map((s: any, idx: number) => ({
          routeId: route.id,
          name: s.name,
          address: s.address || '',
          lat: Number(s.lat),
          lng: Number(s.lng),
          scheduledTime: s.scheduledTime || '07:30 AM',
          stopOrder: idx + 1,
        }))
      );
    }

    broadcastEcosystemEvent('TRANSPORT_UPDATED', route);
    res.status(201).json(route);
  } catch (err: unknown) {
    res.status(400).json({ error: 'Failed to create bus route.' });
  }
});

router.post(
  '/transport/assign-student',
  requireAuth,
  requireActiveRole(['admin']),
  async (req: AuthRequest, res) => {
    try {
      const { studentId, busId, routeId, pickupStopId, dropoffStopId } = req.body;
      const [assignment] = await db
        .insert(studentTransportAssignments)
        .values({
          studentId,
          busId,
          routeId,
          pickupStopId: pickupStopId || null,
          dropoffStopId: dropoffStopId || null,
          arrivalAlertEnabled: true,
        })
        .onConflictDoUpdate({
          target: studentTransportAssignments.studentId,
          set: {
            busId,
            routeId,
            pickupStopId: pickupStopId || null,
            dropoffStopId: dropoffStopId || null,
            updatedAt: new Date(),
          },
        })
        .returning();
      await logAudit({
        actorId: req.profile!.id,
        actorRole: 'admin',
        action: 'STUDENT_TRANSPORT_ASSIGNED',
        targetType: 'student_transport_assignment',
        targetId: assignment.id,
      });
      broadcastEcosystemEvent('TRANSPORT_UPDATED', assignment);
      res.status(201).json(assignment);
    } catch (err: unknown) {
      res.status(400).json({ error: 'Failed to assign student transport.' });
    }
  }
);

router.post(
  '/transport/trips/start',
  requireAuth,
  requireActiveRole(['driver']),
  async (req: AuthRequest, res) => {
    try {
      const trip = await startDriverTrip(req.profile!);
      res.status(201).json(trip);
    } catch (err: unknown) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to start route.' });
    }
  }
);

router.post(
  '/transport/trips/:tripId/location',
  requireAuth,
  requireActiveRole(['driver']),
  async (req: AuthRequest, res) => {
    try {
      const { lat, lng, accuracy, speedMph } = req.body;
      const updated = await updateTripLocation({
        driverProfile: req.profile!,
        tripId: req.params.tripId,
        lat: Number(lat),
        lng: Number(lng),
        accuracy: accuracy !== undefined ? Number(accuracy) : undefined,
        speedMph: speedMph !== undefined ? Number(speedMph) : undefined,
      });
      res.json(updated);
    } catch (err: unknown) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Location update rejected.' });
    }
  }
);

router.post(
  '/transport/trips/:tripId/end',
  requireAuth,
  requireActiveRole(['driver', 'admin']),
  async (req: AuthRequest, res) => {
    try {
      const completed = await endDriverTrip(req.profile!, req.params.tripId);
      res.json(completed);
    } catch (err: unknown) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to end trip.' });
    }
  }
);

router.post(
  '/transport/passenger-attendance',
  requireAuth,
  requireActiveRole(['driver', 'admin']),
  async (req: AuthRequest, res) => {
    try {
      const { tripId, studentId, stopId, status } = req.body;
      const [row] = await db
        .insert(passengerAttendance)
        .values({
          tripId: tripId || null,
          studentId,
          stopId: stopId || null,
          status,
          markedBy: req.profile!.id,
        })
        .returning();

      const [stu] = await db.select().from(students).where(eq(students.id, studentId)).limit(1);
      if (stu) {
        const linkedParents = await db
          .select({ profileId: parents.profileId })
          .from(parentStudentLinks)
          .innerJoin(parents, eq(parentStudentLinks.parentId, parents.id))
          .where(and(eq(parentStudentLinks.studentId, stu.id), eq(parentStudentLinks.status, 'APPROVED')));
        for (const lp of linkedParents) {
          await createNotification({
            recipientId: lp.profileId,
            type: 'PASSENGER_ATTENDANCE',
            title: `Bus Boarding Update: ${status}`,
            message: `Your child’s bus status was marked "${status}".`,
            relatedId: row.id,
          });
        }
      }

      broadcastEcosystemEvent('PASSENGER_ATTENDANCE_UPDATED', row);
      res.status(201).json(row);
    } catch (err: unknown) {
      res.status(400).json({ error: 'Failed to update passenger attendance.' });
    }
  }
);

router.post(
  '/transport/roadblocks',
  requireAuth,
  requireActiveRole(['driver', 'admin']),
  async (req: AuthRequest, res) => {
    try {
      const { busId, routeId, tripId, title, category, severity, description, locationLabel, lat, lng } =
        req.body;
      const [report] = await db
        .insert(roadblockReports)
        .values({
          busId: busId || null,
          routeId: routeId || null,
          tripId: tripId || null,
          reportedBy: req.profile!.id,
          title,
          category,
          severity,
          description: description || '',
          locationLabel,
          lat: Number(lat),
          lng: Number(lng),
          status: 'Active',
        })
        .returning();
      broadcastEcosystemEvent('ROADBLOCK_UPDATED', report);
      res.status(201).json(report);
    } catch (err: unknown) {
      res.status(400).json({ error: 'Failed to submit roadblock report.' });
    }
  }
);

router.post(
  '/transport/roadblocks/:id/resolve',
  requireAuth,
  requireActiveRole(['driver', 'admin']),
  async (req: AuthRequest, res) => {
    try {
      const [updated] = await db
        .update(roadblockReports)
        .set({ status: 'Resolved', resolvedAt: new Date() })
        .where(eq(roadblockReports.id, req.params.id))
        .returning();
      broadcastEcosystemEvent('ROADBLOCK_UPDATED', updated);
      res.json(updated);
    } catch (err: unknown) {
      res.status(400).json({ error: 'Failed to resolve roadblock.' });
    }
  }
);

export default router;
