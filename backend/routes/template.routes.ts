import { Router } from 'express';
import {
  getTemplates,
  getTemplateById,
  createTemplate,
  updateTemplate,
  deleteTemplate,
  duplicateTemplate,
  archiveTemplate,
  approveTemplate,
  recordTemplateUsage,
  getTemplateStats,
  getTemplateSends,
} from '../controllers/template.controller';
import { authenticate, authorize, checkPermission } from '../middleware/auth';

const router = Router();

router.use(authenticate);

// ─── Read ─────────────────────────────────────────────────────────────────────
router.get(
  '/',
  authorize(['ADMIN', 'MARKETING_TEAM', 'COUNSELOR', 'TELECALLER']),
  checkPermission('templates', 'read'),
  getTemplates
);

router.get(
  '/stats',
  authorize(['ADMIN', 'MARKETING_TEAM']),
  checkPermission('templates', 'read'),
  getTemplateStats
);

router.get(
  '/:id',
  authorize(['ADMIN', 'MARKETING_TEAM', 'COUNSELOR', 'TELECALLER']),
  checkPermission('templates', 'read'),
  getTemplateById
);

router.get(
  '/:id/sends',
  authorize(['ADMIN', 'MARKETING_TEAM', 'COUNSELOR', 'TELECALLER']),
  checkPermission('templates', 'read'),
  getTemplateSends
);

// ─── Write ────────────────────────────────────────────────────────────────────
router.post(
  '/',
  authorize(['ADMIN', 'MARKETING_TEAM', 'TELECALLER']),
  checkPermission('templates', 'write'),
  createTemplate
);

router.post(
  '/:id/duplicate',
  authorize(['ADMIN', 'MARKETING_TEAM', 'TELECALLER']),
  checkPermission('templates', 'write'),
  duplicateTemplate
);

router.post(
  '/:id/use',
  authorize(['ADMIN', 'MARKETING_TEAM', 'COUNSELOR', 'TELECALLER']),
  checkPermission('templates', 'read'),
  recordTemplateUsage
);

// ─── Update ───────────────────────────────────────────────────────────────────
router.put(
  '/:id',
  authorize(['ADMIN', 'MARKETING_TEAM', 'TELECALLER']),
  checkPermission('templates', 'edit'),
  updateTemplate
);

router.patch(
  '/:id/archive',
  authorize(['ADMIN', 'MARKETING_TEAM']),
  checkPermission('templates', 'edit'),
  archiveTemplate
);

router.patch(
  '/:id/approve',
  authorize(['ADMIN', 'MARKETING_TEAM']),
  checkPermission('templates', 'edit'),
  approveTemplate
);

// ─── Delete ───────────────────────────────────────────────────────────────────
router.delete(
  '/:id',
  authorize(['ADMIN', 'MARKETING_TEAM']),
  checkPermission('templates', 'delete'),
  deleteTemplate
);

export default router;
