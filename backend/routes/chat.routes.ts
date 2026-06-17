import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import {
  getConversations,
  createConversation,
  getMessages,
  sendMessage,
  markRead,
  getTenantUsers,
} from '../controllers/chat.controller';

const router = Router();

router.use(authenticate);

router.get('/users', getTenantUsers);
router.get('/conversations', getConversations);
router.post('/conversations', createConversation);
router.get('/conversations/:id/messages', getMessages);
router.post('/conversations/:id/messages', sendMessage);
router.patch('/conversations/:id/read', markRead);

export default router;
