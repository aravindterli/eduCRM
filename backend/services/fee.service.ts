import prisma from '../config/prisma';
import Razorpay from 'razorpay';
import NotificationDispatcher from './notificationDispatcher.service';
import ConnectorCredentials from '../utils/connectorCredentials';
import { ConnectorNotConfiguredError } from '../utils/connectorError';


export class FeeService {
  /**
   * Resolves a per-tenant Razorpay client.
   * Throws ConnectorNotConfiguredError if the tenant has not configured Razorpay.
   */
  private async getRazorpayClient(tenantId: string): Promise<Razorpay> {
    const creds = await ConnectorCredentials.getRazorpay(tenantId);
    return new Razorpay({ key_id: creds.keyId, key_secret: creds.keySecret });
  }

  async generateFeePlan(admissionId: string, baseAmount: number, scholarshipAmount: number = 0, installments: number = 1) {
    const finalAmount = Math.max(0, baseAmount - scholarshipAmount);
    if (finalAmount === 0 || installments <= 0) return [];

    const admission = await prisma.admission.findUnique({
      where: { id: admissionId },
      select: { tenantId: true }
    });
    if (!admission) throw new Error('Admission not found');
    const tenantId = admission.tenantId;

    const amountPerInstallment = finalAmount / installments;
    const generatedFees = [];

    // Create fee records spread across months
    for (let i = 0; i < installments; i++) {
      const dueDate = new Date();
      dueDate.setMonth(dueDate.getMonth() + i);

      const fee = await prisma.fee.create({
        data: {
          admissionId,
          amount: amountPerInstallment,
          dueDate,
          status: 'PENDING',
          tenantId,
        }
      });
      generatedFees.push(fee);
    }

    const AuditService = (await import('./audit.service')).default;
    await AuditService.log(tenantId, `Generated fee plan: ${installments} installments, Total: $${finalAmount} (Scholarship: $${scholarshipAmount})`, undefined, { admissionId });

    return generatedFees;
  }

  async recordPayment(data: any, tenantId?: string) {
    const feeRecord = await prisma.fee.findUnique({
      where: { id: data.feeId },
      select: { tenantId: true }
    });
    if (!feeRecord) throw new Error('Fee record not found');
    if (tenantId && feeRecord.tenantId !== tenantId) {
      throw new Error('Unauthorized access to this fee record');
    }
    const actualTenantId = feeRecord.tenantId;

    const payment = await prisma.payment.create({
      data: {
        feeId: data.feeId,
        amount: data.amount,
        method: data.method,
        transactionId: data.transactionId,
        status: 'SUCCESS',
        tenantId: actualTenantId,
      },
    });

    // Update fee status
    const fee = await prisma.fee.findUnique({
      where: { id: data.feeId },
      include: { payments: true },
    });

    if (fee) {
      const totalPaid = fee.payments.reduce((sum: number, p: any) => sum + p.amount, 0);
      const newStatus = totalPaid >= fee.amount ? 'COMPLETED' : 'PARTIAL';
      await prisma.fee.update({
        where: { id: fee.id },
        data: { status: newStatus },
      });
    }

    // Activity Logging
    const AuditService = (await import('./audit.service')).default;
    await AuditService.log(actualTenantId, `Verified payment of $${payment.amount}`, undefined, { feeId: payment.feeId, transactionId: payment.transactionId });

    // L12 + F4: Payment received — notify student + finance
    try {
      const feeWithLead: any = await (prisma.fee as any).findUnique({
        where: { id: data.feeId },
        include: {
          admission: {
            include: {
              catalog: true,
              application: { include: { lead: true } }
            }
          }
        }
      });
      const lead = feeWithLead?.admission?.application?.lead;
      if (lead) {
        NotificationDispatcher.enqueueFromTrigger({
          tenantId: lead.tenantId,
          trigger: 'FEE_PAYMENT_RECEIVED',
          eventTime: new Date(),
          leadId: lead.id,
          contactInfo: lead.email || lead.phone,
          payload: { 
            name: lead.name, 
            amount: data.amount, 
            purpose: feeWithLead?.admission?.catalog?.name || 'Tuition',
            transactionId: data.transactionId,
            paymentDate: new Date().toLocaleDateString('en-IN')
          },
        }).catch(() => {});
      }


    } catch (_) {}

    return payment;
  }

