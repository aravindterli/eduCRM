import { Router } from 'express';
import { getAllCatalogs, getCatalogById, updateCatalog, createCatalog } from '../controllers/catalog.controller';
import { authenticate, authorize, checkPermission } from '../middleware/auth';

const router = Router();

// Public route for landing page dropdowns
router.get('/public', getAllCatalogs);

router.get('/', authenticate, authorize(['ADMIN', 'COUNSELOR', 'TELECALLER']), checkPermission('programs', 'read'), getAllCatalogs);
router.get('/:id', authenticate, authorize(['ADMIN', 'COUNSELOR', 'TELECALLER']), checkPermission('programs', 'read'), getCatalogById);
router.post('/', authenticate, authorize(['ADMIN']), checkPermission('programs', 'write'), createCatalog);
router.patch('/:id', authenticate, authorize(['ADMIN']), checkPermission('programs', 'edit'), updateCatalog);

export default router;
