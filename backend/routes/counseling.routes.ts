import { Router } from 'express';
import { scheduleFollowUp, logCounseling, getMySchedule, getStudents } from '../controllers/counseling.controller';
import { authenticate, authorize, checkPermission } from '../middleware/auth';

const router = Router();

router.use(authenticate);
router.use(authorize(['ADMIN', 'TELECALLER', 'COUNSELOR']));

router.post('/follow-up', checkPermission('meetings', 'write'), scheduleFollowUp);
router.post('/log', checkPermission('counseling', 'write'), logCounseling);
router.get('/schedule', checkPermission('counseling', 'read'), getMySchedule);
router.get('/students', checkPermission('counseling', 'read'), getStudents);

export default router;
