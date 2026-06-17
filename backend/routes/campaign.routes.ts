import { Router } from 'express';
import { createCampaign, getROI, updateCampaign, deleteCampaign, handleBulkBroadcast, getBroadcastHistory } from '../controllers/campaign.controller';
import { authenticate, authorize, checkPermission } from '../middleware/auth';
import multer from 'multer';

const upload = multer({ dest: 'uploads/temp/' });


const router = Router();

router.use(authenticate);
router.use(authorize(['ADMIN', 'MARKETING_TEAM']));

router.post('/', checkPermission('marketing', 'write'), createCampaign);
router.get('/broadcasts/history', checkPermission('broadcast', 'read'), getBroadcastHistory);
router.post('/broadcast', upload.single('file'), checkPermission('broadcast', 'write'), handleBulkBroadcast);
router.get('/roi', checkPermission('marketing', 'read'), getROI);
router.patch('/:id', checkPermission('marketing', 'edit'), updateCampaign);
router.delete('/:id', checkPermission('marketing', 'delete'), deleteCampaign);

export default router;