  async getRevenueStats(tenantId?: string) {
    const where: any = { status: 'SUCCESS' };
    if (tenantId) where.tenantId = tenantId;

    const totalRevenue = await prisma.payment.aggregate({
      where,
      _sum: { amount: true },
    });

    const revenueByMethod = await prisma.payment.groupBy({
      by: ['method'],
      where,
      _sum: { amount: true },
    });

    return {
      total: totalRevenue._sum.amount || 0,
      breakdown: revenueByMethod,
    };
  }

  async getAllFees(tenantId?: string) {
    const where = tenantId ? { tenantId } : {};
    return await (prisma.fee as any).findMany({
      where,
      include: {
        admission: {
          include: {
            application: {
              include: {
                lead: true,
                catalog: true,
              }
            }
          }
        },
        payments: true,
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  async getFeeByAdmission(admissionId: string) {
    return await prisma.fee.findFirst({
      where: { admissionId },
      include: { payments: true }
    });
  }

  async generatePaymentLink(feeId: string, customAmount?: number, tenantId?: string) {
    const fee = await prisma.fee.findUnique({
      where: { id: feeId },
      include: { admission: { include: { application: { include: { lead: true } } } } }
    });

    if (!fee) throw new Error('Fee record not found');
    if (tenantId && fee.tenantId !== tenantId) {
      throw new Error('Unauthorized: You do not have permission to access this fee record');
    }

    const resolvedTenantId = tenantId || fee.tenantId;

    const totalPaid = (await prisma.payment.aggregate({ where: { feeId, status: 'SUCCESS' }, _sum: { amount: true } }))._sum.amount || 0;
    const amountDue = fee.amount - totalPaid;

    if (amountDue <= 0) throw new Error('Fee is already fully paid');

    const amountToPay = customAmount !== undefined ? customAmount : amountDue;
    if (customAmount !== undefined) {
      if (customAmount <= 0) throw new Error('Payment amount must be greater than zero');
      if (customAmount > amountDue) throw new Error(`Requested amount ₹${customAmount} exceeds remaining due amount ₹${amountDue}`);
    }

    const razorpay = await this.getRazorpayClient(resolvedTenantId);

    if (razorpay) {
      try {
        const referenceId = `F_${fee.id}`;
        const amount = Math.round(amountToPay * 100);
        if (amount < 100) {
          throw new Error('Razorpay requires a minimum amount of 1.00 INR (100 paise). This fee is currently too low or already mostly paid.');
        }
        
        // Check if a link already exists for this fee with the same amount
        try {
          const existingLinks = await razorpay.paymentLink.all({
            // Note: SDK might not support filtering by reference_id directly in .all() depending on version,
            // but the API does. If SDK fails, we'll catch and try to create anyway.
          });
          
          // Manual filtering as a fallback if the SDK filter doesn't work
          const existing = (existingLinks as any).items?.find((l: any) => l.reference_id === referenceId && l.status === 'created' && l.amount === amount);
          if (existing) {
            console.log(`[Finance][Razorpay] Found existing active link for Fee ${fee.id} with amount ${amountToPay}`);
            return { success: true, link: existing.short_url, paymentLinkId: existing.id, isNew: false };
          }
        } catch (linkError) {
          console.log('[Finance][Razorpay] Could not fetch existing links, proceeding with creation...');
        }

        const lead = fee.admission?.application?.lead;
        const email = lead?.email || undefined;
        const phone = lead?.phone || undefined;

        const payload = {
          amount,
          currency: 'INR',
          accept_partial: false,
          description: `CentraCRM Tuition Installment`,
          customer: {
            name: lead?.name || 'Student',
            email: email || undefined,
            contact: phone || undefined,
          },
          notify: {
            sms: !!phone,
            email: !!email,
          },
          reminder_enable: true,
          reference_id: `F_${fee.id}`
        };

        console.log('[Finance][Razorpay] Creating Payment Link with Payload:', JSON.stringify(payload, null, 2));

        const paymentLink = await razorpay.paymentLink.create(payload);
        return { success: true, link: paymentLink.short_url, paymentLinkId: paymentLink.id, isNew: true };
      } catch (razorError: any) {
        if (razorError instanceof ConnectorNotConfiguredError) throw razorError;
        console.error('[Finance][Razorpay] Complete Error Object:', JSON.stringify(razorError, null, 2));
        const errorMessage = razorError.error?.description || razorError.description || razorError.message || 'Unknown error';
        throw new Error(`Razorpay Error: ${errorMessage}`);
      }
    } // end if (razorpay)
  }

  async syncPaymentStatus(feeId: string, tenantId?: string) {
    const fee = await prisma.fee.findUnique({ where: { id: feeId } });
    if (!fee) throw new Error('Fee record not found');
    if (tenantId && fee.tenantId !== tenantId) {
      throw new Error('Unauthorized: You do not have permission to access this fee record');
    }
    if (fee.status === 'COMPLETED') return { status: 'COMPLETED', updated: false };

    const resolvedTenantId = tenantId || fee.tenantId;

    try {
      const razorpay = await this.getRazorpayClient(resolvedTenantId);
      const referenceId = `F_${fee.id}`;
      const links = await razorpay.paymentLink.all({ reference_id: referenceId } as any);
      const paidLink = (links as any).items?.find((l: any) => l.reference_id === referenceId && l.status === 'paid');

      if (paidLink) {
        await this.recordPayment({
          feeId,
          amount: paidLink.amount_paid / 100,
          method: 'Razorpay (Manual Sync)',
          transactionId: paidLink.payment_id,
        });
        return { status: 'COMPLETED', updated: true };
      }
      return { status: fee.status, updated: false, message: 'No paid links found for this fee' };
    } catch (error: any) {
      if (error instanceof ConnectorNotConfiguredError) throw error;
      console.error('[Finance][Sync] Razorpay Sync Error:', error);
      throw new Error(`Sync Failed: ${error.message}`);
    }
  }

  async getExistingLink(feeId: string, tenantId?: string) {
    try {
      const fee = await prisma.fee.findUnique({ where: { id: feeId } });
      if (!fee) return null;
      if (tenantId && fee.tenantId !== tenantId) return null;
      const resolvedTenantId = tenantId || fee.tenantId;

      const razorpay = await this.getRazorpayClient(resolvedTenantId);
      const referenceId = `F_${feeId}`;
      const links = await razorpay.paymentLink.all({ reference_id: referenceId } as any);
      const active = (links as any).items?.find((l: any) => l.reference_id === referenceId && l.status === 'created');

      if (active) {
        return { success: true, link: active.short_url, paymentLinkId: active.id };
      }
    } catch (error) {
      console.error('[Finance] Error fetching existing link:', error);
    }
    return null;
  }

  async updateFeeAmount(feeId: string, newAmount: number, tenantId?: string) {
    const fee = await prisma.fee.findUnique({
      where: { id: feeId },
      include: { payments: true }
    });
    if (!fee) throw new Error('Fee record not found');
    if (tenantId && fee.tenantId !== tenantId) {
      throw new Error('Unauthorized: You do not have permission to access this fee record');
    }
    if (newAmount < 0) throw new Error('Amount cannot be negative');

    const totalPaid = fee.payments
      .filter((p: any) => p.status === 'SUCCESS')
      .reduce((sum: number, p: any) => sum + p.amount, 0);

    const newStatus = totalPaid >= newAmount ? 'COMPLETED' : (totalPaid > 0 ? 'PARTIAL' : 'PENDING');

    const updatedFee = await prisma.fee.update({
      where: { id: feeId },
      data: {
        amount: newAmount,
        status: newStatus
      },
      include: {
        admission: {
          include: {
            application: {
              include: {
                lead: true,
                catalog: true,
              }
            }
          }
        },
        payments: true
      }
    });

    const AuditService = (await import('./audit.service')).default;
    await AuditService.log(fee.tenantId, `Updated fee amount for Fee ID ${feeId} to ₹${newAmount} (was ₹${fee.amount})`, undefined, { feeId });

    return updatedFee;
  }
}

export default new FeeService();
