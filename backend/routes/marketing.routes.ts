import { Router } from 'express';
import {
  // Direct campaigns
  createDirectCampaign,
  getDirectCampaigns,
  updateDirectCampaign,
  deleteDirectCampaign,
  executeCampaign,
  pauseCampaign,
  getCampaignProgress,
  getAnalytics,
  previewAudience,
  // Social campaigns
  createSocialCampaign,
  getSocialCampaigns,
  updateSocialCampaign,
  deleteSocialCampaign,
  publishSocialCampaign,
  getSocialAnalytics,
  syncSocialAnalytics,
  // Backward compat
  getCampaigns,
} from '../controllers/marketing.controller';
import { authenticate, authorize, checkPermission } from '../middleware/auth';
import { trackOpen, trackClick } from '../controllers/marketing.controller';

const router = Router();

// Public link/email tracking endpoints (No JWT required)
router.get('/track/open/:id', trackOpen);
router.get('/track/click/:id', trackClick);

router.use(authenticate);
router.use(authorize(['ADMIN', 'MARKETING_TEAM']));

// ─── AUDIENCE PREVIEW (shared utility) ──────────────────────────────────────
router.post('/audience-preview', checkPermission('marketing', 'read'), previewAudience);

// ─── DIRECT CAMPAIGN ROUTES ──────────────────────────────────────────────────
router.post(  '/direct',              checkPermission('marketing', 'write'),  createDirectCampaign);
router.get(   '/direct',              checkPermission('marketing', 'read'),   getDirectCampaigns);
router.put(   '/direct/:id',          checkPermission('marketing', 'edit'),   updateDirectCampaign);
router.delete('/direct/:id',          checkPermission('marketing', 'delete'), deleteDirectCampaign);
router.post(  '/direct/:id/execute',  checkPermission('marketing', 'write'),  executeCampaign);
router.post(  '/direct/:id/pause',    checkPermission('marketing', 'edit'),   pauseCampaign);
router.get(   '/direct/:id/progress', checkPermission('marketing', 'read'),   getCampaignProgress);
router.get(   '/direct/:id/analytics',checkPermission('marketing', 'read'),   getAnalytics);

// ─── SOCIAL CAMPAIGN ROUTES ──────────────────────────────────────────────────
router.post(  '/social',                       checkPermission('marketing', 'write'),  createSocialCampaign);
router.get(   '/social',                       checkPermission('marketing', 'read'),   getSocialCampaigns);
router.put(   '/social/:id',                   checkPermission('marketing', 'edit'),   updateSocialCampaign);
router.delete('/social/:id',                   checkPermission('marketing', 'delete'), deleteSocialCampaign);
router.post(  '/social/:id/publish',           checkPermission('marketing', 'write'),  publishSocialCampaign);
router.get(   '/social/:id/analytics',         checkPermission('marketing', 'read'),   getSocialAnalytics);
router.post(  '/social/:id/analytics/sync',    checkPermission('marketing', 'write'),  syncSocialAnalytics);

// ─── BACKWARD COMPATIBILITY ──────────────────────────────────────────────────
router.get('/', checkPermission('marketing', 'read'), getCampaigns);
router.post('/:id/execute', checkPermission('marketing', 'write'), executeCampaign);
router.get('/:id/analytics', checkPermission('marketing', 'read'), getAnalytics);

export default router;
