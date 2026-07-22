/**
 * ConnectorCredentials Utility
 *
 * Centralised resolver for per-tenant third-party integration credentials.
 *
 * STRICT TENANT MODE (default):
 *   All getter methods (getTwilio, getMeta, etc.) ONLY read from `tenant.config`.
 *   If the tenant has NOT configured the connector in Settings → Connectors,
 *   a ConnectorNotConfiguredError is thrown — regardless of what is in .env.
 *   This ensures every tenant sees the warning if they haven't set up their own keys.
 *
 * SYSTEM FALLBACK:
 *   Separate *Env helpers (getTwilioEnv, etc.) read from .env only, used for
 *   non-tenant contexts (webhook signature validation, Superadmin operations).
 *
 * Uses a lightweight 30-second in-memory cache per tenant to avoid N+1 DB reads.
 */

import prisma from '../config/prisma';
import { ConnectorNotConfiguredError } from './connectorError';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface TwilioCredentials {
  accountSid: string;
  authToken: string;
  phoneNumber: string;
  twimlAppSid?: string;
  apiKey?: string;
  apiSecret?: string;
}

export interface MetaCredentials {
  whatsappToken: string;
  phoneNumberId: string;
  accessToken?: string;
  pageId?: string;
  appSecret?: string;
  verifyToken?: string;
}

export interface RazorpayCredentials {
  keyId: string;
  keySecret: string;
  webhookSecret?: string;
}

export interface SmtpCredentials {
  host: string;
  port: number;
  user: string;
  pass: string;
  from: string;
  secure: boolean;
}

export interface GoogleAdsCredentials {
  webhookKey: string;
}

// ─── Cache ────────────────────────────────────────────────────────────────────

interface CacheEntry {
  config: Record<string, any>;
  expiresAt: number;
}

const cache = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 30_000; // 30 seconds

async function getConfig(tenantId: string): Promise<Record<string, any>> {
  const now = Date.now();
  const cached = cache.get(tenantId);
  if (cached && cached.expiresAt > now) return cached.config;

  const tenant = await prisma.tenant.findUnique({
    where: { id: tenantId },
    select: { config: true },
  });

  const config = (tenant?.config as Record<string, any>) || {};
  cache.set(tenantId, { config, expiresAt: now + CACHE_TTL_MS });
  return config;
}

/** Call this whenever a tenant updates their config so the cache is invalidated immediately */
export function invalidateConnectorCache(tenantId: string): void {
  cache.delete(tenantId);
}

// ─── Tenant-Scoped Resolvers (STRICT — tenant.config only, no .env fallback) ──

