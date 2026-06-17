import { Request, Response } from 'express';
import prisma from '../config/prisma';

// ─── Helper ───────────────────────────────────────────────────────────────────

const getTenantId = (req: Request): string | null => {
  return (req as any).user?.tenantId ?? null;
};

const getUserId = (req: Request): string | null => {
  return (req as any).user?.id ?? null;
};

// ─── GET /templates ───────────────────────────────────────────────────────────

export const getTemplates = async (req: Request, res: Response) => {
  try {
    const tenantId = getTenantId(req);
    if (!tenantId) return res.json([]);

    const { channel, status, category, tag, search } = req.query;

    // Auto-seed sector-specific templates if library is empty
    await seedPredefinedSectorTemplates(tenantId);

    const where: any = { tenantId };

    if (channel && channel !== 'ALL') {
      where.channel = String(channel).toUpperCase();
    }
    if (status && status !== 'ALL') {
      where.status = String(status).toUpperCase();
    }
    if (category && category !== 'ALL' && category !== '') {
      where.category = String(category);
    }
    if (tag && tag !== '') {
      where.tags = { has: String(tag) };
    }
    if (search && search !== '') {
      where.name = { contains: String(search), mode: 'insensitive' };
    }

    const templates = await prisma.messageTemplate.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
    });

    res.json(templates);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// ─── GET /templates/:id ───────────────────────────────────────────────────────

export const getTemplateById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const tenantId = getTenantId(req);
    if (!tenantId) return res.status(400).json({ message: 'Tenant ID required' });

    const template = await prisma.messageTemplate.findFirst({
      where: { id, tenantId },
    });

    if (!template) {
      return res.status(404).json({ message: 'Template not found' });
    }

    res.json(template);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// ─── POST /templates ──────────────────────────────────────────────────────────

