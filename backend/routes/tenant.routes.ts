import express from 'express';
import { getTenantConfig, updateTenantConfig, getConnectorDefinitionsForTenant, testConnector, getConnectorStatus } from '../controllers/tenant.controller';
import { authenticate, authorize, checkPermission } from '../middleware/auth';

const router = express.Router();

router.use(authenticate);
// GET /config is accessible by STANDARDUSER (for custom stages/branding) as well as ADMIN/SUPERADMIN
router.get('/config', authorize(['ADMIN', 'SUPERADMIN', 'STANDARDUSER']), checkPermission('settings', 'read'), getTenantConfig);

// All other endpoints require ADMIN or SUPERADMIN privileges
router.put('/config', authorize(['ADMIN', 'SUPERADMIN']), checkPermission('settings', 'edit'), updateTenantConfig);
router.get('/connector-definitions', authorize(['ADMIN', 'SUPERADMIN']), checkPermission('settings', 'read'), getConnectorDefinitionsForTenant);
router.get('/connectors/status', authorize(['ADMIN', 'SUPERADMIN', 'STANDARDUSER']), checkPermission('settings', 'read'), getConnectorStatus);
router.post('/connectors/test', authorize(['ADMIN', 'SUPERADMIN']), checkPermission('settings', 'write'), testConnector);

export default router;
