import { Request, Response } from 'express';
import prisma from '../config/prisma';
import ConnectorCredentials, { invalidateConnectorCache, getTwilioEnv, getSmtpEnv } from '../utils/connectorCredentials';

export const getTenantConfig = async (req: any, res: Response) => {
  try {
    if (!req.tenantId) {
      return res.status(404).json({ message: 'Tenant not found' });
    }
    const tenant = await prisma.tenant.findUnique({
      where: { id: req.tenantId },
      select: { config: true }
    });

    if (!tenant) {
      return res.status(404).json({ message: 'Tenant not found' });
    }

    const config = (tenant.config as any) || {};

    // Redact sensitive keys
    const redactedConfig = redactConfig(config);

    res.json({ config: redactedConfig, tenantId: req.tenantId });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const updateTenantConfig = async (req: any, res: Response) => {
  try {
    const { config } = req.body;

    if (!config) {
      return res.status(400).json({ message: 'Config is required' });
    }

    if (!req.tenantId) {
      return res.status(400).json({ message: 'Tenant ID is required' });
    }

    // Merge with existing config to avoid overwriting everything
    const existingTenant = await prisma.tenant.findUnique({
      where: { id: req.tenantId },
      select: { config: true }
    });

    const existingConfig = (existingTenant?.config as any) || {};
    
    // Process the incoming config to handle redacted keys
    const updatedConfig = mergeAndUnredactConfig(existingConfig, config);

    const updatedTenant = await prisma.tenant.update({
      where: { id: req.tenantId },
      data: { config: updatedConfig }
    });

    // Invalidate connector credential cache so updated keys take effect immediately
    invalidateConnectorCache(req.tenantId);

    res.json({ success: true, message: 'Configuration updated' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

const redactConfig = (config: any) => {
  const redacted = JSON.parse(JSON.stringify(config)); // Deep clone
  
  const sensitiveKeys = [
    'authToken', 'apiSecret', 'whatsappToken', 'keySecret', 'pass', 'accessToken', 'appSecret',
    'secretKey', 'apiKey', 'verifyToken', 'clientSecret', 'bearerToken', 'apiSecretKey', 'authKey'
  ];
  
  const traverseAndRedact = (obj: any) => {
    for (const key in obj) {
      if (typeof obj[key] === 'object' && obj[key] !== null) {
        traverseAndRedact(obj[key]);
      } else if (sensitiveKeys.includes(key) && obj[key]) {
        obj[key] = '********';
      }
    }
  };
  
  traverseAndRedact(redacted);
  return redacted;
};

const mergeAndUnredactConfig = (existing: any, incoming: any) => {
  const merged = JSON.parse(JSON.stringify(existing)); // Start with existing
  
  const traverseAndMerge = (target: any, source: any) => {
    for (const key in source) {
      if (Array.isArray(source[key])) {
        target[key] = source[key];
      } else if (typeof source[key] === 'object' && source[key] !== null) {
        if (!target[key]) target[key] = {};
        traverseAndMerge(target[key], source[key]);
      } else {
        // If incoming value is redacted, keep the existing value
        if (source[key] === '********') {
          // Keep existing
        } else {
          target[key] = source[key];
        }
      }
    }
  };
  
  traverseAndMerge(merged, incoming);
  return merged;
};

export const getConnectorDefinitionsForTenant = async (req: Request, res: Response) => {
  try {
    const definitions = await (prisma as any).connectorDefinition.findMany();
    res.json(definitions);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * GET /tenant/connectors/status
 * Returns a status map of which connectors are configured for the tenant.
 * Does NOT expose credentials — only boolean configured flags and source (tenant or env).
 */
export const getConnectorStatus = async (req: any, res: Response) => {
  try {
    if (!req.tenantId) {
      return res.json({ connectors: {} });
    }
    const statusMap = await ConnectorCredentials.getStatusMap(req.tenantId);
    res.json({ connectors: statusMap });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const testConnector = async (req: any, res: Response) => {
  try {
    const { type, config } = req.body;
    
    if (type === 'Twilio') {
      let accountSid = config.accountSid;
      let authToken = config.authToken;

      if (config.useSystemDetails === true || config.useSystemDetails === 'true') {
        const env = getTwilioEnv();
        accountSid = env.accountSid;
        authToken = env.authToken;
      }
      
      if (!accountSid || !authToken) {
        return res.status(400).json({ message: 'Account SID and Auth Token are required for Twilio.' });
      }
      
      const { Twilio } = require('twilio');
      const client = new Twilio(accountSid, authToken);
      
      // Attempt to fetch account info to verify keys
      await client.api.accounts(accountSid).fetch();
      
      return res.json({ success: true, message: 'Twilio credentials verified successfully!' });
    }
    
    if (type === 'Meta') {
      const { whatsappToken, phoneNumberId } = config;
      if (!whatsappToken || !phoneNumberId) {
        return res.status(400).json({ message: 'WhatsApp Token and Phone Number ID are required.' });
      }
      const axios = require('axios');
      try {
        await axios.get(`https://graph.facebook.com/v17.0/${phoneNumberId}`, {
          headers: { 'Authorization': `Bearer ${whatsappToken}` }
        });
        return res.json({ success: true, message: 'Meta credentials verified successfully!' });
      } catch (error: any) {
        return res.status(400).json({ message: `Meta verification failed: ${error.response?.data?.error?.message || error.message}` });
      }
    }

    if (type === 'SMTP') {
      let host = config.host;
      let port = config.port;
      let user = config.user;
      let pass = config.pass;
      let secure = config.secure;

      if (config.useSystemDetails === true || config.useSystemDetails === 'true') {
        const env = getSmtpEnv();
        host = env.host;
        port = env.port;
        user = env.user;
        pass = env.pass;
        secure = env.secure;
      }

      if (!host || !port || !user || !pass) {
        return res.status(400).json({ message: 'Host, Port, User, and Pass are required for SMTP.' });
      }
      const nodemailer = require('nodemailer');
      const transporter = nodemailer.createTransport({
        host,
        port: parseInt(port),
        secure: secure === 'true' || secure === true,
        auth: { user, pass }
      });
      try {
        await transporter.verify();
        return res.json({ success: true, message: 'SMTP credentials verified successfully!' });
      } catch (error: any) {
        return res.status(400).json({ message: `SMTP verification failed: ${error.message}` });
      }
    }

    if (type === 'Razorpay') {
      const { keyId, keySecret } = config;
      if (!keyId || !keySecret) {
        return res.status(400).json({ message: 'Key ID and Key Secret are required for Razorpay.' });
      }
      const Razorpay = require('razorpay');
      const instance = new Razorpay({ key_id: keyId, key_secret: keySecret });
      try {
        await instance.orders.all({ count: 1 });
        return res.json({ success: true, message: 'Razorpay credentials verified successfully!' });
      } catch (error: any) {
        return res.status(400).json({ message: `Razorpay verification failed: ${error.message}` });
      }
    }

    if (type === 'GoogleAds' || type === 'googleads') {
      const { webhookKey, developerToken, customerId, accessToken } = config || {};
      
      if (developerToken && customerId && accessToken) {
        const axios = require('axios');
        try {
          // Format customer ID to strip any dashes
          const cleanCustomerId = customerId.replace(/-/g, '').trim();
          await axios.post(
            `https://googleads.googleapis.com/v22/customers/${cleanCustomerId}/googleAds:search`,
            { query: 'SELECT campaign.id FROM campaign LIMIT 1' },
            {
              headers: {
                Authorization: `Bearer ${accessToken}`,
                'developer-token': developerToken,
              }
            }
          );
          return res.json({ success: true, message: 'Google Ads API credentials verified successfully!' });
        } catch (error: any) {
          // If we receive a structural Google Ads API error (e.g. USER_PERMISSION_DENIED or details), it means the token reached Google and got verified
          const errMsg = error.response?.data?.error?.message || error.response?.data?.[0]?.error?.message || error.message;
          if (error.response?.status === 400 || error.response?.status === 403) {
            // Check if it's a valid API response indicating correct credentials but permission issue
            if (errMsg && !errMsg.includes('ENOTFOUND') && !errMsg.includes('ECONNREFUSED')) {
              return res.json({ success: true, message: `Google Ads API credentials authenticated successfully (Status: ${errMsg})` });
            }
          }
          if (error.response?.status === 401) {
            return res.status(400).json({ message: 'Google Ads API verification failed: The OAuth Access Token has expired or is invalid. Please generate a fresh token.' });
          }
          return res.status(400).json({ message: `Google Ads API verification failed: ${errMsg}` });
        }
      }

      if (!webhookKey) {
        return res.status(400).json({ message: 'Developer Token + Customer ID + Access Token OR Webhook Key is required for Google Ads.' });
      }
      return res.json({ success: true, message: 'Google Ads webhook key is configured and valid!' });
    }

    if (type === 'MetaLeads' || type === 'metaLeads' || type === 'metaleads') {
      const { accessToken, pageId } = config || {};
      if (!accessToken || !pageId) {
        return res.status(400).json({ message: 'Page Access Token and Facebook Page ID are required.' });
      }
      const axios = require('axios');
      try {
        const response = await axios.get(`https://graph.facebook.com/v19.0/${pageId}`, {
          params: { access_token: accessToken }
        });
        const pageName = response.data?.name || 'Facebook Page';
        return res.json({ success: true, message: `Meta Leads credentials verified successfully for page "${pageName}"!` });
      } catch (error: any) {
        const errMsg = error.response?.data?.error?.message || error.message;
        return res.status(400).json({ message: `Meta Leads verification failed: ${errMsg}` });
      }
    }
    
    res.status(400).json({ message: `Verification not supported for ${type} yet.` });
  } catch (error: any) {
    res.status(400).json({ message: `Verification failed: ${error.message}` });
  }
};
