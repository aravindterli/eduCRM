import { Request, Response } from 'express';
import LeadService from '../services/lead.service';
import CommunicationService from '../services/communication.service';
import twilio from 'twilio';
import prisma from '../config/prisma';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import axios from 'axios';
import TenantService from '../services/tenant.service';
import ConnectorCredentials, { getTwilioEnv, getMetaVerifyTokenEnv } from '../utils/connectorCredentials';
import { ConnectorNotConfiguredError } from '../utils/connectorError';

export const getLeadFormStructure = async (req: any, res: Response) => {
  try {
    const template = await TenantService.getActiveFormTemplate(req.tenantId, req.sector);
    res.json(template || null);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const createLead = async (req: any, res: Response) => {
  try {
    const lead = await LeadService.createLead(req.tenantId, req.body);
    res.status(201).json(lead);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const createPublicLead = async (req: Request, res: Response) => {
  try {
    const { tenantId, ...leadData } = req.body;
    if (!tenantId) return res.status(400).json({ message: 'tenantId is required for public applications' });
    const result = await LeadService.handlePublicApplication(tenantId, leadData);
    res.status(201).json({
      success: true,
      leadId: result.lead.id,
      applicationId: result.applicationId,
      lead: result.lead
    });
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const getLeads = async (req: any, res: Response) => {
  try {
    const { page, limit, stage, assignedId, tag, sortBy, sortOrder, name, email, interestedCatalogId } = req.query;
    const result = await LeadService.getAllLeads(req.tenantId, {
      page,
      limit,
      stage,
      assignedId,
      tag,
      sortBy,
      sortOrder,
      name,
      email,
      interestedCatalogId
    }, req.user);
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getLeadDetail = async (req: any, res: Response) => {
  try {
    const lead = await LeadService.getLeadById(req.tenantId, req.params.id);
    if (!lead) return res.status(404).json({ message: 'Lead not found' });
    res.json(lead);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const addLeadNote = async (req: any, res: Response) => {
  try {
    const { content, type } = req.body;
    if (!content) return res.status(400).json({ message: 'Content is required' });
    const note = await LeadService.addNote(req.tenantId, req.params.id, content, type, req.user.id);
    res.status(201).json(note);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const logLeadInteraction = async (req: any, res: Response) => {
  try {
    const { type, message, direction, duration, result } = req.body;
    if (!type || !message) return res.status(400).json({ message: 'Type and message are required' });
    const interaction = await LeadService.logInteraction(req.tenantId, req.params.id, {
      type,
      message,
      direction: direction || 'OUTBOUND',
      duration: duration ? Number(duration) : undefined,
      result,
      assignedId: req.user.id
    });
    res.status(201).json(interaction);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const updateLead = async (req: any, res: Response) => {
  try {
    const lead = await LeadService.updateLead(req.tenantId, req.params.id, req.body, req.user?.id);
    res.json(lead);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteLead = async (req: any, res: Response) => {
  try {
    await LeadService.deleteLead(req.tenantId, req.params.id);
    res.json({ success: true, message: 'Lead deleted successfully' });
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const getLeadStats = async (req: any, res: Response) => {
  try {
    const stats = await LeadService.getLeadStats(req.tenantId, req.user?.id, req.user?.role?.type);
    res.json(stats);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

import ImportService from '../services/import.service';
import MetaService from '../services/meta.service';

export const importLeads = async (req: any, res: Response) => {
  try {
    const results = await ImportService.importLeadsFromCSV(req.tenantId, req.body.leads);
    res.json(results);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const sendLeadTemplate = async (req: any, res: Response) => {
  try {
    const { templateId } = req.body;
    const lead = await LeadService.getLeadById(req.tenantId, req.params.id);
    if (!lead) return res.status(404).json({ message: 'Lead not found' });

    const template = await prisma.messageTemplate.findFirst({ 
      where: { id: templateId, tenantId: req.tenantId } 
    });
    if (!template) return res.status(404).json({ message: 'Template not found' });

    // Personalize template with full set of variables
    const variables: Record<string, string> = {
      name: lead.name || '',
      email: lead.email || '',
      phone: lead.phone || '',
      location: lead.location || '',
      leadSource: lead.leadSource || '',
      programName: (lead as any).catalog?.name || 'N/A',
      program: (lead as any).catalog?.name || 'N/A',
      date: new Date().toLocaleDateString(),
    };

    const formatText = (text: string) => {
      if (!text) return '';
      return text
        .replace(/\${(\w+)}/g, (match, key) => variables[key] !== undefined ? variables[key] : match)
        .replace(/{{(\w+)}}/g, (match, key) => variables[key] !== undefined ? variables[key] : match);
    };

    const messageContent = formatText(template.content);

    let result;
    if (template.channel === 'WHATSAPP') {
      if (!lead.phone) return res.status(400).json({ message: 'Lead has no phone number' });
      result = await CommunicationService.sendWhatsApp(req.tenantId, lead.phone, messageContent, lead.id, undefined, template.name, template.id);
    } else if (template.channel === 'SMS') {
      if (!lead.phone) return res.status(400).json({ message: 'Lead has no phone number' });
      result = await CommunicationService.sendSMS(req.tenantId, lead.phone, messageContent, lead.id, template.id);
    } else if (template.channel === 'EMAIL') {
      if (!lead.email) return res.status(400).json({ message: 'Lead has no email' });
      result = await CommunicationService.sendEmail(req.tenantId, lead.email, template.name, variables, lead.id, template.id);
    }

    if (result && !result.success) {
      if (result.connectorError) {
        return res.status(422).json({
          code: 'CONNECTOR_NOT_CONFIGURED',
          connector: result.connector,
          message: result.error
        });
      }
      return res.status(500).json({ message: result.error });
    }

    // Increment template usage count on successful send
    try {
      await prisma.messageTemplate.update({
        where: { id: template.id },
        data: { usageCount: { increment: 1 } }
      });
    } catch (err: any) {
      console.error('Failed to increment template usage count:', err.message);
    }

    res.json({ success: true, message: 'Message queued for dispatch' });
  } catch (error: any) {
    if (error instanceof ConnectorNotConfiguredError) {
      return res.status(422).json({
        code: 'CONNECTOR_NOT_CONFIGURED',
        connector: error.connector,
        message: error.message
      });
    }
    res.status(500).json({ message: error.message });
  }
};

export const bulkSendWhatsApp = async (req: any, res: Response) => {
  try {
    const { leadIds, message, imageUrl, templateName } = req.body;
    if (!leadIds || !Array.isArray(leadIds) || (!message && !templateName)) {
      return res.status(400).json({ message: 'Lead IDs and message are required' });
    }

    const leads = await prisma.lead.findMany({
      where: { id: { in: leadIds }, tenantId: req.tenantId }
    });

    const results = [];
    let hasConnectorError = false;
    let connectorErrorDetails: any = null;

    for (const lead of leads) {
      if (!lead.phone) {
        results.push({ leadId: lead.id, name: lead.name, success: false, error: 'No phone number' });
        continue;
      }

      const variables: Record<string, string> = {
        name: lead.name || '',
        email: lead.email || '',
        phone: lead.phone || '',
        location: lead.location || '',
        leadSource: lead.leadSource || '',
        programName: (lead as any).catalog?.name || 'N/A',
        program: (lead as any).catalog?.name || 'N/A',
        date: new Date().toLocaleDateString(),
      };
      const formatText = (text: string) => {
        if (!text) return '';
        return text
          .replace(/\${(\w+)}/g, (match, key) => variables[key] !== undefined ? variables[key] : match)
          .replace(/{{(\w+)}}/g, (match, key) => variables[key] !== undefined ? variables[key] : match);
      };

      const personalizedMessage = message ? formatText(message) : '';

      try {
        const result = await CommunicationService.sendWhatsApp(req.tenantId, lead.phone, personalizedMessage, lead.id, imageUrl, templateName);
        if (result.success) {
          results.push({ leadId: lead.id, name: lead.name, success: true });
        } else {
          results.push({ 
            leadId: lead.id, 
            name: lead.name, 
            success: false, 
            error: result.error,
            connectorError: result.connectorError,
            connector: result.connector
          });
          if (result.connectorError) {
            hasConnectorError = true;
            connectorErrorDetails = result;
          }
        }
      } catch (error: any) {
        results.push({ leadId: lead.id, name: lead.name, success: false, error: error.message });
      }
    }

    if (hasConnectorError && results.every(r => !r.success)) {
      return res.status(422).json({
        code: 'CONNECTOR_NOT_CONFIGURED',
        connector: connectorErrorDetails.connector,
        message: connectorErrorDetails.error
      });
    }

    if (templateName) {
      const successfulCount = results.filter(r => r.success).length;
      if (successfulCount > 0) {
        try {
          await prisma.messageTemplate.updateMany({
            where: { tenantId: req.tenantId, name: templateName },
            data: { usageCount: { increment: successfulCount } }
          });
        } catch (err: any) {
          console.error('Failed to increment bulk template usage count:', err.message);
        }
      }
    }

    res.json({ success: true, results });
  } catch (error: any) {
    if (error instanceof ConnectorNotConfiguredError) {
      return res.status(422).json({
        code: 'CONNECTOR_NOT_CONFIGURED',
        connector: error.connector,
        message: error.message
      });
    }
    res.status(500).json({ message: error.message });
  }
};

export const bulkSendLeadCommunication = async (req: any, res: Response) => {
  try {
    const { leadIds, channel, subject, message, imageUrl, templateName, cc, bcc, attachments } = req.body;
    if (!leadIds || !Array.isArray(leadIds) || leadIds.length === 0 || !channel || !message) {
      return res.status(400).json({ message: 'Lead IDs, channel, and message are required' });
    }

    if (channel === 'EMAIL' && !subject) {
      return res.status(400).json({ message: 'Subject is required for Email' });
    }

    const leads = await prisma.lead.findMany({
      where: { id: { in: leadIds }, tenantId: req.tenantId }
    });

    const results = [];
    let hasConnectorError = false;
    let connectorErrorDetails: any = null;

    // Check connector credentials first to raise error if not configured
    try {
      if (channel === 'EMAIL') {
        await ConnectorCredentials.getSmtp(req.tenantId);
      } else if (channel === 'SMS') {
        await ConnectorCredentials.getTwilio(req.tenantId);
      } else if (channel === 'WHATSAPP') {
        await ConnectorCredentials.getMeta(req.tenantId);
      }
    } catch (error: any) {
      if (error instanceof ConnectorNotConfiguredError) {
        return res.status(422).json({
          code: 'CONNECTOR_NOT_CONFIGURED',
          connector: error.connector,
          message: error.message
        });
      }
      return res.status(500).json({ message: error.message });
    }

    for (const lead of leads) {
      // Helper function to dynamically personalize strings
      const personalize = (text: string) => {
        if (!text) return '';
        const variables: Record<string, string> = {
          name: lead.name || '',
          email: lead.email || '',
          phone: lead.phone || '',
          location: lead.location || '',
          leadSource: lead.leadSource || '',
          programName: (lead as any).catalog?.name || 'N/A',
          program: (lead as any).catalog?.name || 'N/A',
          date: new Date().toLocaleDateString(),
        };
        return text
          .replace(/\${(\w+)}/g, (match, key) => variables[key] !== undefined ? variables[key] : match)
          .replace(/{{(\w+)}}/g, (match, key) => variables[key] !== undefined ? variables[key] : match);
      };

      if (channel === 'EMAIL') {
        if (!lead.email) {
          results.push({ leadId: lead.id, name: lead.name, success: false, error: 'No email address' });
          continue;
        }
        const personalizedSubject = personalize(subject);
        const personalizedMessage = personalize(message);

        try {
          const result = await CommunicationService.sendCustomEmail(
            req.tenantId,
            lead.email,
            personalizedSubject,
            personalizedMessage,
            lead.id,
            attachments,
            cc,
            bcc
          );
          if (result.success) {
            results.push({ leadId: lead.id, name: lead.name, success: true });
          } else {
            results.push({ 
              leadId: lead.id, 
              name: lead.name, 
              success: false, 
              error: result.error, 
              connectorError: result.connectorError, 
              connector: result.connector 
            });
            if (result.connectorError) {
              hasConnectorError = true;
              connectorErrorDetails = result;
            }
          }
        } catch (err: any) {
          results.push({ leadId: lead.id, name: lead.name, success: false, error: err.message });
        }
      } else if (channel === 'SMS') {
        if (!lead.phone) {
          results.push({ leadId: lead.id, name: lead.name, success: false, error: 'No phone number' });
          continue;
        }
        const personalizedMessage = personalize(message);

        try {
          const result = await CommunicationService.sendSMS(req.tenantId, lead.phone, personalizedMessage, lead.id);
          if (result.success) {
            results.push({ leadId: lead.id, name: lead.name, success: true });
          } else {
            results.push({ 
              leadId: lead.id, 
              name: lead.name, 
              success: false, 
              error: result.error, 
              connectorError: result.connectorError, 
              connector: result.connector 
            });
            if (result.connectorError) {
              hasConnectorError = true;
              connectorErrorDetails = result;
            }
          }
        } catch (err: any) {
          results.push({ leadId: lead.id, name: lead.name, success: false, error: err.message });
        }
      } else if (channel === 'WHATSAPP') {
        if (!lead.phone) {
          results.push({ leadId: lead.id, name: lead.name, success: false, error: 'No phone number' });
          continue;
        }
        const personalizedMessage = personalize(message);

        try {
          const result = await CommunicationService.sendWhatsApp(req.tenantId, lead.phone, personalizedMessage, lead.id, imageUrl, templateName);
          if (result.success) {
            results.push({ leadId: lead.id, name: lead.name, success: true });
          } else {
            results.push({ 
              leadId: lead.id, 
              name: lead.name, 
              success: false, 
              error: result.error, 
              connectorError: result.connectorError, 
              connector: result.connector 
            });
            if (result.connectorError) {
              hasConnectorError = true;
              connectorErrorDetails = result;
            }
          }
        } catch (err: any) {
          results.push({ leadId: lead.id, name: lead.name, success: false, error: err.message });
        }
      }
    }

    if (hasConnectorError && results.every(r => !r.success)) {
      return res.status(422).json({
        code: 'CONNECTOR_NOT_CONFIGURED',
        connector: connectorErrorDetails.connector,
        message: connectorErrorDetails.error
      });
    }

    if (templateName) {
      const successfulCount = results.filter(r => r.success).length;
      if (successfulCount > 0) {
        try {
          await prisma.messageTemplate.updateMany({
            where: { tenantId: req.tenantId, name: templateName },
            data: { usageCount: { increment: successfulCount } }
          });
        } catch (err: any) {
          console.error('Failed to increment bulk template usage count:', err.message);
        }
      }
    }

    res.json({ success: true, results });
  } catch (error: any) {
    if (error instanceof ConnectorNotConfiguredError) {
      return res.status(422).json({
        code: 'CONNECTOR_NOT_CONFIGURED',
        connector: error.connector,
        message: error.message
      });
    }
    res.status(500).json({ message: error.message });
  }
};

// WhatsApp Media Upload Configuration
const whatsappUploadDir = path.join(__dirname, '../../uploads/whatsapp');
if (!fs.existsSync(whatsappUploadDir)) {
  fs.mkdirSync(whatsappUploadDir, { recursive: true });
}

const whatsappStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, whatsappUploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'wa-' + uniqueSuffix + path.extname(file.originalname));
  }
});

export const whatsappMediaUpload = multer({
  storage: whatsappStorage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPG, PNG, WEBP and GIF are allowed.'));
    }
  }
});

export const uploadWhatsAppMedia = async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    // Construct the public URL for the image
    // Note: In production, this should be the full domain URL
    const baseUrl = process.env.BACKEND_URL || `${req.protocol}://${req.get('host')}`;
    const imageUrl = `${baseUrl}/uploads/whatsapp/${req.file.filename}`;

    res.status(201).json({
      success: true,
      url: imageUrl,
      filename: req.file.filename
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// Email Attachment Upload Configuration
const emailAttachmentDir = path.join(__dirname, '../../uploads/attachments');
if (!fs.existsSync(emailAttachmentDir)) {
  fs.mkdirSync(emailAttachmentDir, { recursive: true });
}

const emailAttachmentStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, emailAttachmentDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'att-' + uniqueSuffix + path.extname(file.originalname));
  }
});

export const emailAttachmentUpload = multer({
  storage: emailAttachmentStorage,
  limits: { fileSize: 25 * 1024 * 1024 } // 25MB limit
});

export const uploadEmailAttachment = async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    res.status(201).json({
      success: true,
      filename: req.file.originalname,
      filenameInStorage: req.file.filename
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const reactivateLead = async (req: any, res: Response) => {
  try {
    const lead = await LeadService.reactivateLead(req.tenantId, req.params.id, req.user.id);
    res.json(lead);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const googleAdsWebhook = async (req: Request, res: Response) => {
  try {
    const { user_column_data, google_key } = req.body;
    let tenantIdStr = (req.query.tenantId || req.body.tenantId) as string;

    if (!tenantIdStr) {
      const firstTenant = await prisma.tenant.findFirst();
      tenantIdStr = firstTenant?.id || '';
    }

    // 1. Security check — verify against tenant-specific key if tenantId provided, else global env
    let expectedKey = process.env.GOOGLE_ADS_WEBHOOK_KEY || '';
    if (tenantIdStr) {
      try {
        const creds = await ConnectorCredentials.getGoogleAds(tenantIdStr);
        expectedKey = creds.webhookKey || expectedKey;
      } catch (_) { /* fall back to env key */ }
    }

    if (!expectedKey || google_key !== expectedKey) {
      return res.status(401).json({ message: 'Invalid Google Key' });
    }

    // 2. Parse data
    const userColumnData = Array.isArray(user_column_data) ? user_column_data : [];
    const leadData: any = {
      leadSource: 'Google Ads'
    };

    let firstName = '';
    let lastName = '';

    userColumnData.forEach((field: any) => {
      if (!field || !field.column_id) return;
      const colId = field.column_id;
      const val = field.string_value;

      if (colId === 'FULL_NAME') leadData.name = val;
      else if (colId === 'FIRST_NAME') firstName = val;
      else if (colId === 'LAST_NAME') lastName = val;
      else if (colId === 'PHONE_NUMBER' || colId === 'WORK_PHONE') leadData.phone = val;
      else if (colId === 'EMAIL' || colId === 'WORK_EMAIL') leadData.email = val;
      else if (colId === 'CITY') leadData.location = val;
      else if (colId === 'POSTAL_CODE' && !leadData.location) leadData.location = val;
      else if (colId === 'QUALIFICATION') leadData.qualification = val;
    });

    if (!leadData.name && (firstName || lastName)) {
      leadData.name = [firstName, lastName].filter(Boolean).join(' ');
    }

    const isTest = !!req.body.is_test;
    if (isTest) {
      leadData.name = leadData.name ? `${leadData.name} [Test Lead]` : 'Google Ads Test Lead';
    }

    // Sane fallbacks to guarantee database validation does not fail
    if (!leadData.name) leadData.name = 'Google Ads Lead';
    if (!leadData.phone) leadData.phone = '+910000000000';

    // 3. Auto-link to the latest active Google Ads campaign within the current tenant only
    const campaign = await prisma.campaign.findFirst({
      where: {
        tenantId: tenantIdStr,
        source: { contains: 'Google', mode: 'insensitive' },
        OR: [
          { endDate: null },
          { endDate: { gte: new Date() } }
        ]
      },
      orderBy: { createdAt: 'desc' }
    });
    if (campaign) leadData.campaignId = campaign.id;

    // Save metadata in additionalData
    leadData.additionalData = {
      googleAds: {
        leadId: req.body.lead_id,
        campaignId: req.body.campaign_id,
        adGroupId: req.body.adgroup_id,
        creativeId: req.body.creative_id,
        formId: req.body.form_id,
        gclId: req.body.gcl_id,
        isTest: isTest,
        apiVersion: req.body.api_version
      }
    };

    // 4. Process lead under the correct tenantId
    const lead = await LeadService.handlePublicApplication(tenantIdStr, leadData);

    res.status(200).json({ success: true, lead_id: lead.lead.id, campaign: campaign?.name || null });
  } catch (error: any) {
    console.error('Google Ads Webhook Error:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

export const metaWebhook = async (req: Request, res: Response) => {
  console.log('[MetaWebhook] Incoming Request:', {
    method: req.method,
    query: req.query,
    body: JSON.stringify(req.body, null, 2),
    headers: req.headers['x-hub-signature-256'] ? 'Present' : 'Missing'
  });

  // Handle GET verification (handshake)
  if (req.method === 'GET') {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];

    if (mode === 'subscribe' && token === getMetaVerifyTokenEnv()) {
      return res.status(200).send(challenge);
    } else {
      return res.sendStatus(403);
    }
  }

  // Handle POST notification
  try {
    const entries = req.body.entry;
    if (!entries) return res.sendStatus(400);

    const tenantIdStr = (req.query.tenantId || req.body.tenantId) as string;

    for (const entry of entries) {
      for (const change of (entry.changes || [])) {
        if (change.field !== 'leadgen') continue;

        const leadgenId = change.value?.leadgen_id;
        const pageId    = change.value?.page_id;

        console.log(`[MetaWebhook] Processing leadgen_id=${leadgenId}, page_id=${pageId}`);

        // Fetch full lead data from Meta Graph API using the Page Access Token.
        // NOTE: The token stored as accessToken in tenant config must have the
        // permissions: leads_retrieval, pages_manage_metadata, pages_read_engagement.
        // If you see an OAuthException here, the Page Access Token is missing those scopes.
        try {
          const fbData = await MetaService.fetchLeadData(leadgenId, tenantIdStr);
          console.log('[MetaWebhook] Fetched lead data from Meta:', JSON.stringify(fbData));
          await MetaService.processLead(fbData, tenantIdStr);
        } catch (fetchError: any) {
          // Log the exact Meta API error so the user can identify which permission is missing
          const metaError = fetchError.message || String(fetchError);
          console.error(`[MetaWebhook] Failed to fetch lead ${leadgenId} from Graph API:`, metaError);
          // Still acknowledge receipt to Meta so it does not keep retrying
        }
      }
    }

    res.status(200).json({ success: true });
  } catch (error: any) {
    console.error('[MetaWebhook] Error:', error.response?.data || error.message);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

export const subscribeToMetaPage = async (req: Request, res: Response) => {
  try {
    const { pageId } = req.body;
    if (!pageId) return res.status(400).json({ message: 'pageId is required' });

    console.log(`[MetaWebhook] Subscribing app to Page ID: ${pageId}`);
    const result = await MetaService.subscribePage(pageId);

    res.status(200).json({
      success: true,
      message: 'Successfully subscribed to Page leadgen field',
      meta_response: result
    });
  } catch (error: any) {
    console.error('Meta Subscription Error:', error.response?.data || error.message);
    res.status(500).json({ message: error.message || 'Internal Server Error' });
  }
};

export const syncMetaLeads = async (req: Request, res: Response) => {
  try {
    const { formId } = req.body;
    if (!formId) return res.status(400).json({ message: 'formId is required' });

    console.log(`[MetaSync] Starting manual sync for Form ID: ${formId}`);

    const response = await MetaService.fetchHistoricalLeads(formId);
    const leads = response.data;

    if (!leads || !Array.isArray(leads)) {
      return res.status(200).json({ success: true, count: 0, message: 'No leads found' });
    }

    let successCount = 0;
    for (const lead of leads) {
      try {
        const processed = await MetaService.processLead(lead);
        if (processed) successCount++;
      } catch (err) {
        console.error(`[MetaSync] Failed to process lead ${lead.id}:`, err);
      }
    }

    res.json({
      success: true,
      count: successCount,
      totalFound: leads.length,
      message: `Successfully synced ${successCount} out of ${leads.length} leads.`
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getMetaPages = async (req: Request, res: Response) => {
  try {
    const data = await MetaService.fetchUserPages();
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getMetaForms = async (req: Request, res: Response) => {
  try {
    const { pageId } = req.params;
    const data = await MetaService.fetchLeadForms(pageId);
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getLeadMessages = async (req: any, res: Response) => {
  try {
    const messages = await prisma.communicationLog.findMany({
      where: {
        tenantId: req.tenantId,
        leadId: req.params.id,
        type: { in: ['SMS', 'WHATSAPP', 'RCS'] }
      },
      orderBy: { timestamp: 'desc' }
    });
    res.json(messages);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const sendLeadMessage = async (req: any, res: Response) => {
  try {
    const { message, channel } = req.body;
    if (!message) return res.status(400).json({ message: 'Message is required' });
    
    const lead = await LeadService.getLeadById(req.tenantId, req.params.id);
    if (!lead) return res.status(404).json({ message: 'Lead not found' });
    if (!lead.phone) return res.status(400).json({ message: 'Lead has no phone number' });

    let result;
    if (channel === 'WHATSAPP') {
      result = await CommunicationService.sendWhatsApp(req.tenantId, lead.phone, message, lead.id);
    } else {
      result = await CommunicationService.sendSMS(req.tenantId, lead.phone, message, lead.id);
    }

    if (result.success) {
      res.json({ success: true, message: 'Message sent' });
    } else if (result.connectorError) {
      res.status(422).json({
        code: 'CONNECTOR_NOT_CONFIGURED',
        connector: result.connector,
        message: result.error
      });
    } else {
      res.status(500).json({ success: false, error: result.error });
    }
  } catch (error: any) {
    if (error instanceof ConnectorNotConfiguredError) {
      return res.status(422).json({
        code: 'CONNECTOR_NOT_CONFIGURED',
        connector: error.connector,
        message: error.message
      });
    }
    res.status(500).json({ message: error.message });
  }
};

export const getLeadCalls = async (req: any, res: Response) => {
  try {
    const calls = await prisma.communicationLog.findMany({
      where: {
        tenantId: req.tenantId,
        leadId: req.params.id,
        type: 'CALL'
      },
      orderBy: { timestamp: 'desc' }
    });
    res.json(calls);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const initiateLeadCall = async (req: any, res: Response) => {
  try {
    const { duration, result: callResult } = req.body;
    
    const lead = await LeadService.getLeadById(req.tenantId, req.params.id);
    if (!lead) return res.status(404).json({ message: 'Lead not found' });

    // Simulate call by logging it
    const interaction = await LeadService.logInteraction(req.tenantId, req.params.id, {
      type: 'CALL',
      message: `Call with ${lead.name}`,
      direction: 'OUTBOUND',
      duration: duration ? Number(duration) : undefined,
      result: callResult || 'CONNECTED',
      assignedId: req.user.id
    });

    res.status(201).json(interaction);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getTwilioToken = async (req: any, res: Response) => {
  try {
    const creds = await ConnectorCredentials.getTwilio(req.tenantId);

    if (!creds.apiKey || !creds.apiSecret) {
      return res.status(422).json({
        code: 'CONNECTOR_NOT_CONFIGURED',
        connector: 'Twilio',
        message: 'Please configure your Twilio API Key and API Secret in Settings → Connectors to enable browser calling.'
      });
    }

    const identity = req.user.id;
    const token = new twilio.jwt.AccessToken(
      creds.accountSid,
      creds.apiKey,
      creds.apiSecret,
      { identity: identity }
    );

    const grant = new twilio.jwt.AccessToken.VoiceGrant({
      outgoingApplicationSid: creds.twimlAppSid,
      incomingAllow: true
    });
    token.addGrant(grant);

    res.json({ token: token.toJwt() });
  } catch (error: any) {
    if (error instanceof ConnectorNotConfiguredError) {
      return res.status(422).json({
        code: 'CONNECTOR_NOT_CONFIGURED',
        connector: error.connector,
        message: error.message
      });
    }
    res.status(500).json({ message: error.message });
  }
};

export const handleTwilioVoice = async (req: any, res: Response) => {
  console.log('[Twilio Voice] Received request:', req.body);
  const VoiceResponse = twilio.twiml.VoiceResponse;
  const response = new VoiceResponse();

  const to = req.body.To;
  const userId = req.body.UserId;

  if (to) {
    // Use tenant config first, fall back to system .env for webhook context
    let callerPhoneNumber = '';
    try {
      if (req.tenantId) {
        const creds = await ConnectorCredentials.getTwilio(req.tenantId);
        callerPhoneNumber = creds.phoneNumber;
      }
    } catch (_) {
      // Webhook context: fall back to system .env
      callerPhoneNumber = getTwilioEnv().phoneNumber;
    }

    const dial = response.dial({ callerId: callerPhoneNumber });
    dial.number({
      statusCallbackEvent: ['answered', 'completed'],
      statusCallback: `${process.env.BACKEND_URL}/api/v1/leads/twilio/status?userId=${userId}`,
      statusCallbackMethod: 'POST'
    }, to);
  } else {
    response.say('No destination provided.');
  }

  res.type('text/xml');
  res.send(response.toString());
};

export const handleTwilioStatus = async (req: Request, res: Response) => {
  const { userId } = req.query;
  const { CallStatus } = req.body;
  
  console.log(`[Twilio Status] Call status for user ${userId}:`, CallStatus);
  
  if (userId) {
    const { emitToUser } = require('../src/config/socket');
    emitToUser(userId as string, 'twilio:callStatus', { status: CallStatus });
  }
  
  res.sendStatus(200);
};
