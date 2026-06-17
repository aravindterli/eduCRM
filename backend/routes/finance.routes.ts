import { Router } from 'express';
import { recordPayment, getAllFees, getRevenueStats, generatePaymentLink, syncPaymentStatus, getExistingLink, handleStripeWebhook, handlePaypalWebhook, updateFee } from '../controllers/finance.controller';
import { handleRazorpayWebhook } from '../controllers/razorpay.controller';
import { authenticate, authorize, checkPermission } from '../middleware/auth';

const router = Router();

// Public webhook routes (Razorpay/Stripe/PayPal need to be unauthenticated)
router.post('/webhook', handleRazorpayWebhook);
router.post('/webhook/stripe', handleStripeWebhook);
router.post('/webhook/paypal', handlePaypalWebhook);

router.use(authenticate);
router.use(authorize(['ADMIN', 'FINANCE']));

router.get('/fees', checkPermission('finance', 'read'), getAllFees);
router.get('/stats', checkPermission('finance', 'read'), getRevenueStats);
router.get('/fees/:id/sync', checkPermission('finance', 'read'), syncPaymentStatus);
router.get('/fees/:id/link', checkPermission('finance', 'read'), getExistingLink);
router.post('/fees/:id/link', checkPermission('finance', 'write'), generatePaymentLink);
router.patch('/fees/:id', checkPermission('finance', 'write'), updateFee);
router.post('/payments', checkPermission('finance', 'write'), recordPayment);

export default router;
