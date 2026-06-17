import { Router } from 'express';
import { 
  createApplication, 
  updateStatus, 
  getApplications, 
  confirmAdmission, 
  uploadDocument, 
  getAdmissionLetter,
  getPublicApplicationDetails
} from '../controllers/application.controller';
import { authenticate, authorize, checkPermission } from '../middleware/auth';

const router = Router();

// Public route for onboarding paperwork
router.get('/public/:id', getPublicApplicationDetails);

router.use(authenticate);
router.use(authorize(['ADMIN', 'COUNSELOR']));

router.post('/', checkPermission('applications', 'write'), createApplication);
router.get('/', checkPermission('applications', 'read'), getApplications);
router.patch('/:id/status', checkPermission('applications', 'edit'), updateStatus);
router.post('/:id/confirm', checkPermission('applications', 'edit'), confirmAdmission);
router.get('/:id/letter', checkPermission('applications', 'read'), getAdmissionLetter);
router.post('/:id/documents', checkPermission('applications', 'edit'), uploadDocument);

export default router;
