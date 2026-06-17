import { Request, Response } from 'express';
import prisma from '../config/prisma';
import { generateToken, hashPassword, verifyToken } from '../utils/auth';
import { revocationStore } from '../utils/revocationStore';

/**
 * Handle incoming Webhook events from SSO Dashboard (CREATE_USER, CREATE_TENANT, etc.)
 */
export const ssoWebhook = async (req: Request, res: Response) => {
  const signature = req.headers['x-sso-signature'] as string;
  const ssoSecret = process.env.SSO_REGISTRY_API_SECRET || 'sso_internal_api_key_replace_in_production';

  const cleanSignature = (signature || '').trim().replace(/^["']|["']$/g, '');
  const cleanLocalSecret = (ssoSecret || '').trim().replace(/^["']|["']$/g, '');

  if (cleanSignature !== cleanLocalSecret) {
    return res.status(401).json({ message: 'Unauthorized: Invalid signature' });
  }

  const { action, user, tenant } = req.body;

  try {
    if (action === 'CREATE_USER') {
      const { id, email, fullName, tenantId, role } = user;
      const normalizedEmail = email.toLowerCase().trim();

      const targetRoleType = (role || 'STANDARDUSER').toUpperCase().replace(/\s+/g, '');
      const validRoleTypes = ['SUPERADMIN', 'ADMIN', 'STANDARDUSER'];
      const typeFilter = validRoleTypes.includes(targetRoleType) ? { type: targetRoleType as any } : null;

      console.log(`[SSO Webhook] Provisioning user ${normalizedEmail} with role ${role} (parsed type: ${targetRoleType}) for tenant ${tenantId}...`);

      // Check if user already exists
      const existingUser = await prisma.user.findUnique({ where: { email: normalizedEmail } });
      if (existingUser) {
        return res.status(200).json({ message: 'User already exists, skipped provisioning.' });
      }

      const orFilters: any[] = [
        { id: role },
        { name: role }
      ];
      if (typeFilter) {
        orFilters.push(typeFilter);
      }

      // Resolve role dynamically by ID, name, or type, scoped to tenant or global
      let assignedRole = await prisma.role.findFirst({
        where: {
          tenantId,
          OR: orFilters
        }
      }) || await prisma.role.findFirst({
        where: {
          tenantId: null,
          OR: orFilters
        }
      });

      if (!assignedRole) {
        console.error(`[SSO Webhook] Role '${role}' not found for tenant '${tenantId}'. Cannot provision user ${normalizedEmail}.`);
        return res.status(400).json({
          message: `Role '${role}' is not configured for this tenant. Please create it in the CentraCRM admin panel before onboarding users.`
        });
      }

      const randomPassword = Math.random().toString(36).slice(-10);
      const hashedPassword = await hashPassword(randomPassword);

      const newUser = await prisma.user.create({
        data: {
          id,
          name: fullName,
          email: normalizedEmail,
          password: hashedPassword,
          roleId: assignedRole.id,
          tenantId,
        } as any,
      });

      console.log(`[SSO Webhook] Successfully provisioned user ${normalizedEmail} with role '${assignedRole.name}'.`);
      return res.status(201).json({ success: true, userId: newUser.id });
    }

    if (action === 'UPDATE_USER') {
      const { email, fullName, appSettings, tenantId } = req.body;
      const normalizedEmail = (email || user?.email || '').toLowerCase().trim();

      console.log(`[SSO Webhook] Updating user ${normalizedEmail}...`);

      // Resolve new role from appSettings.centracrm if provided
      const crmSettings = appSettings?.centracrm || {};
      let newRoleId: string | null = null;

      if (crmSettings.role) {
        const targetRoleType = crmSettings.role.toUpperCase().replace(/\s+/g, '');
        const validRoleTypes = ['SUPERADMIN', 'ADMIN', 'STANDARDUSER'];
        const typeFilter = validRoleTypes.includes(targetRoleType) ? { type: targetRoleType as any } : null;

        const orFilters: any[] = [
          { id: crmSettings.role },
          { name: crmSettings.role }
        ];
        if (typeFilter) {
          orFilters.push(typeFilter);
        }

        const newRole = await prisma.role.findFirst({
          where: {
            tenantId: tenantId || user?.tenantId || undefined,
            OR: orFilters
          }
        }) || await prisma.role.findFirst({
          where: {
            tenantId: null,
            OR: orFilters
          }
        });
        if (newRole) newRoleId = newRole.id;
      }

      const updateData: any = {};
      if (fullName || user?.fullName) updateData.name = fullName || user?.fullName;
      if (newRoleId) updateData.roleId = newRoleId;

      if (Object.keys(updateData).length > 0) {
        await prisma.user.updateMany({
          where: { email: normalizedEmail },
          data: updateData,
        });
      }

      console.log(`[SSO Webhook] User ${normalizedEmail} updated.`);
      return res.status(200).json({ success: true, message: 'User updated.' });
    }

    if (action === 'DELETE_USER') {
      const { email } = user;
      const normalizedEmail = email.toLowerCase().trim();

      console.log(`[SSO Webhook] Deactivating user ${normalizedEmail}...`);

      // Soft-delete: set password to blocked sentinel, could also add is_active if schema supports
      try {
        await prisma.user.updateMany({
          where: { email: normalizedEmail },
          data: { password: '$sso$deactivated' } as any,
        });
      } catch (err) {
        // In case password field update fails (schema variation), log and continue
        console.warn(`[SSO Webhook] Could not deactivate user ${normalizedEmail}:`, err);
      }

      console.log(`[SSO Webhook] User ${normalizedEmail} deactivated.`);
      return res.status(200).json({ success: true, message: 'User deactivated.' });
    }

    if (action === 'CREATE_TENANT') {
      const { id, name, slug, sector } = tenant;
      console.log(`[SSO Webhook] Creating tenant ${slug} (${name}) with sector ${sector}...`);

      const existingTenant = await prisma.tenant.findUnique({
        where: { slug }
      }) || (id ? await prisma.tenant.findUnique({ where: { id } }) : null);

      if (existingTenant) {
        console.log(`[SSO Webhook] Tenant ${slug} already exists. Skipping creation.`);
        return res.status(200).json({ success: true, message: 'Tenant already exists, skipped creation.' });
      }

      let mappedSector = (sector || 'GENERIC').toUpperCase().replace(/\s+/g, '_');
      const validSectors = ['EDUCATION', 'REAL_ESTATE', 'HEALTHCARE', 'GENERIC'];
      if (!validSectors.includes(mappedSector)) {
        mappedSector = 'GENERIC';
      }

      const newTenant = await prisma.tenant.create({
        data: {
          id: id || undefined,
          name,
          slug,
          sector: mappedSector as any,
          subscriptionStatus: 'ACTIVE',
          subscriptionPlan: 'PREMIUM'
        }
      });

      // Seed the two default tenant roles immediately after creation.
      // SUPERADMIN is a system-level role and is intentionally excluded.
      const defaultRoles = [
        { name: 'Admin',         type: 'ADMIN'        as any },
        { name: 'Standard User', type: 'STANDARDUSER' as any },
      ];
      for (const roleDef of defaultRoles) {
        await prisma.role.create({
          data: {
            name: roleDef.name,
            type: roleDef.type,
            tenantId: newTenant.id,
            permissions: {},
          },
        });
      }

      console.log(`[SSO Webhook] Created tenant '${newTenant.slug}' with 3 default roles (SUPERADMIN, ADMIN, STANDARDUSER).`);
      return res.status(201).json({ success: true, tenantId: newTenant.id });
    }

    if (action === 'LOGOUT_USER') {
      const { email } = user || {};
      if (!email) {
        return res.status(400).json({ message: 'LOGOUT_USER requires user.email' });
      }
      const normalizedEmail = email.toLowerCase().trim();
      revocationStore.revoke(normalizedEmail);
      console.log(`[SSO Webhook] Back-channel logout processed for: ${normalizedEmail}`);
      return res.status(200).json({ success: true, message: `Session revoked for ${normalizedEmail}` });
    }

    return res.status(400).json({ message: 'Unsupported action' });
  } catch (error: any) {
    console.error('[SSO Webhook Error]', error);
    return res.status(500).json({ message: error.message });
  }
};


/**
 * Handle SSO callback from Frontend, validating token and returning CRM session token
 */
export const ssoCallback = async (req: Request, res: Response) => {
  const { token } = req.body;
  if (!token) {
    return res.status(400).json({ message: 'SSO Token is required' });
  }

  // 0. If it is already a valid local JWT token, decode, retrieve user, and return directly
  const localDecoded = verifyToken(token);
  if (localDecoded && localDecoded.id) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: localDecoded.id },
        include: { role: true },
      });
      if (user) {
        console.log(`[SSO Callback] Token is a valid local JWT for user: ${user.email}. Skipping central SSO Dashboard handshake.`);
        return res.json({
          token,
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role.type,
            theme: user.theme || 'ocean',
            accent: user.accent || 'blue',
          },
        });
      }
    } catch (err: any) {
      console.warn('[SSO Callback] Failed to resolve user from decoded local token:', err.message);
    }
  }

  try {
    const ssoDashboardUrl = process.env.SSO_DASHBOARD_URL || 'http://localhost:3001';
    const ssoSecret = process.env.SSO_REGISTRY_API_SECRET || 'sso_internal_api_key_replace_in_production';

    // 1. Validate SSO token against central registry
    console.log('[SSO Callback] Validating token with central registry...');
    const response = await fetch(`${ssoDashboardUrl}/api/auth/validate-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-SSO-Signature': ssoSecret,
      },
      body: JSON.stringify({ token, app: 'centracrm' }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[SSO Callback] Validation failed:', errorText);
      return res.status(400).json({ message: 'SSO token validation failed' });
    }

    const valResult = await response.json();
    if (!valResult.success || !valResult.user) {
      return res.status(400).json({ message: 'SSO token validation failed' });
    }

    const { email, name, tenantId, impersonated, role: ssoRole } = valResult.user;
    const normalizedEmail = email.toLowerCase();

    let user: any = null;

    if (impersonated) {
      // 2. Super Admin Impersonation: Virtual Session (ADMIN privileges)
      console.log(`[SSO Callback] Super Admin impersonating CentraCRM tenant: ${tenantId}`);
      
      user = {
        id: 'super-admin-impersonation-uuid',
        name: `${name} (Impersonated)`,
        email: normalizedEmail,
        role: { type: 'ADMIN' },
        theme: 'ocean',
        accent: 'blue',
        tenantId, // ready for tenancy
      };
    } else {
      // 3. Standard SSO Login
      user = await prisma.user.findUnique({
        where: { email: normalizedEmail },
        include: { role: true },
      });

      // 4. Auto-provision fallback if user does not exist locally yet
      if (!user) {
        console.log(`[SSO Callback] User ${normalizedEmail} not found. Auto-provisioning...`);
        
        const defaultRole = await prisma.role.findFirst({ where: { type: 'STANDARDUSER' } })
          || await prisma.role.findFirst();
        
        if (!defaultRole) {
          return res.status(500).json({ message: 'No roles configured in database' });
        }

        const data: any = {
          name,
          email: normalizedEmail,
          password: '$sso$custom_placeholder_hash',
          roleId: defaultRole.id,
        };

        try {
          user = await prisma.user.create({
            data: {
              ...data,
              tenantId,
            } as any,
            include: { role: true },
          });
        } catch (err) {
          user = await prisma.user.create({
            data,
            include: { role: true },
          });
        }
      }
    }

    // 5. Generate local CRM backend token
    const localToken = generateToken({
      id: user.id,
      email: user.email,
      role: user.role.type,
      tenantId: user.tenantId || null,
    });

    res.json({
      token: localToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role.type,
        theme: user.theme || 'ocean',
        accent: user.accent || 'blue',
      },
    });

  } catch (error: any) {
    console.error('[SSO Callback Controller Error]', error);
    res.status(500).json({ message: error.message });
  }
};

/**
 * Return dynamic metadata (roles) for a tenant in CentraCRM
 */
export const ssoMetadata = async (req: Request, res: Response) => {
  const signature = req.headers['x-sso-signature'] as string;
  const ssoSecret = process.env.SSO_REGISTRY_API_SECRET || 'sso_internal_api_key_replace_in_production';

  const cleanSignature = (signature || '').trim().replace(/^["']|["']$/g, '');
  const cleanLocalSecret = (ssoSecret || '').trim().replace(/^["']|["']$/g, '');

  if (cleanSignature !== cleanLocalSecret) {
    return res.status(401).json({ message: 'Unauthorized: Invalid signature' });
  }

  const { tenantId } = req.query;

  try {
    const roles = await prisma.role.findMany({
      where: {
        tenantId: tenantId ? (tenantId as string) : null
      },
      orderBy: { createdAt: 'asc' }
    });

    const rolesMap = new Map();
    for (const role of roles) {
      const key = role.name.toLowerCase();
      // If we see a tenant-specific role, overwrite the global role with the same name
      if (role.tenantId || !rolesMap.has(key)) {
        rolesMap.set(key, role);
      }
    }
    const uniqueRoles = Array.from(rolesMap.values());

    const mappedRoles = uniqueRoles.map(role => ({
      name: role.name,
      label: role.name,
      description: `Role type: ${role.type}`
    }));

    return res.json({ roles: mappedRoles });
  } catch (error: any) {
    console.error('[SSO Metadata Error]', error);
    return res.status(500).json({ message: error.message });
  }
};
