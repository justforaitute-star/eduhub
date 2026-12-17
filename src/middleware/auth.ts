import type { Request, Response, NextFunction } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { eq } from 'drizzle-orm';
import { adminAuth } from '../lib/firebase-admin.ts';
import { db } from '../db/index.ts';
import { adminPermissions, profiles } from '../db/schema.ts';

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  profile?: typeof profiles.$inferSelect;
  adminPerms?: typeof adminPermissions.$inferSelect | null;
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: Missing token' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Unauthorized: Empty token' });
    return;
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.user = decoded;

    // Attach verified PostgreSQL profile & permissions if present
    const existing = await db
      .select()
      .from(profiles)
      .where(eq(profiles.uid, decoded.uid))
      .limit(1);

    if (existing[0]) {
      req.profile = existing[0];
      if (existing[0].role === 'admin') {
        const perms = await db
          .select()
          .from(adminPermissions)
          .where(eq(adminPermissions.profileId, existing[0].id))
          .limit(1);
        req.adminPerms = perms[0] ?? null;
      }
    }

    next();
    return;
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    res.status(401).json({ error: 'Unauthorized: Invalid token' });
    return;
  }
};

export const requireActiveRole = (allowedRoles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.profile) {
      res.status(403).json({ error: 'Forbidden: Account profile not provisioned.' });
      return;
    }
    if (req.profile.accountStatus !== 'ACTIVE') {
      res.status(403).json({
        error: `Account status is ${req.profile.accountStatus}. Administrator verification required.`,
        accountStatus: req.profile.accountStatus,
      });
      return;
    }
    if (!allowedRoles.includes(req.profile.role)) {
      res.status(403).json({ error: 'Forbidden: Insufficient role privileges.' });
      return;
    }
    next();
  };
};
