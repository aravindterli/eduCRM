import { Request, Response } from 'express';
import prisma from '../config/prisma';
import axios from 'axios';
import { generateToken, hashPassword } from '../utils/auth';
import * as crypto from 'crypto';

/**
 * Redirects the user to the Authentik OIDC authorization page.
 */
export const authentikLogin = async (req: Request, res: Response) => {
  try {
    const clientId = process.env.AUTHENTIK_CLIENT_ID;
    const issuerUrl = process.env.AUTHENTIK_ISSUER_URL;
    const redirectUri = process.env.AUTHENTIK_REDIRECT_URI;

    if (!clientId || !issuerUrl || !redirectUri) {
      console.error('[Authentik Login Error] Missing required Authentik configuration environment variables.');
      return res.status(500).json({ 
        message: 'Authentik SSO is not fully configured on the server. Please define AUTHENTIK_CLIENT_ID, AUTHENTIK_ISSUER_URL, and AUTHENTIK_REDIRECT_URI in the environment variables.' 
      });
    }

    // Standard OIDC Discovery
    const discoveryUrl = `${issuerUrl.replace(/\/$/, '')}/.well-known/openid-configuration`;
    let authorizationEndpoint = '';
    
    try {
      console.log(`[Authentik Login] Fetching OIDC discovery metadata from: ${discoveryUrl}`);
      const oidcConfigResponse = await axios.get(discoveryUrl, { timeout: 5000 });
      authorizationEndpoint = oidcConfigResponse.data.authorization_endpoint;
    } catch (err: any) {
      console.error(`[Authentik Login] OIDC Discovery failed: ${err.message}. Falling back to default endpoint paths.`);
      authorizationEndpoint = `${issuerUrl.replace(/\/$/, '')}/authorize/`;
    }

    // Build the authorization redirect URL
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: 'openid email profile',
      state: crypto.randomBytes(16).toString('hex')
    });

    const targetRedirectUrl = `${authorizationEndpoint}?${params.toString()}`;
    console.log(`[Authentik Login] Redirecting browser to: ${targetRedirectUrl}`);
    
    return res.redirect(targetRedirectUrl);
  } catch (error: any) {
    console.error('[Authentik Login Controller Error]', error);
    return res.status(500).json({ message: error.message });
  }
};

/**
 * Handles the callback from Authentik, exchanges the auth code, and redirects to frontend.
 */