export const ConnectorCredentials = {
  /**
   * Resolve Twilio credentials STRICTLY from tenant.config.
   * Throws ConnectorNotConfiguredError if the tenant has not set up Twilio.
   */
  async getTwilio(tenantId: string): Promise<TwilioCredentials> {
    const config = await getConfig(tenantId);
    const t = config.twilio || {};

    if (t.useSystemDetails === true || t.useSystemDetails === 'true') {
      const env = getTwilioEnv();
      if (!env.accountSid || !env.authToken || !env.phoneNumber) {
        throw new ConnectorNotConfiguredError(
          'Twilio (System)',
          'System Twilio credentials are not configured. Please contact the administrator.'
        );
      }
      return env;
    }

    const accountSid = t.accountSid || '';
    const authToken = t.authToken || '';
    const phoneNumber = t.phoneNumber || '';

    if (!accountSid || !authToken || !phoneNumber) {
      throw new ConnectorNotConfiguredError(
        'Twilio',
        'Please configure your Twilio Account SID, Auth Token, and Phone Number in Settings → Connectors to send SMS / make calls.'
      );
    }

    return {
      accountSid,
      authToken,
      phoneNumber,
      twimlAppSid: t.twimlAppSid || undefined,
      apiKey: t.apiKey || undefined,
      apiSecret: t.apiSecret || undefined,
    };
  },

  /**
   * Resolve Meta / WhatsApp credentials STRICTLY from tenant.config.
   * Throws ConnectorNotConfiguredError if the tenant has not set up Meta.
   */
  async getMeta(tenantId: string): Promise<MetaCredentials> {
    const config = await getConfig(tenantId);
    const m = config.meta || {};

    const whatsappToken = m.whatsappToken || '';
    const phoneNumberId = m.phoneNumberId || '';

    if (!whatsappToken || !phoneNumberId) {
      throw new ConnectorNotConfiguredError(
        'Meta (WhatsApp)',
        'Please configure your Meta WhatsApp Token and Phone Number ID in Settings → Connectors to send WhatsApp messages.'
      );
    }

    return {
      whatsappToken,
      phoneNumberId,
      accessToken: m.accessToken || undefined,
      pageId: m.pageId || undefined,
      appSecret: m.appSecret || undefined,
      verifyToken: m.verifyToken || undefined,
    };
  },

  /**
   * Resolve Meta Leads (Lead Ads) credentials from the MetaLeads connector config.
   * This is SEPARATE from the WhatsApp (Meta) connector.
   * Requires a Page Access Token with: leads_retrieval, pages_manage_metadata, pages_read_engagement.
   */
  async getMetaLeads(tenantId: string): Promise<MetaCredentials> {
    const config = await getConfig(tenantId);
    // MetaLeads connector stores its config under the key 'metaleads' (lowercased connector id)
    const ml = config.metaleads || config.MetaLeads || {};

    const accessToken = ml.accessToken || '';

    if (!accessToken) {
      throw new ConnectorNotConfiguredError(
        'Meta Leads',
        'Please configure your Page Access Token in Settings → Connectors → Meta Ads (Facebook/Instagram Lead Gen). ' +
        'The token must have: leads_retrieval, pages_manage_metadata, pages_read_engagement permissions.'
      );
    }

    return {
      whatsappToken: '',      // not used for Lead Ads
      phoneNumberId: '',      // not used for Lead Ads
      accessToken,
      pageId: ml.pageId || undefined,
      appSecret: ml.appSecret || undefined,
      verifyToken: ml.verifyToken || undefined,
    };
  },

  /**
   * Resolve Razorpay credentials STRICTLY from tenant.config.
   * Throws ConnectorNotConfiguredError if the tenant has not set up Razorpay.
   */
  async getRazorpay(tenantId: string): Promise<RazorpayCredentials> {
    const config = await getConfig(tenantId);
    const r = config.razorpay || {};

    const keyId = r.keyId || '';
    const keySecret = r.keySecret || '';

    if (!keyId || !keySecret) {
      throw new ConnectorNotConfiguredError(
        'Razorpay',
        'Please configure your Razorpay Key ID and Key Secret in Settings → Connectors to generate payment links.'
      );
    }

    return {
      keyId,
      keySecret,
      webhookSecret: r.webhookSecret || undefined,
    };
  },

  /**
   * Resolve SMTP credentials STRICTLY from tenant.config.
   * Throws ConnectorNotConfiguredError if the tenant has not set up SMTP.
   */
  async getSmtp(tenantId: string): Promise<SmtpCredentials> {
    const config = await getConfig(tenantId);
    const s = config.smtp || {};

    if (s.useSystemDetails === true || s.useSystemDetails === 'true') {
      const env = getSmtpEnv();
      if (!env.host || !env.user || !env.pass) {
        throw new ConnectorNotConfiguredError(
          'SMTP Email (System)',
          'System SMTP credentials are not configured. Please contact the administrator.'
        );
      }
      const tenant = await prisma.tenant.findUnique({
        where: { id: tenantId },
        select: { name: true }
      });
      const tenantName = tenant?.name || 'CentraCRM';
      
      let emailAddress = env.user;
      const match = env.from.match(/<([^>]+)>/);
      if (match && match[1]) {
        emailAddress = match[1];
      } else if (env.from.includes('@')) {
        emailAddress = env.from.trim();
      }

      return {
        ...env,
        from: `"${tenantName}" <${emailAddress}>`
      };
    }

    const host = s.host || '';
    const user = s.user || '';
    const pass = s.pass || '';

    if (!host || !user || !pass) {
      throw new ConnectorNotConfiguredError(
        'SMTP Email',
        'Please configure your SMTP email credentials in Settings → Connectors to send email notifications.'
      );
    }

    return {
      host,
      port: Number(s.port || 587),
      user,
      pass,
      from: s.from || `"CentraCRM" <no-reply@centracrm.com>`,
      secure: s.secure === true || s.secure === 'true' || false,
    };
  },

  /**
   * Resolve Google Ads webhook key STRICTLY from tenant.config.
   */
  async getGoogleAds(tenantId: string): Promise<GoogleAdsCredentials> {
    const config = await getConfig(tenantId);
    const g = config.googleAds || config.googleads || {};

    const webhookKey = g.webhookKey || '';

    if (!webhookKey) {
      throw new ConnectorNotConfiguredError(
        'Google Ads',
        'Please configure your Google Ads Webhook Key in Settings → Connectors to receive Google Ads leads.'
      );
    }

    return { webhookKey };
  },

  async getGoogleCalendar(tenantId: string): Promise<{ clientId: string; clientSecret: string; redirectUri: string }> {
    const config = await getConfig(tenantId);
    const g = config.googlecalendar || config.googleCalendar || {};

    const clientId = g.clientId || '';
    const clientSecret = g.clientSecret || '';
    const redirectUri = g.redirectUri || '';

    if (!clientId || !clientSecret || !redirectUri) {
      throw new ConnectorNotConfiguredError(
        'Google Calendar',
        'Please configure your Google Client ID, Client Secret, and Redirect URI in Settings → Connectors.'
      );
    }

    return { clientId, clientSecret, redirectUri };
  },

  async getFacebookPage(tenantId: string): Promise<{ pageId: string; accessToken: string }> {
    const config = await getConfig(tenantId);
    const f = config.facebookpages || config.facebookPages || {};

    const pageId = f.pageId || '';
    const accessToken = f.accessToken || '';

    if (!pageId || !accessToken) {
      throw new ConnectorNotConfiguredError(
        'Facebook Pages',
        'Please configure your Facebook Page ID and Page Access Token in Settings → Connectors to post to Facebook.'
      );
    }

    return { pageId, accessToken };
  },

  async getInstagram(tenantId: string): Promise<{ instagramAccountId: string; accessToken: string }> {
    const config = await getConfig(tenantId);
    const ig = config.instagrambusiness || config.instagramBusiness || {};

    const instagramAccountId = ig.instagramAccountId || '';
    const accessToken = ig.accessToken || '';

    if (!instagramAccountId || !accessToken) {
      throw new ConnectorNotConfiguredError(
        'Instagram Business',
        'Please configure your Instagram Business Account ID and Access Token in Settings → Connectors to post to Instagram.'
      );
    }

    return { instagramAccountId, accessToken };
  },

  async getLinkedIn(tenantId: string): Promise<{ organizationId: string; accessToken: string }> {
    const config = await getConfig(tenantId);
    const li = config.linkedinpages || config.linkedinPages || {};

    const organizationId = li.organizationId || '';
    const accessToken = li.accessToken || '';

    if (!organizationId || !accessToken) {
      throw new ConnectorNotConfiguredError(
        'LinkedIn Pages',
        'Please configure your LinkedIn Organization ID and Access Token in Settings → Connectors to post to LinkedIn.'
      );
    }

    return { organizationId, accessToken };
  },

  async getStatusMap(tenantId: string): Promise<Record<string, { configured: boolean; source: 'tenant' | 'none' }>> {
    const config = await getConfig(tenantId);
    
    // Dynamically fetch all defined connectors
    const definitions = await prisma.connectorDefinition.findMany({ select: { id: true, fields: true } });
    
    const statusMap: Record<string, { configured: boolean; source: 'tenant' | 'none' }> = {};
    for (const def of definitions) {
      const key = def.id.toLowerCase();
      // Look up key case-insensitively in the tenant config object
      const actualKey = Object.keys(config).find(k => k.toLowerCase() === key) || key;
      const connConfig = config[actualKey] || {};
      
      // A connector is configured if the tenant has a config object for it and any field has an active value
      const fields = (def.fields as any[]) || [];
      const isConfigured = fields.length > 0 && (fields.some(f => connConfig[f.name]) || connConfig.useSystemDetails === true || connConfig.useSystemDetails === 'true');
      
      statusMap[key] = {
        configured: isConfigured,
        source: isConfigured ? 'tenant' : 'none'
      };
    }
    
    // Legacy support fallback keys
    const check = (tenantValue: any, useSystem: any): { configured: boolean; source: 'tenant' | 'none' } => {
      if (tenantValue || useSystem === true || useSystem === 'true') return { configured: true, source: 'tenant' };
      return { configured: false, source: 'none' };
    };
    if (!statusMap.twilio) statusMap.twilio = check(config.twilio?.accountSid, config.twilio?.useSystemDetails);
    if (!statusMap.meta) statusMap.meta = check(config.meta?.whatsappToken, false);
    if (!statusMap.razorpay) statusMap.razorpay = check(config.razorpay?.keyId, false);
    if (!statusMap.smtp) statusMap.smtp = check(config.smtp?.host, config.smtp?.useSystemDetails);
    if (!statusMap.googleads) statusMap.googleads = check(config.googleAds?.webhookKey || config.googleads?.webhookKey, false);

    return statusMap;
  },
};

export function getTwilioEnv() {
  return {
    accountSid: process.env.TWILIO_ACCOUNT_SID || '',
    authToken: process.env.TWILIO_AUTH_TOKEN || '',
    phoneNumber: process.env.TWILIO_PHONE_NUMBER || '',
    twimlAppSid: process.env.TWILIO_TWIML_APP_SID || '',
    apiKey: process.env.TWILIO_API_KEY || '',
    apiSecret: process.env.TWILIO_API_SECRET || '',
  };
}

export function getMetaVerifyTokenEnv(): string {
  return process.env.META_VERIFY_TOKEN || '';
}

export function getSmtpEnv(): SmtpCredentials {
  return {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT || 587),
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.EMAIL_FROM || `"CentraCRM" <no-reply@centracrm.com>`,
    secure: process.env.SMTP_SECURE === 'true' || false,
  };
}

export default ConnectorCredentials;