export const createTemplate = async (req: Request, res: Response) => {
  try {
    const tenantId = getTenantId(req);
    const userId = getUserId(req);
    if (!tenantId) return res.status(400).json({ message: 'Tenant ID required' });

    const {
      name,
      content,
      channel,
      subject,
      status = 'DRAFT',
      category = '',
      tags = [],
      version = 1,
      hasLetterhead = false,
      letterheadHeader = '',
      letterheadFooter = '',
    } = req.body;

    if (!name || !content || !channel) {
      return res.status(400).json({ message: 'name, content and channel are required' });
    }

    // Normalise name: lowercase + underscores only (keeps it URL/WhatsApp-safe)
    const safeName = String(name)
      .toLowerCase()
      .replace(/\s+/g, '_')
      .replace(/[^a-z0-9_]/g, '');

    // Check duplicate name within tenant
    const existing = await prisma.messageTemplate.findFirst({
      where: { tenantId, name: safeName },
    });
    if (existing) {
      return res.status(409).json({ message: `A template named "${safeName}" already exists` });
    }

    const template = await prisma.messageTemplate.create({
      data: {
        name: safeName,
        content,
        channel: String(channel).toUpperCase(),
        subject: subject || null,
        status: String(status).toUpperCase(),
        category: category || '',
        tags: Array.isArray(tags) ? tags : [],
        version: Number(version) || 1,
        usageCount: 0,
        createdBy: userId,
        tenantId,
        hasLetterhead: Boolean(hasLetterhead),
        letterheadHeader: letterheadHeader || null,
        letterheadFooter: letterheadFooter || null,
      },
    });

    res.status(201).json(template);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// ─── PUT /templates/:id ───────────────────────────────────────────────────────

export const updateTemplate = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const tenantId = getTenantId(req);
    if (!tenantId) return res.status(400).json({ message: 'Tenant ID required' });

    // Verify ownership
    const existing = await prisma.messageTemplate.findFirst({ where: { id, tenantId } });
    if (!existing) return res.status(404).json({ message: 'Template not found' });

    const {
      name,
      content,
      channel,
      subject,
      status,
      category,
      tags,
      version,
      hasLetterhead,
      letterheadHeader,
      letterheadFooter,
    } = req.body;

    // If name is being changed, validate uniqueness
    let safeName: string | undefined;
    if (name && name !== existing.name) {
      safeName = String(name)
        .toLowerCase()
        .replace(/\s+/g, '_')
        .replace(/[^a-z0-9_]/g, '');
      const conflict = await prisma.messageTemplate.findFirst({
        where: { tenantId, name: safeName, NOT: { id } },
      });
      if (conflict) {
        return res.status(409).json({ message: `A template named "${safeName}" already exists` });
      }
    }

    const updateData: any = {};
    if (safeName !== undefined)    updateData.name       = safeName;
    if (content !== undefined)     updateData.content    = content;
    if (channel !== undefined)     updateData.channel    = String(channel).toUpperCase();
    if (subject !== undefined)     updateData.subject    = subject || null;
    if (status !== undefined)      updateData.status     = String(status).toUpperCase();
    if (category !== undefined)    updateData.category   = category || '';
    if (tags !== undefined)        updateData.tags       = Array.isArray(tags) ? tags : [];
    if (version !== undefined)     updateData.version    = Number(version) || existing.version;
    if (hasLetterhead !== undefined) updateData.hasLetterhead = Boolean(hasLetterhead);
    if (letterheadHeader !== undefined) updateData.letterheadHeader = letterheadHeader || null;
    if (letterheadFooter !== undefined) updateData.letterheadFooter = letterheadFooter || null;

    const template = await prisma.messageTemplate.update({
      where: { id },
      data: updateData,
    });

    res.json(template);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// ─── DELETE /templates/:id ────────────────────────────────────────────────────

export const deleteTemplate = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const tenantId = getTenantId(req);
    if (!tenantId) return res.status(400).json({ message: 'Tenant ID required' });

    const existing = await prisma.messageTemplate.findFirst({ where: { id, tenantId } });
    if (!existing) return res.status(404).json({ message: 'Template not found' });

    await prisma.messageTemplate.delete({ where: { id } });
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// ─── POST /templates/:id/duplicate ───────────────────────────────────────────

export const duplicateTemplate = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const tenantId = getTenantId(req);
    const userId = getUserId(req);
    if (!tenantId) return res.status(400).json({ message: 'Tenant ID required' });

    const original = await prisma.messageTemplate.findFirst({ where: { id, tenantId } });
    if (!original) return res.status(404).json({ message: 'Template not found' });

    // Find a unique name by appending _copy, _copy2, etc.
    let baseName = `${original.name}_copy`;
    let candidateName = baseName;
    let suffix = 2;
    while (await prisma.messageTemplate.findFirst({ where: { tenantId, name: candidateName } })) {
      candidateName = `${baseName}${suffix}`;
      suffix++;
    }

    const copy = await prisma.messageTemplate.create({
      data: {
        name: candidateName,
        content: original.content,
        channel: original.channel,
        subject: original.subject,
        status: 'DRAFT',
        category: original.category,
        tags: original.tags,
        version: 1,
        usageCount: 0,
        createdBy: userId,
        tenantId,
      },
    });

    res.status(201).json(copy);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// ─── PATCH /templates/:id/archive ────────────────────────────────────────────

export const archiveTemplate = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const tenantId = getTenantId(req);
    if (!tenantId) return res.status(400).json({ message: 'Tenant ID required' });

    const existing = await prisma.messageTemplate.findFirst({ where: { id, tenantId } });
    if (!existing) return res.status(404).json({ message: 'Template not found' });

    const template = await prisma.messageTemplate.update({
      where: { id },
      data: { status: 'ARCHIVED' },
    });

    res.json(template);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// ─── PATCH /templates/:id/approve ────────────────────────────────────────────

export const approveTemplate = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const tenantId = getTenantId(req);
    if (!tenantId) return res.status(400).json({ message: 'Tenant ID required' });

    const existing = await prisma.messageTemplate.findFirst({ where: { id, tenantId } });
    if (!existing) return res.status(404).json({ message: 'Template not found' });

    const template = await prisma.messageTemplate.update({
      where: { id },
      data: { status: 'APPROVED', version: existing.version + 1 },
    });

    res.json(template);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// ─── POST /templates/:id/use ─────────────────────────────────────────────────
// Increments usageCount when a template is sent (called from communication flows)

export const recordTemplateUsage = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const tenantId = getTenantId(req);
    if (!tenantId) return res.status(400).json({ message: 'Tenant ID required' });

    const template = await prisma.messageTemplate.updateMany({
      where: { id, tenantId },
      data: { usageCount: { increment: 1 } },
    });

    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// ─── GET /templates/stats ─────────────────────────────────────────────────────
// Returns counts per status, channel, and top-used templates

export const getTemplateStats = async (req: Request, res: Response) => {
  try {
    const tenantId = getTenantId(req);
    if (!tenantId) return res.status(400).json({ message: 'Tenant ID required' });

    const [all, byStatus, byChannel, topUsed] = await Promise.all([
      prisma.messageTemplate.count({ where: { tenantId } }),

      prisma.messageTemplate.groupBy({
        by: ['status'],
        where: { tenantId },
        _count: { _all: true },
      }),

      prisma.messageTemplate.groupBy({
        by: ['channel'],
        where: { tenantId },
        _count: { _all: true },
      }),

      prisma.messageTemplate.findMany({
        where: { tenantId, status: 'APPROVED' },
        orderBy: { usageCount: 'desc' },
        take: 5,
        select: { id: true, name: true, channel: true, usageCount: true },
      }),
    ]);

    res.json({
      total: all,
      byStatus: byStatus.map((s) => ({ status: s.status, count: s._count._all })),
      byChannel: byChannel.map((c) => ({ channel: c.channel, count: c._count._all })),
      topUsed,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// ─── GET /templates/:id/sends ──────────────────────────────────────────────────
// Returns log of leads sent this template

export const getTemplateSends = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const tenantId = getTenantId(req);
    if (!tenantId) return res.status(400).json({ message: 'Tenant ID required' });

    const sends = await (prisma.communicationLog as any).findMany({
      where: { templateId: id, tenantId },
      include: {
        lead: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          }
        }
      },
      orderBy: { timestamp: 'desc' }
    });

    res.json(sends);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// ─── Auto-Seeding sector templates ─────────────────────────────────────────────

const seedPredefinedSectorTemplates = async (tenantId: string) => {
  try {
    const count = await prisma.messageTemplate.count({
      where: {
        tenantId,
        channel: 'DOCUMENT'
      }
    });
    if (count > 0) return;

    // Retrieve the tenant's sector
    const tenant = await prisma.tenant.findUnique({ where: { id: tenantId } });
    const sector = tenant?.sector || 'GENERIC';

    console.log(`[Templates Seed] Seeding templates for tenant ${tenantId} (Sector: ${sector})`);

    const templatesToSeed: any[] = [];

    if (sector === 'EDUCATION') {
      templatesToSeed.push(
        {
          name: 'admission_confirmation_letter',
          content: 'Dear {{name}},\n\nCongratulations! We are pleased to inform you that your admission to the {{programName}} program has been confirmed at Centra University.\n\nYour enrollment paperwork is active. Please login to the candidate portal to complete your registration.\n\nWe look forward to welcoming you to our campus.\n\nSincerely,\nAdmissions Office',
          channel: 'DOCUMENT',
          subject: 'Admission Offer Letter',
          status: 'APPROVED',
          category: 'Onboarding',
          tags: ['welcome', 'enrollment'],
          hasLetterhead: true,
          letterheadHeader: 'CENTRA UNIVERSITY ADMISSIONS OFFICE\n123 University District, Campus Blvd\nEmail: admissions@centra.edu | Tel: +91 98765 43210',
          letterheadFooter: 'This is a computer-generated confirmation letter. Valid only on fulfillment of tuition terms.',
        },
        {
          name: 'academic_scholarship_award',
          content: 'Dear {{name}},\n\nIn recognition of your outstanding academic achievements, we are delighted to present you with the Academic Excellence Scholarship for the upcoming semester.\n\nThis award grants you a 25% waiver on your tuition fees for the {{programName}} course. We hope this scholarship encourages you to continue striving for academic distinction.\n\nWarm regards,\nOffice of Dean',
          channel: 'DOCUMENT',
          subject: 'Scholarship Award Certificate',
          status: 'APPROVED',
          category: 'Finance',
          tags: ['award', 'discount'],
          hasLetterhead: true,
          letterheadHeader: 'CENTRA UNIVERSITY ACADEMIC COUNCIL\nOffice of the Registrar | Scholarship Board\nNew Delhi, India',
          letterheadFooter: 'Academic Excellence Fund. Terms and conditions apply.',
        }
      );
    } else if (sector === 'REAL_ESTATE') {
      templatesToSeed.push(
        {
          name: 'property_booking_agreement',
          content: 'Dear {{name}},\n\nThis letter confirms your booking reservation for the unit in project {{programName}}.\n\nDetails:\nClient Name: {{name}}\nUnit Selection: {{programName}}\nDate of Booking: {{date}}\n\nPlease complete the booking agreement and submit your ID proof within 7 days to initiate the sales agreement.\n\nWarm regards,\nSales Relations Team',
          channel: 'DOCUMENT',
          subject: 'Property Booking Agreement',
          status: 'APPROVED',
          category: 'Sales',
          tags: ['booking', 'agreement'],
          hasLetterhead: true,
          letterheadHeader: 'CENTRA HOMES REALTY LTD\nSales Center: Block C, Skyline Towers\nTel: +91 99999 88888 | info@centrahomes.com',
          letterheadFooter: 'Subject to standard booking rules and terms of sale.',
        },
        {
          name: 'booking_deposit_receipt',
          content: 'Dear {{name}},\n\nWe acknowledge the receipt of your booking deposit for the {{programName}} allotment.\n\nTransaction Details:\nClient: {{name}}\nAllotment Project: {{programName}}\nStatus: Successful\nDate: {{date}}\n\nA formal receipt document and project dossier have been generated for your records.\n\nSincerely,\nFinance Department',
          channel: 'DOCUMENT',
          subject: 'Booking Deposit Receipt',
          status: 'APPROVED',
          category: 'Finance',
          tags: ['receipt', 'invoice'],
          hasLetterhead: true,
          letterheadHeader: 'CENTRA HOMES REALTY LTD\nAccounts Section | Billing & Invoices',
          letterheadFooter: 'Thank you for your payment. Computer-generated receipt, no signature required.',
        }
      );
    } else if (sector === 'HEALTHCARE') {
      templatesToSeed.push(
        {
          name: 'healthcare_intake_consent',
          content: 'Dear {{name}},\n\nWelcome to Centra Care Clinic. To prepare for your clinical visit for {{programName}} counseling, please review the Patient Intake Form.\n\nBy signing below, you consent to standard outpatient diagnostic procedures and acknowledge our privacy guidelines.\n\nSincerely,\nClinic Administration Office',
          channel: 'DOCUMENT',
          subject: 'Patient Intake Consent Form',
          status: 'APPROVED',
          category: 'Onboarding',
          tags: ['consent', 'medical'],
          hasLetterhead: true,
          letterheadHeader: 'CENTRA CARE CLINIC & OUTPATIENT CENTER\n45 Health District, Clinic Road\nSupport: care@centracare.org | Tel: +91 88888 77777',
          letterheadFooter: 'Confidential Patient Health Record. Stored under medical compliance standards.',
        },
        {
          name: 'discharge_summary_confirmation',
          content: 'Dear {{name}},\n\nThis document confirms your discharge from outpatient care under project {{programName}}.\n\nFollow-up appointment instructions, prescribed care schedules, and diagnostic reports are appended.\n\nSincerely,\nPrimary Healthcare Coordinator',
          channel: 'DOCUMENT',
          subject: 'Discharge Summary Confirmation',
          status: 'APPROVED',
          category: 'Renewal',
          tags: ['discharge', 'medical'],
          hasLetterhead: true,
          letterheadHeader: 'CENTRA CARE CLINIC\nDischarge & Continuing Care Department',
          letterheadFooter: 'In case of emergency, please dial 102 or contact your local hospital.',
        }
      );
    } else {
      // GENERIC Sector
      templatesToSeed.push(
        {
          name: 'service_engagement_agreement',
          content: 'Dear {{name}},\n\nWe are pleased to partner with you for the {{programName}} service delivery.\n\nScope of Work:\n- Project Delivery: {{programName}}\n- Engagement Terms: Standard Professional Services Agreement\n- Estimated Start Date: {{date}}\n\nPlease sign the appended copy and return it to complete onboarding.\n\nSincerely,\nAccount Management',
          channel: 'DOCUMENT',
          subject: 'Service Engagement Agreement',
          status: 'APPROVED',
          category: 'Sales',
          tags: ['agreement', 'contract'],
          hasLetterhead: true,
          letterheadHeader: 'CENTRA SYSTEMS INTEGRATION PVT LTD\nCorporate Head Office: Tech Hub Phase II\nTel: +91 77777 66666 | accounts@centra.in',
          letterheadFooter: 'Proprietary business agreement document.',
        },
        {
          name: 'general_invoice_receipt',
          content: 'Dear {{name}},\n\nWe confirm receipt of payment for your {{programName}} service package.\n\nReceipt Details:\nCustomer Name: {{name}}\nService Detail: {{programName}}\nDate: {{date}}\n\nThank you for choosing Centra Systems.\n\nWarm regards,\nBilling Team',
          channel: 'DOCUMENT',
          subject: 'General Invoice Receipt',
          status: 'APPROVED',
          category: 'Finance',
          tags: ['receipt', 'invoice'],
          hasLetterhead: true,
          letterheadHeader: 'CENTRA SYSTEMS INTEGRATION\nFinance & Invoices Desk',
          letterheadFooter: 'This is a computer-generated confirmation receipt.',
        }
      );
    }

    // Insert them
    for (const t of templatesToSeed) {
      await prisma.messageTemplate.create({
        data: {
          tenantId,
          ...t
        }
      });
    }
  } catch (error: any) {
    console.error('Failed to seed sector predefined templates:', error.message);
  }
};
