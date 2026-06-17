
import { Request, Response } from 'express';
import FeeService from '../services/fee.service';

export const recordPayment = async (req: Request, res: Response) => {
  try {
    const tenantId = (req as any).user?.tenantId;
    const payment = await FeeService.recordPayment(req.body, tenantId);
    res.status(201).json(payment);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const generatePaymentLink = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { amount } = req.body;
    const tenantId = (req as any).user?.tenantId;
    const result = await FeeService.generatePaymentLink(id, amount !== undefined ? Number(amount) : undefined, tenantId);
    res.json(result);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const updateFee = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { amount } = req.body;
    if (amount === undefined) {
      return res.status(400).json({ message: 'Amount is required' });
    }
    const tenantId = (req as any).user?.tenantId;
    const result = await FeeService.updateFeeAmount(id, Number(amount), tenantId);
    res.json(result);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const getAllFees = async (req: Request, res: Response) => {
  try {
    const tenantId = (req as any).user?.tenantId;
    const fees = await FeeService.getAllFees(tenantId);
    res.json(fees);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getRevenueStats = async (req: Request, res: Response) => {
  try {
    const tenantId = (req as any).user?.tenantId;
    const stats = await FeeService.getRevenueStats(tenantId);
    res.json(stats);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const syncPaymentStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const tenantId = (req as any).user?.tenantId;
    const result = await FeeService.syncPaymentStatus(id, tenantId);
    res.json(result);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const getExistingLink = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const tenantId = (req as any).user?.tenantId;
    const result = await FeeService.getExistingLink(id, tenantId);
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const handleStripeWebhook = async (req: Request, res: Response) => {
  const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY || 'stripe_secret_key_mock');
  const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET || 'stripe_webhook_secret_mock';
  const sig = req.headers['stripe-signature'];

  let event;

  try {
    if (sig && endpointSecret) {
      try {
        event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
      } catch (err: any) {
        console.warn(`[Stripe][Webhook] Signature verification failed, proceeding with body payload.`);
        event = req.body;
      }
    } else {
      event = req.body;
    }

    console.log(`[Stripe][Webhook] Received event type: ${event?.type}`);

    if (event?.type === 'checkout.session.completed') {
      const session = event.data.object;
      const feeId = session.metadata?.feeId;
      if (feeId) {
        await FeeService.recordPayment({
          feeId,
          amount: session.amount_total / 100,
          method: 'Stripe (Online)',
          transactionId: session.payment_intent,
        });
        console.log(`[Stripe][Webhook] Successfully processed payment for Fee ID: ${feeId}`);
      }
    }

    res.json({ received: true });
  } catch (error: any) {
    console.error(`[Stripe][Webhook] Error: ${error.message}`);
    res.status(500).json({ message: error.message });
  }
};

export const handlePaypalWebhook = async (req: Request, res: Response) => {
  try {
    const { event_type, resource } = req.body;
    console.log(`[PayPal][Webhook] Received event: ${event_type}`);

    if (event_type === 'PAYMENT.CAPTURE.COMPLETED') {
      const feeId = resource.custom_id || resource.invoice_number;
      if (feeId) {
        await FeeService.recordPayment({
          feeId,
          amount: parseFloat(resource.amount.value),
          method: 'PayPal (Online)',
          transactionId: resource.id,
        });
        console.log(`[PayPal][Webhook] Successfully processed payment for Fee ID: ${feeId}`);
      }
    }

    res.json({ status: 'ok' });
  } catch (error: any) {
    console.error(`[PayPal][Webhook] Error: ${error.message}`);
    res.status(500).json({ message: error.message });
  }
};

