import { Router } from 'express';
import {
  createAdCampaign,
  getAdCampaigns,
  getAdCampaignById,
  updateAdCampaign,
  deleteAdCampaign,
  pushAdCampaign,
  pauseAdCampaign,
  syncAdMetrics,
  getAdsSummary,
  addAdVariant,
  resumeAdCampaign,
} from '../controllers/adCampaign.controller';
import { authenticate, authorize, checkPermission } from '../middleware/auth';

const router = Router();

router.use(authenticate);
router.use(authorize(['ADMIN', 'MARKETING_TEAM']));

// ─── SUMMARY ────────────────────────────────────────────────────────────────
router.get('/summary', checkPermission('marketing', 'read'), getAdsSummary);

// ─── CRUD ────────────────────────────────────────────────────────────────────
router.post('/',    checkPermission('marketing', 'write'),  createAdCampaign);
router.get('/',    checkPermission('marketing', 'read'),    getAdCampaigns);
router.get('/:id', checkPermission('marketing', 'read'),    getAdCampaignById);
router.put('/:id', checkPermission('marketing', 'edit'),    updateAdCampaign);
router.delete('/:id', checkPermission('marketing', 'delete'), deleteAdCampaign);

// ─── ACTIONS ────────────────────────────────────────────────────────────────
router.post('/:id/push',     checkPermission('marketing', 'write'), pushAdCampaign);
router.post('/:id/pause',    checkPermission('marketing', 'edit'),  pauseAdCampaign);
router.post('/:id/resume',   checkPermission('marketing', 'edit'),  resumeAdCampaign);
router.post('/:id/sync',     checkPermission('marketing', 'write'), syncAdMetrics);
router.post('/:id/variants', checkPermission('marketing', 'write'), addAdVariant);

export default router;
