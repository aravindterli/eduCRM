import { Prisma } from '@prisma/client';
import prisma from '../config/prisma';

export class CounselingService {
  async scheduleFollowUp(data: any) {
    let tenantId = data.tenantId;
    
    // Check if lead exists and belongs to the user's tenant
    const leadWhere: any = { id: data.leadId };
    if (tenantId) {
      leadWhere.tenantId = tenantId;
    }
    
    // If requestingUser is a standard counselor, ensure the lead is assigned to them
    if (data.requestingUser) {
      const roleType = typeof data.requestingUser.role === 'object' && data.requestingUser.role !== null
        ? data.requestingUser.role.type
        : data.requestingUser.role;
      if (roleType === 'STANDARDUSER') {
        leadWhere.assignedId = data.requestingUser.id;
      }
    }

    const lead = await prisma.lead.findFirst({ where: leadWhere });
    if (!lead) {
      throw new Error('Lead not found or unauthorized access to this lead');
    }

    if (!tenantId) {
      tenantId = lead.tenantId;
    }

    return await prisma.followUp.create({
      data: {
        leadId: data.leadId,
        assignedId: data.assignedId,
        notes: data.notes,
        scheduledAt: new Date(data.scheduledAt),
        tenantId,
      },
    });
  }

  async logCounseling(data: any) {
    const tenantId = data.tenantId;
    const leadWhere: any = { id: data.leadId };
    if (tenantId) {
      leadWhere.tenantId = tenantId;
    }

    if (data.requestingUser) {
      const roleType = typeof data.requestingUser.role === 'object' && data.requestingUser.role !== null
        ? data.requestingUser.role.type
        : data.requestingUser.role;
      if (roleType === 'STANDARDUSER') {
        leadWhere.assignedId = data.requestingUser.id;
      }
    }

    const lead = await prisma.lead.findFirst({ where: leadWhere });
    if (!lead) {
      throw new Error('Lead not found or unauthorized access to this lead');
    }

    const log = await prisma.counselingLog.create({
      data: {
        notes: data.notes,
        recommendation: data.recommendation,
        assignedTo: { connect: { id: data.assignedId } },
        lead: { connect: { id: data.leadId } },
        tenant: { connect: { id: tenantId || lead.tenantId } }
      },
    });

    // Update lead stage to RESPONDED
    await prisma.lead.update({
      where: { id: data.leadId },
      data: { stage: 'RESPONDED' },
    });

    return log;
  }

  async getassignedToSchedule(assignedId: string, tenantId?: string) {
    const where: any = {
      assignedId,
      completedAt: null,
    };
    if (tenantId) {
      where.tenantId = tenantId;
    }
    return await prisma.followUp.findMany({
      where,
      include: { lead: true },
      orderBy: { scheduledAt: 'asc' },
    });
  }

  async getStudentsForCounseling(user?: any) {
    const where: Prisma.LeadWhereInput = {
      stage: {
        in: [
          'QUALIFIED',
          'MEETING SCHEDULED',
          'MEETING_SCHEDULED',
          'PROPOSAL SENT',
          'PROPOSAL_SENT',
          'NEGOTIATION'
        ]
      }
    };

    if (user) {
      if (user.tenantId) {
        where.tenantId = user.tenantId;
      }
      if (user.role) {
        const roleName = typeof user.role === 'string' ? user.role : (user.role.name || user.role.type);
        const roleUpper = roleName.toUpperCase();
        if (roleUpper !== 'SUPERADMIN' && roleUpper !== 'ADMIN') {
          where.assignedId = user.id;
        }
      }
    }

    return await prisma.lead.findMany({
      where,
      orderBy: { createdAt: 'desc' }
    });
  }
}

export default new CounselingService();
