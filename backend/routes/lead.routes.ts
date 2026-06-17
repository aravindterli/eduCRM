import express, { Router } from 'express';
import { createLead, createPublicLead, getLeads, getLeadDetail, updateLead, deleteLead, getLeadStats, importLeads, addLeadNote, logLeadInteraction, sendLeadTemplate, reactivateLead, bulkSendWhatsApp, bulkSendLeadCommunication, whatsappMediaUpload, uploadWhatsAppMedia, emailAttachmentUpload, uploadEmailAttachment, googleAdsWebhook, metaWebhook, syncMetaLeads, getMetaPages, getMetaForms, subscribeToMetaPage, getLeadFormStructure, getLeadMessages, sendLeadMessage, getLeadCalls, initiateLeadCall, getTwilioToken, handleTwilioVoice, handleTwilioStatus } from '../controllers/lead.controller';
import { authenticate, authorize, checkPermission } from '../middleware/auth';
import path from 'path';

const router = Router();

// Public routes for lead ingestion
router.post('/public', createPublicLead);
router.post('/webhook/google-ads', googleAdsWebhook);
router.get('/webhook/meta', metaWebhook);
router.post('/webhook/meta', metaWebhook);
router.post('/webhook/meta/sync', syncMetaLeads);
router.post('/webhook/meta/subscribe', subscribeToMetaPage);
router.get('/meta/pages', getMetaPages);
router.get('/meta/forms/:pageId', getMetaForms);
router.post('/twilio/voice', handleTwilioVoice);
router.post('/twilio/status', handleTwilioStatus);

router.use(authenticate);
router.use('/uploads/whatsapp', express.static(path.join(__dirname, '../../uploads/whatsapp')));
router.use('/uploads/attachments', express.static(path.join(__dirname, '../../uploads/attachments')));
router.use(authorize(['ADMIN', 'MARKETING_TEAM', 'TELECALLER', 'COUNSELOR']));

router.post('/', checkPermission('leads', 'write'), createLead);
router.get('/form-structure', checkPermission('leads', 'read'), getLeadFormStructure);
router.get('/twilio/token', checkPermission('leads', 'read'), getTwilioToken);
router.get('/stats', checkPermission('leads', 'read'), getLeadStats);
router.post('/import', checkPermission('leads', 'write'), importLeads);
router.post('/bulk-whatsapp', checkPermission('broadcast', 'write'), bulkSendWhatsApp);
router.post('/bulk-communication', checkPermission('broadcast', 'write'), bulkSendLeadCommunication);
router.post('/upload-media', checkPermission('leads', 'write'), whatsappMediaUpload.single('file'), uploadWhatsAppMedia);
router.post('/upload-attachment', checkPermission('leads', 'write'), emailAttachmentUpload.single('file'), uploadEmailAttachment);
router.get('/', checkPermission('leads', 'read'), getLeads);

// ── global follow-up routes (must be before /:id wildcard) ──────────────────
router.get('/follow-ups/upcoming', checkPermission('meetings', 'read'), async (req: any, res) => {
  const FollowUpService = require('../services/followUp.service').default;
  try {
    const includeCompleted = req.query.includeCompleted === 'true';
    const userRole = req.user.role?.type || req.user.role;
    const isTeamMember = userRole === 'TELECALLER' || userRole === 'COUNSELOR' || userRole === 'STANDARDUSER';
    const data = await FollowUpService.getUpcomingFollowUps(
      isTeamMember ? req.user.id : undefined, 
      includeCompleted
    );
    res.json(data);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

router.patch('/follow-ups/:id/complete', checkPermission('meetings', 'edit'), async (req, res) => {
  const FollowUpService = require('../services/followUp.service').default;
  try {
    const data = await FollowUpService.completeFollowUp(req.params.id);
    res.json(data);
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
});

router.patch('/follow-ups/:id', checkPermission('meetings', 'edit'), async (req, res) => {
  const FollowUpService = require('../services/followUp.service').default;
  try {
    const data = await FollowUpService.updateFollowUp(req.params.id, req.body);
    res.json(data);
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
});

// ── per-lead routes ──────────────────────────────────────────────────────────
router.get('/:id/follow-ups', checkPermission('meetings', 'read'), async (req, res) => {
  const FollowUpService = require('../services/followUp.service').default;
  try {
    const data = await FollowUpService.getFollowUpsByLead(req.params.id);
    res.json(data);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/:id/follow-up', checkPermission('meetings', 'write'), async (req: any, res) => {
  const FollowUpService = require('../services/followUp.service').default;
  try {
    const data = await FollowUpService.createFollowUp(req.params.id, req.body, req.user.id);
    res.json(data);
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
});

router.post('/:id/notes', checkPermission('leads', 'edit'), addLeadNote);
router.post('/:id/log-interaction', checkPermission('leads', 'edit'), logLeadInteraction);
router.get('/:id/messages', checkPermission('leads', 'read'), getLeadMessages);
router.post('/:id/messages', checkPermission('leads', 'write'), sendLeadMessage);
router.get('/:id/calls', checkPermission('leads', 'read'), getLeadCalls);
router.post('/:id/calls', checkPermission('leads', 'write'), initiateLeadCall);
router.patch('/:id/stage', checkPermission('nurturing', 'edit'), updateLead);
router.patch('/:id', checkPermission('leads', 'edit'), updateLead);
router.delete('/:id', checkPermission('leads', 'delete'), deleteLead);
router.post('/:id/send-template', checkPermission('leads', 'write'), sendLeadTemplate);

router.post('/:id/reactivate', authenticate, checkPermission('leads', 'edit'), reactivateLead);

export default router;
