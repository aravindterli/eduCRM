import { Router } from 'express';
import {
  getLeadReports,
  getCounselerStats,
  getConversionFunnel,
  getCatalogPerformance,
  getFinancialAnalytics,
  getRecentActivities,
  getMonthlyReport,
  downloadMonthlyPDF,
  downloadPaymentReceipt,
  getAgentPerformance,
  getSalesReport,
  getCommunicationReport,
  getNotificationsReport,
} from '../controllers/report.controller';
import { authenticate, authorize, checkPermission } from '../middleware/auth';

const router = Router();

router.use(authenticate);
router.use(authorize(['ADMIN', 'STANDARDUSER', 'MARKETING_TEAM', 'FINANCE', 'TELECALLER', 'COUNSELOR']));

router.get('/leads',                checkPermission('reports', 'read'), getLeadReports);
router.get('/assignedTos',          checkPermission('reports', 'read'), getCounselerStats);
router.get('/funnel',               checkPermission('reports', 'read'), getConversionFunnel);
router.get('/catalog',              checkPermission('reports', 'read'), getCatalogPerformance);
router.get('/programs',             checkPermission('reports', 'read'), getCatalogPerformance); // Compatibility mapping
router.get('/finance',              checkPermission('reports', 'read'), getFinancialAnalytics);
router.get('/activities',           checkPermission('reports', 'read'), getRecentActivities);
router.get('/monthly',              checkPermission('reports', 'read'), getMonthlyReport);
router.get('/monthly/pdf',          checkPermission('reports', 'read'), downloadMonthlyPDF);
router.get('/payments/:id/receipt', checkPermission('reports', 'read'), downloadPaymentReceipt);
router.get('/agent-performance',    checkPermission('reports', 'read'), getAgentPerformance);
router.get('/sales',                checkPermission('reports', 'read'), getSalesReport);
router.get('/communication',        checkPermission('reports', 'read'), getCommunicationReport);
router.get('/notifications',        checkPermission('reports', 'read'), getNotificationsReport);

export default router;

