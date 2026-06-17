import { Router } from 'express';
import { createCampaign, getCampaigns, executeCampaign, getAnalytics } from '../controllers/marketing.controller';
import { authenticate, authorize, checkPermission } from '../middleware/auth';

const router = Router();

router.use(authenticate);
router.use(authorize(['ADMIN', 'MARKETING_TEAM']));

router.post('/', checkPermission('marketing', 'write'), createCampaign);
router.get('/', checkPermission('marketing', 'read'), getCampaigns);
router.post('/:id/execute', checkPermission('marketing', 'write'), executeCampaign);
router.get('/:id/analytics', checkPermission('marketing', 'read'), getAnalytics);

export default router;
