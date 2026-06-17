import prisma from '../config/prisma';

export class CatalogService {
  async getAllCatalogs(tenantId?: string) {
    return await (prisma.catalog as any).findMany({
      where: tenantId ? { tenantId } : {},
      orderBy: { name: 'asc' }
    });
  }

  async getCatalogById(id: string) {
    return await (prisma.catalog as any).findUnique({
      where: { id }
    });
  }

  async updateCatalog(id: string, data: any) {
    const current = await (prisma.catalog as any).findUnique({ where: { id } });
    if (!current) throw new Error('Catalog item not found');

    return await (prisma.catalog as any).update({
      where: { id },
      data: {
        name: data.name !== undefined ? data.name : current.name,
        description: data.description !== undefined ? data.description : current.description,
        baseFee: data.baseFee !== undefined ? parseFloat(data.baseFee) : current.baseFee,
        category: data.category !== undefined ? data.category : current.category,
        status: data.status !== undefined ? data.status : current.status,
        availableUnits: data.availableUnits !== undefined ? parseInt(data.availableUnits) : current.availableUnits,
        totalUnits: data.totalUnits !== undefined ? parseInt(data.totalUnits) : current.totalUnits,
        location: data.location !== undefined ? data.location : current.location,
        createdBy: data.createdBy !== undefined ? data.createdBy : current.createdBy,
        units: data.units !== undefined ? data.units : current.units,
        pricing: data.pricing !== undefined ? data.pricing : current.pricing,
        activities: data.activities !== undefined ? data.activities : current.activities,
        timeline: data.timeline !== undefined ? data.timeline : current.timeline,
      }
    });
  }

  async createCatalog(data: any) {
    const tenant = await prisma.tenant.findUnique({ where: { id: data.tenantId } });
    const sector = tenant?.sector || 'GENERIC';

    let defaultTimeline = [
      { label: 'Project Launch', date: new Date().toISOString(), status: 'COMPLETED' },
      { label: 'Foundation Work', date: '', status: 'PENDING' },
      { label: 'Structure Framing', date: '', status: 'PENDING' },
      { label: 'Brickwork & MEP', date: '', status: 'PENDING' },
      { label: 'Finishing & Painting', date: '', status: 'PENDING' },
      { label: 'Handover & Possession', date: '', status: 'PENDING' }
    ];

    let defaultPricing = {
      baseRate: data.baseFee || 0,
      plc: 0,
      parking: 0,
      clubMembership: 0,
      gst: 5
    };

    let defaultActivities = [
      { date: new Date().toISOString(), type: 'SYSTEM', text: 'Catalog entry initialized in property management registry', user: 'System' }
    ];

    let defaultCategory = 'Apartment';

    if (sector === 'EDUCATION') {
      defaultTimeline = [
        { label: 'Applications Open', date: new Date().toISOString(), status: 'COMPLETED' },
        { label: 'Entrance Examination', date: '', status: 'PENDING' },
        { label: 'Merit List Announcement', date: '', status: 'PENDING' },
        { label: 'Document Verification', date: '', status: 'PENDING' },
        { label: 'Student Orientation', date: '', status: 'PENDING' },
        { label: 'Commencement of Classes', date: '', status: 'PENDING' }
      ];
      defaultPricing = {
        baseRate: data.baseFee || 0,
        plc: 0, // Registration Fee
        parking: 0, // Library Fee
        clubMembership: 0, // Laboratory Charges
        gst: 18
      };
      defaultActivities = [
        { date: new Date().toISOString(), type: 'SYSTEM', text: 'Course catalog entry initialized in academic registry', user: 'System' }
      ];
      defaultCategory = 'Degree';
    } else if (sector === 'HEALTHCARE') {
      defaultTimeline = [
        { label: 'Patient Intake', date: new Date().toISOString(), status: 'COMPLETED' },
        { label: 'Diagnostics & Screening', date: '', status: 'PENDING' },
        { label: 'Specialist Consultation', date: '', status: 'PENDING' },
        { label: 'Medical Procedure / Treatment', date: '', status: 'PENDING' },
        { label: 'Post-Op Care & Recovery', date: '', status: 'PENDING' },
        { label: 'Discharge Summary & Bill Clearance', date: '', status: 'PENDING' }
      ];
      defaultPricing = {
        baseRate: data.baseFee || 0,
        plc: 0, // Diagnostics Fee
        parking: 0, // Operating Room Charges
        clubMembership: 0, // Pharmacy Fee
        gst: 18
      };
      defaultActivities = [
        { date: new Date().toISOString(), type: 'SYSTEM', text: 'Service catalog entry initialized in healthcare registry', user: 'System' }
      ];
      defaultCategory = 'Treatment Package';
    } else if (sector === 'GENERIC') {
      defaultTimeline = [
        { label: 'Engagement Kickoff', date: new Date().toISOString(), status: 'COMPLETED' },
        { label: 'Requirements Gathering', date: '', status: 'PENDING' },
        { label: 'Execution & Setup', date: '', status: 'PENDING' },
        { label: 'Quality Assurance', date: '', status: 'PENDING' },
        { label: 'Client Walkthrough', date: '', status: 'PENDING' },
        { label: 'Final Project Handover', date: '', status: 'PENDING' }
      ];
      defaultPricing = {
        baseRate: data.baseFee || 0,
        plc: 0, // Setup Fee
        parking: 0, // Travel & Logistics Charge
        clubMembership: 0, // Miscellaneous Fee
        gst: 18
      };
      defaultActivities = [
        { date: new Date().toISOString(), type: 'SYSTEM', text: 'Catalog entry initialized in standard service registry', user: 'System' }
      ];
      defaultCategory = 'Offering';
    }

    return await (prisma.catalog as any).create({
      data: {
        name: data.name,
        description: data.description || '',
        baseFee: data.baseFee || 0,
        tenantId: data.tenantId,
        category: data.category || defaultCategory,
        status: data.status || 'ACTIVE',
        availableUnits: data.availableUnits || 0,
        totalUnits: data.totalUnits || 0,
        location: data.location || '',
        createdBy: data.createdBy || '',
        units: data.units || [],
        pricing: data.pricing || defaultPricing,
        activities: data.activities || defaultActivities,
        timeline: data.timeline || defaultTimeline,
      }
    });
  }
}

export default new CatalogService();
