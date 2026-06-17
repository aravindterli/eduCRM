import { Prisma } from '@prisma/client';
import prisma from '../config/prisma';

export class LeadRepository {
  async create(tenantId: string, data: any) {
    const { campaignId, interestedCatalogId, assignedId, marketingCampaignId, tenantId: _, ...rest } = data;
    const createData: Prisma.LeadCreateInput = {
      ...rest,
      tenant: { connect: { id: tenantId } }
    };

    if (campaignId) createData.campaign = { connect: { id: campaignId } };
    if (interestedCatalogId) createData.catalog = { connect: { id: interestedCatalogId } };
    if (assignedId) createData.assignedTo = { connect: { id: assignedId } };
    if (marketingCampaignId) createData.marketingCampaign = { connect: { id: marketingCampaignId } };

    return await prisma.lead.create({
      data: createData
    });
  }

  async findMany(tenantId: string, options: { 
    skip?: number; 
    take?: number; 
    where?: Prisma.LeadWhereInput; 
    orderBy?: Prisma.LeadOrderByWithRelationInput;
  }) {
    return await prisma.lead.findMany({
      ...options,
      where: {
        ...options.where,
        tenantId
      },
      include: {
        catalog: true,
        campaign: true,
        assignedTo: true,
        application: {
          include: { documents: true }
        },
        followUps: true,
        counselingLogs: true,
        communicationLogs: { orderBy: { timestamp: 'desc' } },
        notes: { orderBy: { createdAt: 'desc' }, include: { assignedTo: { select: { id: true, name: true } } } },
        webinarRegistrations: {
          include: {
            webinar: true
          }
        }
      },
    });
  }

  async findUnique(tenantId: string, id: string) {
    return await prisma.lead.findFirst({
      where: { id, tenantId },
      include: {
        catalog: true,
        campaign: true,
        assignedTo: true,
        followUps: true,
        counselingLogs: true,
        communicationLogs: { orderBy: { timestamp: 'desc' } },
        notes: { orderBy: { createdAt: 'desc' }, include: { assignedTo: { select: { id: true, name: true } } } },
        webinarRegistrations: {
          include: {
            webinar: true
          }
        },
        application: {
          include: { documents: true }
        }
      },
    });
  }

  async update(tenantId: string, id: string, data: any) {
    const { campaignId, interestedCatalogId, assignedId, marketingCampaignId, tenantId: _, ...rest } = data;
    const updateData: Prisma.LeadUpdateInput = {
      ...rest
    };

    if (campaignId === null) updateData.campaign = { disconnect: true };
    else if (campaignId) updateData.campaign = { connect: { id: campaignId } };

    if (interestedCatalogId === null) updateData.catalog = { disconnect: true };
    else if (interestedCatalogId) updateData.catalog = { connect: { id: interestedCatalogId } };

    if (assignedId === null) updateData.assignedTo = { disconnect: true };
    else if (assignedId) updateData.assignedTo = { connect: { id: assignedId } };

    if (marketingCampaignId === null) updateData.marketingCampaign = { disconnect: true };
    else if (marketingCampaignId) updateData.marketingCampaign = { connect: { id: marketingCampaignId } };

    return await prisma.lead.update({
      where: { id, tenantId },
      data: updateData,
    });
  }

  async delete(tenantId: string, id: string) {
    return await prisma.lead.delete({
      where: { id, tenantId }
    });
  }

  async count(tenantId: string, where?: Prisma.LeadWhereInput) {
    return await prisma.lead.count({
      where: {
        ...where,
        tenantId
      }
    });
  }
}

export default new LeadRepository();
