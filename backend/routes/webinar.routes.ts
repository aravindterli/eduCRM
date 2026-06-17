import { Router } from 'express';
import { 
  createWebinar, 
  getWebinars, 
  registerLead, 
  updateWebinar, 
  deleteWebinar,
  getWebinarPublic,
  registerLeadPublic,
  zoomWebhook,
  markAttendancePublic
} from '../controllers/webinar.controller';
import { authenticate, authorize, checkPermission } from '../middleware/auth';

const router = Router();

// Public Routes
router.get('/:id/public', getWebinarPublic);
router.post('/:id/register-public', registerLeadPublic);
router.post('/attend/:registrationId', markAttendancePublic);
router.post('/zoom/webhook', zoomWebhook);

// Protected Routes
router.use(authenticate);
router.use(authorize(['ADMIN', 'MARKETING_TEAM', 'TELECALLER', 'COUNSELOR']));

router.get('/', checkPermission('webinars', 'read'), getWebinars);
router.post('/', checkPermission('webinars', 'write'), createWebinar);
router.put('/:id', checkPermission('webinars', 'edit'), updateWebinar);
router.delete('/:id', checkPermission('webinars', 'delete'), deleteWebinar);
router.post('/:id/register', checkPermission('webinars', 'write'), registerLead);

export default router;
