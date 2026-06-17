import prisma from '../config/prisma';
import { autoAssignLead } from '../utils/assignment';
import CommunicationService from './communication.service';
import LeadService from './lead.service';
import NotificationDispatcher from './notificationDispatcher.service';

const parseDescription = (descString: string | null) => {
  try {
    if (descString && descString.trim().startsWith('{')) {
      return JSON.parse(descString);
    }
  } catch (e) {}
  return { text: descString || '', host: 'Dr. Ramesh Kumar' };
};

export class WebinarService {
  async createWebinar(data: any) {
    const slug = data.title.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-') + '-' + Math.random().toString(36).substring(2, 7);
    const meetingUrl = `https://meet.jit.si/centracrm-${slug}#config.prejoinPageEnabled=false&config.startWithAudioMuted=true&config.startWithVideoMuted=true`;

    return await prisma.webinar.create({
      data: {
        tenantId: data.tenantId,
        title: data.title,
        description: data.description,
        date: new Date(data.date),
        meetingId: slug,
        meetingUrl: meetingUrl,
      },
    });
  }

  async updateWebinar(id: string, data: any, tenantId?: string) {
    const oldWebinar = await prisma.webinar.findUnique({ where: { id } });
    if (!oldWebinar) throw new Error('Webinar not found');
    if (tenantId && oldWebinar.tenantId !== tenantId) {
      throw new Error('Unauthorized access to this webinar');
    }

    const updated = await prisma.webinar.update({
      where: { id },
      data: {
        title: data.title,
        description: data.description,
        date: data.date ? new Date(data.date) : undefined,
      },
    });

    const oldDate = new Date(oldWebinar.date).getTime();
    const newDate = data.date ? new Date(data.date).getTime() : oldDate;

    if (oldDate !== newDate) {
      console.log(`[WebinarService] Webinar date changed from ${new Date(oldDate).toISOString()} to ${new Date(newDate).toISOString()} for ${id}. Rescheduling reminders...`);
      try {
        const registrations = await prisma.webinarRegistration.findMany({
          where: { webinarId: id },
          include: { lead: true }
        });

        if (registrations.length > 0) {
          const parsed = parseDescription(updated.description);
          const hostName = parsed.host || 'Dr. Ramesh Kumar';
          const webinarTime = new Date(updated.date);
          const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';

          for (const reg of registrations) {
            // 1. Delete all future pending WEBINAR_STARTING reminders for this registration
            await (prisma as any).scheduledNotification.deleteMany({
              where: {
                leadId: reg.leadId,
                trigger: 'WEBINAR_STARTING',
                status: 'PENDING',
                payload: {
                  path: ['meetingUrl'],
                  string_contains: reg.id
                }
              }
            });

            // 2. Enqueue new reminders
            if (reg.lead) {
              const joinUrl = `${frontendUrl}/webinar/join/${reg.id}`;
              const payload = {
                name: reg.lead.name,
                webinarTitle: updated.title,
                webinarDate: webinarTime.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' }),
                webinarTime: webinarTime.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }),
                meetingUrl: joinUrl,
                fromName: hostName,
              };

              NotificationDispatcher.enqueueFromTrigger({
                tenantId: updated.tenantId,
                trigger: 'WEBINAR_STARTING',
                eventTime: webinarTime,
                leadId: reg.lead.id,
                contactInfo: reg.lead.email || reg.lead.phone,
                payload,
              }).catch(() => {});
            }
          }
          console.log(`[WebinarService] Successfully rescheduled reminders for ${registrations.length} registration(s).`);
        }
      } catch (err) {
        console.error('[WebinarService] Failed to reschedule notifications:', err);
      }
    }

    return updated;
  }

  async deleteWebinar(id: string, tenantId?: string) {
    if (tenantId) {
      const existing = await prisma.webinar.findUnique({ where: { id } });
      if (!existing || existing.tenantId !== tenantId) {
        throw new Error('Unauthorized access to this webinar');
      }
    }
    return await prisma.webinar.delete({ where: { id } });
  }

  async registerLead(webinarId: string, leadId: string, tenantId?: string) {
    const webinar = await prisma.webinar.findUnique({ where: { id: webinarId } });
    if (!webinar) throw new Error('Webinar not found');
    if (tenantId && webinar.tenantId !== tenantId) {
      throw new Error('Unauthorized access to this webinar');
    }

    const lead = await prisma.lead.findUnique({ where: { id: leadId } });
    if (!lead) throw new Error('Lead not found');
    if (tenantId && lead.tenantId !== tenantId) {
      throw new Error('Unauthorized access to this lead');
    }

    const registration = await prisma.webinarRegistration.create({
      data: {
        webinarId,
        leadId,
        tenantId: webinar.tenantId,
      },
    });

    await prisma.lead.update({
      where: { id: leadId },
      data: { stage: 'RESPONDED' },
    });

    // Send confirmation + enqueue multi-timing reminders
    try {
      const lead = await prisma.lead.findUnique({ where: { id: leadId } });
      if (lead) {
        const parsed = parseDescription(webinar.description);
        const hostName = parsed.host || 'Dr. Ramesh Kumar';
        const webinarTime = new Date(webinar.date);
        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
        const joinUrl = `${frontendUrl}/webinar/join/${registration.id}`;
        
        const payload = {
          name: lead.name,
          webinarTitle: webinar.title,
          webinarDate: webinarTime.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' }),
          webinarTime: webinarTime.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }),
          meetingUrl: joinUrl,
          fromName: hostName,
        };

        // L5: Immediate confirmation
        NotificationDispatcher.enqueueFromTrigger({
          tenantId: webinar.tenantId,
          trigger: 'WEBINAR_REGISTERED',
          eventTime: new Date(),
          leadId: lead.id,
          contactInfo: lead.email || lead.phone,
          payload,
        }).catch(() => {});

        // L6: Reminders at 1 day, 1 hr, 15 min before
        NotificationDispatcher.enqueueFromTrigger({
          tenantId: webinar.tenantId,
          trigger: 'WEBINAR_STARTING',
          eventTime: webinarTime,
          leadId: lead.id,
          contactInfo: lead.email || lead.phone,
          payload,
        }).catch(() => {});
      }
    } catch (err) {
      console.error('[WebinarService] Failed to send registration email:', err);
    }

    return registration;
  }

  async trackAttendance(registrationId: string, attended: boolean) {
    const registration = await prisma.webinarRegistration.update({
      where: { id: registrationId },
      data: { attended },
      include: { webinar: true },
    });

    if (attended) {
      const lead = await prisma.lead.update({
        where: { id: registration.leadId },
        data: { stage: 'RESPONDED' },
      });

      // Notify lead (Post-Webinar thank you)
      NotificationDispatcher.enqueueFromTrigger({
        tenantId: lead.tenantId,
        trigger: 'WEBINAR_ATTENDED',
        eventTime: new Date(),
        leadId: lead.id,
        contactInfo: lead.email || lead.phone,
        payload: { name: lead.name, webinarTitle: (registration as any).webinar?.title || 'the webinar' },
      }).catch(() => {});
    }


    return registration;
  }

  async getWebinars(tenantId?: string) {
    const whereClause = tenantId ? { tenantId } : {};
    return await prisma.webinar.findMany({
      where: whereClause,
      include: {
        _count: { select: { registrations: true } },
        registrations: {
          include: {
            lead: {
              select: {
                id: true,
                name: true,
                email: true,
                phone: true
              }
            }
          }
        }
      },
      orderBy: { date: 'asc' },
    });
  }

  async getWebinarById(id: string) {
    return await prisma.webinar.findUnique({
      where: { id },
      include: {
        _count: { select: { registrations: true } },
      },
    });
  }

  async getUpcomingWebinars() {
    return await prisma.webinar.findMany({
      where: {
        date: { gte: new Date() }
      },
      include: {
        _count: { select: { registrations: true } }
      },
      orderBy: { date: 'asc' },
      take: 5
    });
  }

  async registerLeadPublic(webinarId: string, data: { name: string, email: string, phone: string, eduBackground?: string }) {
    const webinar = await prisma.webinar.findUnique({ where: { id: webinarId } });
    if (!webinar) throw new Error('Webinar not found');
    const tenantId = webinar.tenantId;

    // 1. find or create lead by email/phone within tenant
    let lead = await prisma.lead.findFirst({
      where: {
        tenantId,
        OR: [
          data.email ? { email: data.email } : {},
          data.phone ? { phone: data.phone } : {},
        ].filter(cond => Object.keys(cond).length > 0)
      }
    });

    let isNewLead = false;
    if (!lead) {
      isNewLead = true;
      lead = await prisma.lead.create({
        data: {
          tenantId,
          name: data.name,
          email: data.email || '',
          phone: data.phone || '',
          eduBackground: data.eduBackground,
          leadSource: 'WEBINAR',
          stage: 'RESPONDED',
        }
      });
    } else {
      lead = await prisma.lead.update({
        where: { id: lead.id },
        data: { stage: 'RESPONDED' }
      });
    }

    if (isNewLead) {
      await autoAssignLead(tenantId, lead.id);
    }


    // Lead Scoring (for both new and existing leads as it's a new interaction)
    await LeadService.calculateLeadScore(tenantId, lead.id);

    // Activity Logging
    const AuditService = (await import('./audit.service')).default;
    await AuditService.log(
      tenantId,
      isNewLead ? `New lead created via Webinar: ${lead.name}` : `Existing lead registered for Webinar: ${lead.name}`,
      undefined,
      { leadId: lead.id, webinarId, source: 'WEBINAR' }
    );
    // --- END LEAD FLOW ---

    // 2. Check if already registered for THIS webinar
    const existingRegistration = await prisma.webinarRegistration.findFirst({
      where: {
        webinarId,
        leadId: lead.id
      }
    });

    if (existingRegistration) {
      return { message: 'Already registered', lead, registration: existingRegistration };
    }

    // 3. Create registration
    const registration = await prisma.webinarRegistration.create({
      data: {
        webinarId,
        leadId: lead.id,
        tenantId,
      }
    });

    // Send confirmation + enqueue multi-timing reminders
    try {
      const parsed = parseDescription(webinar.description);
      const hostName = parsed.host || 'Dr. Ramesh Kumar';
      const webinarTime = new Date(webinar.date);
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      const joinUrl = `${frontendUrl}/webinar/join/${registration.id}`;

      const payload = {
        name: lead.name,
        webinarTitle: webinar.title,
        webinarDate: webinarTime.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' }),
        webinarTime: webinarTime.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }),
        meetingUrl: joinUrl,
        fromName: hostName,
      };

      // L5: Immediate confirmation
      NotificationDispatcher.enqueueFromTrigger({
        tenantId,
        trigger: 'WEBINAR_REGISTERED',
        eventTime: new Date(),
        leadId: lead.id,
        contactInfo: lead.email || lead.phone,
        payload,
      }).catch(() => {});

      // L6: Reminders at 1 day, 1 hr, 15 min before
      NotificationDispatcher.enqueueFromTrigger({
        tenantId,
        trigger: 'WEBINAR_STARTING',
        eventTime: webinarTime,
        leadId: lead.id,
        contactInfo: lead.email || lead.phone,
        payload,
      }).catch(() => {});
    } catch (err) {
      console.error('[WebinarService] Failed to send registration email:', err);
    }


    return { message: 'Registration successful', lead, registration };
  }
}

export default new WebinarService();