export const authentikCallback = async (req: Request, res: Response) => {
  const { code, error: callbackError } = req.query;

  if (callbackError) {
    console.error('[Authentik Callback Error from Provider]', callbackError);
    return res.status(400).json({ message: `SSO Error: ${callbackError}` });
  }

  if (!code) {
    return res.status(400).json({ message: 'Authorization code is missing from redirect query parameters.' });
  }

  try {
    const clientId = process.env.AUTHENTIK_CLIENT_ID;
    const clientSecret = process.env.AUTHENTIK_CLIENT_SECRET;
    const issuerUrl = process.env.AUTHENTIK_ISSUER_URL;
    const redirectUri = process.env.AUTHENTIK_REDIRECT_URI;
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3002';

    if (!clientId || !clientSecret || !issuerUrl || !redirectUri) {
      throw new Error('Missing required Authentik configurations in environment variables.');
    }

    // Standard OIDC Discovery
    const discoveryUrl = `${issuerUrl.replace(/\/$/, '')}/.well-known/openid-configuration`;
    let tokenEndpoint = '';
    let userinfoEndpoint = '';

    try {
      console.log(`[Authentik Callback] Fetching discovery metadata...`);
      const oidcConfigResponse = await axios.get(discoveryUrl, { timeout: 5000 });
      tokenEndpoint = oidcConfigResponse.data.token_endpoint;
      userinfoEndpoint = oidcConfigResponse.data.userinfo_endpoint;
    } catch (err: any) {
      console.error(`[Authentik Callback] OIDC Discovery failed: ${err.message}. Falling back to default paths.`);
      tokenEndpoint = `${issuerUrl.replace(/\/$/, '')}/token/`;
      userinfoEndpoint = `${issuerUrl.replace(/\/$/, '')}/userinfo/`;
    }

    // Exchange authorization code for access token
    console.log(`[Authentik Callback] Exchanging authorization code at: ${tokenEndpoint}`);
    const tokenResponse = await axios.post(
      tokenEndpoint,
      new URLSearchParams({
        grant_type: 'authorization_code',
        code: code as string,
        redirect_uri: redirectUri,
        client_id: clientId,
        client_secret: clientSecret
      }).toString(),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      }
    );

    const { access_token } = tokenResponse.data;
    if (!access_token) {
      throw new Error('Access token was not returned by Authentik.');
    }

    // Retrieve User Info using access token
    console.log(`[Authentik Callback] Retrieving user profile from: ${userinfoEndpoint}`);
    const userinfoResponse = await axios.get(userinfoEndpoint, {
      headers: {
        Authorization: `Bearer ${access_token}`
      }
    });

    const userProfile = userinfoResponse.data;
    console.log('[Authentik Callback] Retrieved user profile claims:', JSON.stringify(userProfile, null, 2));
    const email = (userProfile.email || '').toLowerCase().trim();
    if (!email) {
      throw new Error('Email claim is required but missing from Authentik user profile.');
    }

    const name = userProfile.name || userProfile.nickname || userProfile.preferred_username || email.split('@')[0];

    // Find or Auto-provision user locally
    let user = await prisma.user.findUnique({
      where: { email },
      include: { role: true, tenant: true }
    });

    if (!user) {
      console.log(`[Authentik Callback] User ${email} does not exist locally. Auto-provisioning...`);

      // Resolve Tenant, Role, and Sector dynamically from Authentik Groups
      const groups = userProfile.groups || [];
      let tenantSlug = 'system';
      let roleType = 'STANDARDUSER';
      let sectorType = 'GENERIC';

      for (const group of groups) {
        const lowerGroup = group.toLowerCase();
        if (lowerGroup.startsWith('tenant:')) {
          tenantSlug = group.split(':')[1].trim();
        } else if (lowerGroup.startsWith('role:')) {
          const rawRole = group.split(':')[1].trim().toUpperCase();
          if (['SUPERADMIN', 'ADMIN', 'STANDARDUSER'].includes(rawRole)) {
            roleType = rawRole;
          }
        } else if (lowerGroup.startsWith('sector:')) {
          const rawSector = group.split(':')[1].trim().toUpperCase();
          const normalizedSector = rawSector.replace(/\s+/g, '_');
          if (['EDUCATION', 'REAL_ESTATE', 'HEALTHCARE', 'GENERIC'].includes(normalizedSector)) {
            sectorType = normalizedSector;
          }
        }
      }

      // Resolve Tenant: Try to find by slug first
      let tenant = await prisma.tenant.findFirst({
        where: { slug: tenantSlug }
      });

      // If the tenant does not exist, create it dynamically on-the-fly!
      if (!tenant) {
        const formattedName = tenantSlug
          .split('-')
          .map(word => word.charAt(0).toUpperCase() + word.slice(1))
          .join(' ');

        console.log(`[Authentik Callback] Tenant slug "${tenantSlug}" not found in DB. Creating dynamically: "${formattedName}" with sector: "${sectorType}"`);
        
        tenant = await prisma.tenant.create({
          data: {
            name: formattedName,
            slug: tenantSlug,
            sector: sectorType as any,
            subscriptionStatus: 'ACTIVE',
            subscriptionPlan: 'PREMIUM'
          }
        });
      }

      // Resolve Role for the Tenant
      let role = await prisma.role.findFirst({
        where: {
          tenantId: tenant.id,
          type: roleType as any
        }
      }) || await prisma.role.findFirst({
        where: {
          tenantId: tenant.id,
          type: 'STANDARDUSER'
        }
      }) || await prisma.role.findFirst({
        where: { tenantId: tenant.id }
      });

      if (!role) {
        console.log(`[Authentik Callback] Creating default role for tenant.`);
        role = await prisma.role.create({
          data: {
            name: roleType === 'ADMIN' ? 'Admin' : 'Standard User',
            type: roleType as any,
            tenantId: tenant.id,
            permissions: {
              description: `Auto-generated ${roleType} role for tenant: ${tenant.name}`
            }
          }
        });
      }

      const randomPassword = crypto.randomBytes(16).toString('hex');
      const hashedPassword = await hashPassword(randomPassword);

      user = await prisma.user.create({
        data: {
          name,
          email,
          password: hashedPassword,
          roleId: role.id,
          tenantId: tenant.id,
          theme: 'ocean',
          accent: 'blue'
        },
        include: { role: true, tenant: true }
      });
      console.log(`[Authentik Callback] Successfully provisioned new user: ${email} for tenant: ${tenant.slug}`);
    } else {
      console.log(`[Authentik Callback] Found existing user: ${email}`);
    }

    // Generate local JWT token for the user session
    const localToken = generateToken({
      id: user.id,
      email: user.email,
      role: user.role.type,
      tenantId: user.tenantId,
      sector: user.tenant?.sector || 'GENERIC'
    });

    // Redirect the browser to the frontend's SSO Callback page with the token
    const frontendRedirectUrl = `${frontendUrl.replace(/\/$/, '')}/sso-callback?token=${localToken}`;
    console.log(`[Authentik Callback] Redirecting user to frontend callback: ${frontendRedirectUrl}`);
    return res.redirect(frontendRedirectUrl);
  } catch (error: any) {
    console.error('[Authentik Callback Controller Error]', error);
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3002';
    return res.redirect(`${frontendUrl.replace(/\/$/, '')}/auth/login?error=${encodeURIComponent(error.message || 'Authentik authentication failed')}`);
  }
};
