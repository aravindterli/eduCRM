import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/auth';
import prisma from '../config/prisma';
import { Sector } from '@prisma/client';
import { revocationStore } from '../utils/revocationStore';

export interface AuthRequest extends Request {
  user?: any;
  tenantId?: string;
  sector?: Sector;
}

export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.split(' ')[1] || (req.query.token as string);

  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }

  const decoded = verifyToken(token);
  if (!decoded) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }

  // Check if this user's SSO session has been remotely revoked (back-channel logout)
  if (decoded.email && revocationStore.isRevoked(decoded.email)) {
    return res.status(401).json({
      message: 'Your session has been terminated. Please sign in again via SSO.',
      code: 'SESSION_REVOKED',
    });
  }

  const user = await prisma.user.findUnique({
    where: { id: decoded.id },
    include: { 
      role: true,
      tenant: true
    },
  });

  if (!user) {
    return res.status(401).json({ message: 'User not found' });
  }

  req.user = user;
  req.tenantId = user.tenantId || undefined;
  req.sector = user.tenant?.sector || 'GENERIC';

  // Read-Only Mode for inactive tenants
  if (user.tenant && user.tenant.subscriptionStatus !== 'ACTIVE' && user.role.type !== 'SUPERADMIN') {
    if (req.method !== 'GET') {
      return res.status(403).json({ message: 'Account is inactive. Read-only mode active.' });
    }
  }

  next();
};

export const authorize = (roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(403).json({ message: 'Unauthorized access' });
    }

    const userRoleType = req.user.role.type;

    // 1. Super Admins and Admins are always authorized for everything
    if (userRoleType === 'SUPERADMIN' || userRoleType === 'ADMIN') {
      return next();
    }

    // 2. Standard users are authorized if standard or legacy roles are permitted
    const isStandardPermitted = roles.some(r => 
      ['STANDARDUSER', 'STANDARD', 'COUNSELOR', 'TELECALLER', 'MARKETING_TEAM', 'FINANCE'].includes(r)
    );

    if (userRoleType === 'STANDARDUSER' && isStandardPermitted) {
      return next();
    }

    // 3. Exact match check
    if (roles.includes(userRoleType)) {
      return next();
    }

    return res.status(403).json({ message: 'Unauthorized access' });
  };
};

export const checkPermission = (moduleName: string, actionOverride?: 'read' | 'write' | 'edit' | 'delete') => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(403).json({ message: 'Unauthorized access' });
    }

    const userRoleType = req.user.role.type;

    // 1. Super Admins and Admins are always authorized for everything
    if (userRoleType === 'SUPERADMIN' || userRoleType === 'ADMIN') {
      return next();
    }

    // 2. Resolve action type from method if not overridden
    let action: 'read' | 'write' | 'edit' | 'delete' = actionOverride || 'read';
    if (!actionOverride) {
      const method = req.method.toUpperCase();
      if (method === 'GET') action = 'read';
      else if (method === 'POST') action = 'write';
      else if (method === 'PUT' || method === 'PATCH') action = 'edit';
      else if (method === 'DELETE') action = 'delete';
    }

    // 3. Check granular permissions on the User's Role object
    const permissions = req.user.role.permissions as Record<string, any> | null;
    
    // Check if there are any keys other than description that hold actual module configurations
    const hasActualPermissions = permissions && Object.keys(permissions).some(key => 
      key !== 'description' && typeof permissions[key] === 'object' && permissions[key] !== null
    );

    // If no custom permissions object is defined, fall back to legacy role check (default to allow)
    if (!permissions || !hasActualPermissions) {
      return next();
    }

    const modulePermissions = permissions[moduleName];
    if (!modulePermissions || modulePermissions[action] !== true) {
      return res.status(403).json({ 
        message: `Forbidden: You do not have '${action}' permission for the '${moduleName}' module.` 
      });
    }

    return next();
  };
};
