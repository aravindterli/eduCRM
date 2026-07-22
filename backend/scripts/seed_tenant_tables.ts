import { PrismaClient, RoleType, Sector, ApplicationStatus, PaymentStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function seedRoles(tenant: any) {
  console.log(`[${tenant.slug}] 🎭 Seeding Roles...`);
  const roleTypes = Object.values(RoleType);
  for (const type of roleTypes) {
    const existing = await prisma.role.findFirst({
      where: { tenantId: tenant.id, type }
    });
    if (!existing) {
      const roleName = type.split('_').map(word => word.charAt(0) + word.slice(1).toLowerCase()).join(' ');
      await prisma.role.create({
        data: {
          name: roleName,
          type,
          permissions: {
            description: `Custom permissions for ${type} role in ${tenant.name}`,
          },
          tenantId: tenant.id,
        },
      });
      console.log(`  - Created Role: ${roleName}`);
    } else {
      console.log(`  - Role already exists: ${existing.name}`);
    }
  }
  console.log(`[${tenant.slug}] ✅ Roles seeding completed.`);
}

async function seedUsers(tenant: any) {
  console.log(`[${tenant.slug}] 👥 Seeding Users...`);
  const adminRole = await prisma.role.findFirst({ where: { tenantId: tenant.id, type: 'ADMIN' } });
  const standardRole = await prisma.role.findFirst({ where: { tenantId: tenant.id, type: 'STANDARDUSER' } });

  if (!adminRole || !standardRole) {
    console.error('❌ Required roles (ADMIN/STANDARDUSER) not found. Please run seed roles first.');
    return;
  }

  const passwordHash = await bcrypt.hash('counselor123', 10);
  
  let usersData: { name: string; email: string; roleId: string }[] = [];

  if (tenant.sector === Sector.REAL_ESTATE) {
    usersData = [
      { name: 'Zara Khan (Sales Executive)', email: `zarakhan@${tenant.slug}.com`, roleId: adminRole.id },
      { name: 'Mia Davis (Marketing Lead)', email: `miadavis@${tenant.slug}.com`, roleId: standardRole.id },
      { name: 'Oliver Kim (Pre-Sales Caller)', email: `oliverkim@${tenant.slug}.com`, roleId: standardRole.id },
      { name: 'Amelia Wilson (Property Consultant)', email: `ameliawilson@${tenant.slug}.com`, roleId: standardRole.id },
    ];
  } else if (tenant.sector === Sector.HEALTHCARE) {
    usersData = [
      { name: 'Zara Khan (Clinical Operations)', email: `zarakhan@${tenant.slug}.com`, roleId: adminRole.id },
      { name: 'Mia Davis (Patient Outreach)', email: `miadavis@${tenant.slug}.com`, roleId: standardRole.id },
      { name: 'Oliver Kim (Reception Specialist)', email: `oliverkim@${tenant.slug}.com`, roleId: standardRole.id },
      { name: 'Amelia Wilson (Care Coordinator)', email: `ameliawilson@${tenant.slug}.com`, roleId: standardRole.id },
    ];
  } else if (tenant.sector === Sector.EDUCATION) {
    usersData = [
      { name: 'Zara Khan (Admissions Registrar)', email: `zarakhan@${tenant.slug}.com`, roleId: adminRole.id },
      { name: 'Mia Davis (Outreach Director)', email: `miadavis@${tenant.slug}.com`, roleId: standardRole.id },
      { name: 'Oliver Kim (Campus Caller)', email: `oliverkim@${tenant.slug}.com`, roleId: standardRole.id },
      { name: 'Amelia Wilson (Academic Advisor)', email: `ameliawilson@${tenant.slug}.com`, roleId: standardRole.id },
    ];
  } else { // GENERIC
    usersData = [
      { name: 'Zara Khan (Operations Head)', email: `zarakhan@${tenant.slug}.com`, roleId: adminRole.id },
      { name: 'Mia Davis (Campaign Strategist)', email: `miadavis@${tenant.slug}.com`, roleId: standardRole.id },
      { name: 'Oliver Kim (Support Team)', email: `oliverkim@${tenant.slug}.com`, roleId: standardRole.id },
      { name: 'Amelia Wilson (Client Relations)', email: `ameliawilson@${tenant.slug}.com`, roleId: standardRole.id },
    ];
  }

  for (const u of usersData) {
    const existing = await prisma.user.findUnique({ where: { email: u.email } });
    if (!existing) {
      await prisma.user.create({
        data: {
          name: u.name,
          email: u.email,
          password: passwordHash,
          roleId: u.roleId,
          tenantId: tenant.id,
          theme: 'ocean',
          accent: 'blue',
        }
      });
      console.log(`  - Created User: ${u.name} (${u.email})`);
    } else {
      console.log(`  - User already exists: ${existing.name} (${existing.email})`);
    }
  }
  console.log(`[${tenant.slug}] ✅ Users seeding completed.`);
}

async function seedCatalogs(tenant: any) {
  console.log(`[${tenant.slug}] 📂 Seeding Catalogs...`);
  
  let catalogsData: { name: string; baseFee: number; category: string }[] = [];

  if (tenant.sector === Sector.REAL_ESTATE) {
    catalogsData = [
      { name: 'SkyLine Residency (2BHK/3BHK Flats)', baseFee: 75000000, category: 'Apartment' },
      { name: 'GreenMeadow Villas (Premium Villas)', baseFee: 150000000, category: 'Villa' },
      { name: 'Royal Enclave (Residential Plots)', baseFee: 45000000, category: 'Plot' },
      { name: 'TechHub Commercial (Office Spaces)', baseFee: 250000000, category: 'Commercial' },
    ];
  } else if (tenant.sector === Sector.HEALTHCARE) {
    catalogsData = [
      { name: 'Executive Health Screening Package', baseFee: 1500000, category: 'Screening' },
      { name: 'Cardiac Care Specialization Consultation', baseFee: 2500000, category: 'Specialist' },
      { name: 'Joint Replacement & Care Treatment', baseFee: 12000000, category: 'Procedure' },
      { name: 'Pediatric Wellness Care Plan', baseFee: 3500000, category: 'Wellness' },
    ];
  } else if (tenant.sector === Sector.EDUCATION) {
    catalogsData = [
      { name: 'B.Tech Computer Science & Engineering', baseFee: 1500000, category: 'Undergraduate' },
      { name: 'M.Tech Data Science & Analytics', baseFee: 1750000, category: 'Postgraduate' },
      { name: 'Master of Business Administration (MBA)', baseFee: 1200000, category: 'Postgraduate' },
      { name: 'B.Tech Mechanical Engineering', baseFee: 1100000, category: 'Undergraduate' },
    ];
  } else { // GENERIC
    catalogsData = [
      { name: 'Enterprise CRM Suite Plan', baseFee: 9500000, category: 'Offering' },
      { name: 'Corporate Infrastructure Support', baseFee: 18000000, category: 'Offering' },
      { name: 'Cloud Hosting Migration Service', baseFee: 12000000, category: 'Offering' },
      { name: 'Strategic Business Consulting retainer', baseFee: 15000000, category: 'Offering' },
    ];
  }

  for (const item of catalogsData) {
    const existing = await prisma.catalog.findFirst({
      where: { tenantId: tenant.id, name: item.name }
    });

    if (!existing) {
      let timeline = [
        { label: 'Project Launch', date: new Date().toISOString(), status: 'COMPLETED' },
        { label: 'Execution & Setup', date: '', status: 'PENDING' },
        { label: 'Final Delivery & Acceptance', date: '', status: 'PENDING' }
      ];
      let pricing = {
        baseRate: item.baseFee,
        tax: 18
      };
      let activities = [
        { date: new Date().toISOString(), type: 'SYSTEM', text: `Catalog entry initialized for ${item.name}`, user: 'System' }
      ];

      await prisma.catalog.create({
        data: {
          tenantId: tenant.id,
          name: item.name,
          description: `Premium mock offering for ${item.name} under ${tenant.name}`,
          baseFee: item.baseFee,
          category: item.category,
          status: 'ACTIVE',
          timeline,
          pricing,
          activities,
        }
      });
      console.log(`  - Created Catalog: ${item.name}`);
    } else {
      console.log(`  - Catalog already exists: ${existing.name}`);
    }
  }
  console.log(`[${tenant.slug}] ✅ Catalogs seeding completed.`);
}

async function seedCampaigns(tenant: any) {
  console.log(`[${tenant.slug}] 📣 Seeding Campaigns...`);
  const campaigns = [
    { name: 'Q3 Enterprise Push', source: 'social media' },
    { name: 'Annual Referral Drive', source: 'referral' },
    { name: 'Google Search Ads - Brand', source: 'google ads' },
  ];

  for (const c of campaigns) {
    const existing = await prisma.campaign.findFirst({
      where: { tenantId: tenant.id, name: c.name }
    });
    if (!existing) {
      await prisma.campaign.create({
        data: {
          tenantId: tenant.id,
          name: c.name,
          source: c.source,
          startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          endDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
        }
      });
      console.log(`  - Created Campaign: ${c.name}`);
    } else {
      console.log(`  - Campaign already exists: ${existing.name}`);
    }
  }
  console.log(`[${tenant.slug}] ✅ Campaigns seeding completed.`);
}

async function seedLeads(tenant: any) {
  console.log(`[${tenant.slug}] 🎯 Seeding 100 Leads...`);
  const catalogs = await prisma.catalog.findMany({ where: { tenantId: tenant.id } });
  const users = await prisma.user.findMany({ where: { tenantId: tenant.id } });
  const campaigns = await prisma.campaign.findMany({ where: { tenantId: tenant.id } });
  const marketingCampaigns = await prisma.marketingCampaign.findMany({ where: { tenantId: tenant.id } });

  if (catalogs.length === 0 || users.length === 0) {
    console.error('❌ Catalogs or Users are missing. Please seed them first.');
    return;
  }

  const firstNames = [
    'Emily', 'John', 'Michael', 'Sarah', 'Emma', 'David', 'James', 'Olivia', 'Alexander', 'Sofia',
    'Mateo', 'Camila', 'Santiago', 'Isabella', 'Lucas', 'Valentina', 'Yuki', 'Kenji', 'Min-jun', 'Ji-woo',
    'Wei', 'Mei', 'Amir', 'Fatima', 'Youssef', 'Layla', 'Arjun', 'Neha', 'Rahul', 'Anjali',
    'Thomas', 'Chloe', 'Daniel', 'Sophia'
  ];
  const lastNames = [
    'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez',
    'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin',
    'Lee', 'Kim', 'Wang', 'Sato', 'Tanaka', 'Al-Farsi', 'Haddad', 'Sharma', 'Patel', 'Gupta'
  ];

  const stages = ['NEW', 'CONTACTED', 'MEETING SCHEDULED', 'NEGOTIATION', 'CONVERTED'];
  const sources = ['google ads', 'social media', 'referral', 'direct walk-in'];

  let createdCount = 0;

  for (let i = 0; i < 100; i++) {
    const firstName = firstNames[i % firstNames.length];
    const lastName = lastNames[Math.floor(i / firstNames.length) % lastNames.length];
    const name = `${firstName} ${lastName}`;
    const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}.${i + 1}@example.com`;
    const phone = `+9198765${(10000 + i).toString().substring(1)}`;

    const existing = await prisma.lead.findFirst({
      where: { tenantId: tenant.id, email }
    });

    if (!existing) {
      const catalog = catalogs[i % catalogs.length];
      const user = users[i % users.length];
      const campaign = campaigns[i % campaigns.length];
      const marketingCampaign = marketingCampaigns[i % marketingCampaigns.length] || null;
      const stage = stages[i % stages.length];
      const source = sources[i % sources.length];

      await prisma.lead.create({
        data: {
          tenantId: tenant.id,
          name,
          phone,
          email,
          leadSource: source,
          stage,
          priority: i % 3,
          interestedCatalogId: catalog.id,
          assignedId: user.id,
          campaignId: campaign?.id || null,
          marketingCampaignId: marketingCampaign?.id || null,
          createdAt: new Date(Date.now() - (Math.pow(i, 1.5) / 10.5) * 24 * 60 * 60 * 1000),
        }
      });
      createdCount++;
      if (createdCount % 10 === 0) {
        console.log(`  - Created ${createdCount} leads...`);
      }
    }
  }
  console.log(`[${tenant.slug}] ✅ Leads seeding completed. Total new leads seeded: ${createdCount}`);
}

async function seedWebinars(tenant: any) {
  console.log(`[${tenant.slug}] 🖥️ Seeding Webinars...`);
  
  const webinars = [
    { title: 'Accelerating Business Growth with Modern CRMs', desc: 'A masterclass in CRM-driven pipelines.' },
    { title: 'Introductory Workshop and Showcase', desc: 'Understanding core platform services and integrations.' }
  ];

  const leads = await prisma.lead.findMany({ where: { tenantId: tenant.id } });

  for (let i = 0; i < webinars.length; i++) {
    const w = webinars[i];
    let existing = await prisma.webinar.findFirst({
      where: { tenantId: tenant.id, title: w.title }
    });

    const scheduledDate = new Date();
    scheduledDate.setDate(scheduledDate.getDate() + (i === 0 ? 3 : -5)); // One future, one past

    if (!existing) {
      existing = await prisma.webinar.create({
        data: {
          tenantId: tenant.id,
          title: w.title,
          description: w.desc,
          date: scheduledDate,
          meetingId: `MEET-${tenant.slug.toUpperCase()}-${100 + i}`,
          meetingUrl: `https://meet.jit.si/${tenant.slug}-${100 + i}`,
        }
      });
      console.log(`  - Created Webinar: ${w.title}`);
    } else {
      console.log(`  - Webinar already exists: ${existing.title}`);
    }

    // Register a few leads
    if (leads.length > 0) {
      const targetLeads = leads.slice(0, 30);
      let registeredCount = 0;
      for (const lead of targetLeads) {
        const regExists = await prisma.webinarRegistration.findFirst({
          where: { tenantId: tenant.id, webinarId: existing.id, leadId: lead.id }
        });
        if (!regExists) {
          await prisma.webinarRegistration.create({
            data: {
              tenantId: tenant.id,
              webinarId: existing.id,
              leadId: lead.id,
              attended: (existing.date || scheduledDate) < new Date() ? Math.random() > 0.3 : false,
            }
          });
          registeredCount++;
        }
      }
      console.log(`    * Registered ${registeredCount} new leads for this webinar (Total registers in target: ${targetLeads.length})`);
    }
  }
  console.log(`[${tenant.slug}] ✅ Webinars seeding completed.`);
}

async function seedCounseling(tenant: any) {
  console.log(`[${tenant.slug}] 📝 Seeding Counseling Logs & Follow-ups...`);
  const leads = await prisma.lead.findMany({ where: { tenantId: tenant.id } });
  const users = await prisma.user.findMany({ where: { tenantId: tenant.id } });

  if (leads.length === 0 || users.length === 0) {
    console.error('❌ Leads or Users not found. Please run seed leads first.');
    return;
  }

  let logCount = 0;
  let followUpCount = 0;

  for (const lead of leads) {
    const counselor = users.find(u => u.id === lead.assignedId) || users[0];
    
    // Create Counseling Log
    const cExists = await prisma.counselingLog.findFirst({
      where: { tenantId: tenant.id, leadId: lead.id }
    });
    if (!cExists) {
      await prisma.counselingLog.create({
        data: {
          tenantId: tenant.id,
          leadId: lead.id,
          assignedId: counselor.id,
          notes: `Spoke with ${lead.name} regarding interests. Highly responsive. Wants custom timeline details.`,
          recommendation: `Follow up in 2 days to close deal.`,
        }
      });
      logCount++;
    }

    // Create Follow-up
    const fExists = await prisma.followUp.findFirst({
      where: { tenantId: tenant.id, leadId: lead.id }
    });
    if (!fExists) {
      const scheduledAt = new Date();
      scheduledAt.setDate(scheduledAt.getDate() + 2);
      await prisma.followUp.create({
        data: {
          tenantId: tenant.id,
          leadId: lead.id,
          assignedId: counselor.id,
          notes: `Schedule follow-up discussion.`,
          scheduledAt,
          meetingUrl: `https://meet.jit.si/followup-${lead.id.substring(0,8)}`,
        }
      });
      followUpCount++;
    }
  }
  console.log(`[${tenant.slug}] ✅ Counseling logs and follow-ups seeding completed. Created: ${logCount} logs, ${followUpCount} follow-ups.`);
}

async function seedApplications(tenant: any) {
  console.log(`[${tenant.slug}] 📄 Seeding Applications & Admissions...`);
  const convertedLeads = await prisma.lead.findMany({
    where: { tenantId: tenant.id, stage: 'CONVERTED' },
    orderBy: { createdAt: 'asc' }
  });

  if (convertedLeads.length === 0) {
    console.log('  - No CONVERTED leads found. Please seed leads first.');
    return;
  }

  let appCount = 0;
  let admCount = 0;

  for (let i = 0; i < convertedLeads.length; i++) {
    const lead = convertedLeads[i];
    if (!lead.interestedCatalogId) continue;

    // Dates align to lead's createdAt date
    const appDate = new Date(lead.createdAt.getTime() + 12 * 60 * 60 * 1000); // 12 hrs after lead
    const admDate = new Date(appDate.getTime() + 24 * 60 * 60 * 1000); // 24 hrs after app

    let app = await prisma.application.findUnique({
      where: { leadId: lead.id }
    });

    if (!app) {
      app = await prisma.application.create({
        data: {
          tenantId: tenant.id,
          leadId: lead.id,
          catalogId: lead.interestedCatalogId,
          status: ApplicationStatus.VERIFIED,
          submittedAt: appDate,
          createdAt: appDate,
        }
      });
      appCount++;
    }

    // Create Admission
    let admission = await prisma.admission.findUnique({
      where: { applicationId: app.id }
    });

    if (!admission) {
      admission = await prisma.admission.create({
        data: {
          tenantId: tenant.id,
          applicationId: app.id,
          enrollmentId: `ENR-${tenant.slug.toUpperCase()}-${100 + i}`,
          catalogId: lead.interestedCatalogId,
          admittedAt: admDate,
        }
      });
      admCount++;
    }
  }
  console.log(`[${tenant.slug}] ✅ Applications and Admissions seeding completed. Created: ${appCount} applications, ${admCount} admissions (Total converted: ${convertedLeads.length}).`);
}

async function seedPayments(tenant: any) {
  console.log(`[${tenant.slug}] 💳 Seeding Fees & Payments...`);
  const admissions = await prisma.admission.findMany({
    where: { tenantId: tenant.id },
    include: { catalog: true },
    orderBy: { admittedAt: 'asc' }
  });

  if (admissions.length === 0) {
    console.log('  - No Admissions found. Please seed applications first.');
    return;
  }

  let feeCount = 0;
  let payCount = 0;
  let totalRevenueSeeded = 0;

  for (let i = 0; i < admissions.length; i++) {
    const adm = admissions[i];
    const baseFee = adm.catalog?.baseFee || 10000;
    
    // Scale older payments to be smaller and recent ones to be larger (upward trend)
    const trendFactor = 0.3 + (i * 0.068); 
    const feeAmount = Math.round(baseFee * 0.1 * trendFactor) || 1000;

    // Payment dates relative to admission date
    const feeDate = adm.admittedAt || new Date();
    const payDate = new Date(feeDate.getTime() + 1 * 24 * 60 * 60 * 1000); // 1 day after admission

    let fee = await prisma.fee.findFirst({
      where: { tenantId: tenant.id, admissionId: adm.id }
    });

    if (!fee) {
      fee = await prisma.fee.create({
        data: {
          tenantId: tenant.id,
          admissionId: adm.id,
          amount: feeAmount,
          status: 'PAID',
          dueDate: new Date(payDate.getTime() + 10 * 24 * 60 * 60 * 1000),
          createdAt: feeDate,
        }
      });
      feeCount++;
    }

    // Payment record
    const payExists = await prisma.payment.findFirst({
      where: { tenantId: tenant.id, feeId: fee.id }
    });

    if (!payExists) {
      await prisma.payment.create({
        data: {
          tenantId: tenant.id,
          feeId: fee.id,
          amount: feeAmount,
          method: i % 2 === 0 ? 'ONLINE' : 'BANK_TRANSFER',
          transactionId: `TXN-${tenant.slug.toUpperCase()}-${1000 + i}`,
          status: PaymentStatus.SUCCESS,
          createdAt: payDate,
        }
      });
      payCount++;
      totalRevenueSeeded += feeAmount;
    }
  }
  console.log(`[${tenant.slug}] ✅ Fees and Payments seeding completed. Created: ${feeCount} fees, ${payCount} payments. Total revenue added: INR ${totalRevenueSeeded.toLocaleString()}`);
}

async function seedTemplates(tenant: any) {
  console.log(`[${tenant.slug}] ✉️ Seeding Message Templates & Notification Rules...`);
  
  const templates = [
    {
      name: 'Welcome Email (Lead Created)',
      channel: 'EMAIL',
      subject: '👋 Welcome to CentraCRM - Your Journey Starts Here!',
      content: 'Hi ${name},\n\nThank you for your interest in our programs! We have received your inquiry from ${leadSource}.\n\nA dedicated counselor will be reaching out to you shortly to guide you through the next steps.\n\nBest Regards,\nAdmissions Team'
    },
    {
      name: 'Welcome WhatsApp (Lead Created)',
      channel: 'WHATSAPP',
      content: 'Hi ${name}! 👋 Welcome to CentraCRM. We have received your inquiry for our programs. A counselor will call you shortly to assist you. Stay tuned!'
    },
    {
      name: 'Lead Assignment Notification',
      channel: 'WHATSAPP',
      content: 'Hi ${name}, our expert counselor ${staffName} has been assigned to help you with your application. Expect a call shortly!'
    },
    {
      name: 'Call Reminder (Lead)',
      channel: 'WHATSAPP',
      content: 'Reminder: You have a scheduled call with your counselor ${staffName} at ${scheduledAt}. Talk soon!'
    },
    {
      name: 'Counseling Invite',
      channel: 'EMAIL',
      subject: '📅 Invitation: Counseling Session',
      content: 'Hi ${name},\n\nYou have a counseling session scheduled with ${counselorName} at ${scheduledAt}.\n\nPlease join using this link: ${meetingUrl}\n\nSee you there!'
    },
    {
      name: 'Webinar Confirmation',
      channel: 'EMAIL',
      subject: '🎓 Webinar Registration Confirmed: ${webinarTitle}',
      content: 'Hi ${name},\n\nYou are successfully registered for the webinar: ${webinarTitle}.\n\nDate: ${webinarDate}\nTime: ${webinarTime}\n\nJoin Link: ${meetingUrl}'
    },
    {
      name: 'Webinar Reminder Email',
      channel: 'EMAIL',
      subject: '⏰ Reminder: Webinar "${webinarTitle}" starts soon',
      content: 'Hi ${name},\n\nThis is a quick reminder that the webinar "${webinarTitle}" you registered for is starting soon!\n\nDate: ${webinarDate}\nTime: ${webinarTime}\n\nJoin Link: ${meetingUrl}\n\nLooking forward to seeing you there!\n\nBest Regards,\n${fromName}'
    },
    {
      name: 'Webinar Reminder',
      channel: 'WHATSAPP',
      content: 'Hi ${name}, the webinar "${webinarTitle}" is starting soon at ${webinarTime}! Click here to join: ${meetingUrl}'
    },
    {
      name: 'Application Update',
      channel: 'EMAIL',
      subject: '✨ Update: Your Application Status',
      content: 'Hi ${name},\n\nYour application status has been updated. Log in to your portal to see the latest progress.\n\nBest Regards,\nAdmissions Team'
    },
    {
      name: 'Admission Confirmed',
      channel: 'EMAIL',
      subject: '🎉 Congratulations! Your Admission is Confirmed',
      content: 'Hi ${name},\n\nWe are thrilled to inform you that your admission to ${programName} has been officially confirmed!\n\nEnrollment ID: ${enrollmentId}\n\nOur finance team will contact you shortly regarding fee payment.'
    },
    {
      name: 'Fee Due Reminder',
      channel: 'WHATSAPP',
      content: 'Hi ${name}, this is a friendly reminder that your fee payment of ₹${amount} is due on ${dueDate}. Please pay soon to avoid any late fees.'
    },
    {
      name: 'Payment Receipt',
      channel: 'EMAIL',
      subject: '💰 Payment Received - Thank You',
      content: 'Hi ${name},\n\nWe have received your payment of ₹${amount} for ${purpose}.\n\nTransaction ID: ${transactionId}\nDate: ${paymentDate}'
    },
    {
      name: 'Re-engagement Message',
      channel: 'WHATSAPP',
      content: 'Hi ${name}, we haven\'t heard from you in a while! Are you still interested in pursuing your studies? Reply if you\'d like to chat!'
    },
    {
      name: 'Application Rejected',
      channel: 'EMAIL',
      subject: 'Update regarding your application',
      content: 'Hi ${name},\n\nThank you for your interest. Unfortunately, your application has been declined at this stage due to: ${reason}.\n\nWe wish you the best for your future endeavors.'
    },
    {
      name: 'Internal: New Lead Alert',
      channel: 'INTERNAL',
      subject: '🚀 New Lead Assigned',
      content: 'New lead: ${name} from ${source}. Priority: ${priority}'
    },
    {
      name: 'Internal: Follow-up Reminder',
      channel: 'INTERNAL',
      subject: '📅 Upcoming Follow-up',
      content: 'Call with ${leadName} in ${mins} minutes. Notes: ${notes}'
    },
    {
      name: 'Internal: Follow-up Overdue',
      channel: 'INTERNAL',
      subject: '⚠️ Follow-up OVERDUE',
      content: 'Missed call with ${leadName}. It was scheduled for ${scheduledAt}. Please call ASAP!'
    },
    {
      name: 'Internal: Counseling Handover',
      channel: 'INTERNAL',
      subject: '🤝 Counseling Handover',
      content: 'Lead ${name} has been assigned to you for counseling. Priority: ${priority}'
    },
    {
      name: 'Internal: Admission Alert',
      channel: 'INTERNAL',
      subject: '🎓 New Admission Confirmed',
      content: 'Student ${leadName} has confirmed admission for ${programName}. Finance setup needed.'
    },
    {
      name: 'Internal: Payment Alert',
      channel: 'INTERNAL',
      subject: '💸 Payment Received',
      content: 'Payment of ₹${amount} received from ${name} for ${purpose}.'
    },
    {
      name: 'Internal: Daily Task Summary',
      channel: 'EMAIL',
      subject: '📋 Your Daily Summary - ${date}',
      content: 'Hi ${name},\n\nYou have ${count} follow-ups scheduled for today. Good luck!'
    },
    {
      name: 'Internal: Weekly Finance Report',
      channel: 'EMAIL',
      subject: '📊 Weekly Finance Summary',
      content: 'Total collections this week: ₹${amount}. Week: ${week}'
    },
    {
      name: 'Internal: System Backup',
      channel: 'INTERNAL',
      subject: '💾 Backup Complete',
      content: 'The daily database backup has been successfully completed.'
    }
  ];

  const rules = [
    { trigger: 'LEAD_CREATED', channel: 'EMAIL', templateName: 'Welcome Email (Lead Created)', offsets: [0] },
    { trigger: 'LEAD_CREATED', channel: 'WHATSAPP', templateName: 'Welcome WhatsApp (Lead Created)', offsets: [0] },
    { trigger: 'LEAD_ASSIGNED', channel: 'WHATSAPP', templateName: 'Lead Assignment Notification', offsets: [0] },
    { trigger: 'FOLLOW_UP_CREATED', channel: 'WHATSAPP', templateName: 'Call Reminder (Lead)', offsets: [-60, -10] },
    { trigger: 'COUNSELING_SCHEDULED', channel: 'EMAIL', templateName: 'Counseling Invite', offsets: [0, -1440, -60] },
    { trigger: 'WEBINAR_REGISTERED', channel: 'EMAIL', templateName: 'Webinar Confirmation', offsets: [0] },
    { trigger: 'WEBINAR_STARTING', channel: 'WHATSAPP', templateName: 'Webinar Reminder', offsets: [-1440, -60, -15] },
    { trigger: 'WEBINAR_STARTING', channel: 'EMAIL', templateName: 'Webinar Reminder Email', offsets: [-1440, -60, -15] },
    { trigger: 'APPLICATION_STARTED', channel: 'EMAIL', templateName: 'Application Update', offsets: [0] },
    { trigger: 'APPLICATION_SUBMITTED', channel: 'EMAIL', templateName: 'Application Update', offsets: [0] },
    { trigger: 'APPLICATION_VERIFIED', channel: 'EMAIL', templateName: 'Application Update', offsets: [0] },
    { trigger: 'APPLICATION_REJECTED', channel: 'EMAIL', templateName: 'Application Rejected', offsets: [0] },
    { trigger: 'ADMISSION_CONFIRMED', channel: 'EMAIL', templateName: 'Admission Confirmed', offsets: [0] },
    { trigger: 'FEE_DUE_REMINDER', channel: 'WHATSAPP', templateName: 'Fee Due Reminder', offsets: [-4320, -1440, 0] },
    { trigger: 'PAYMENT_RECEIVED', channel: 'EMAIL', templateName: 'Payment Receipt', offsets: [0] },
    { trigger: 'RE_ENGAGEMENT_DRIP', channel: 'WHATSAPP', templateName: 'Re-engagement Message', offsets: [2880, 10080] },
    
    // INTERNAL RULES
    { trigger: 'LEAD_CREATED', channel: 'INTERNAL', templateName: 'Internal: New Lead Alert', offsets: [0] },
    { trigger: 'LEAD_ASSIGNED', channel: 'INTERNAL', templateName: 'Internal: New Lead Alert', offsets: [0] },
    { trigger: 'FOLLOW_UP_CREATED', channel: 'INTERNAL', templateName: 'Internal: Follow-up Reminder', offsets: [-30, -10] },
    { trigger: 'FOLLOW_UP_OVERDUE', channel: 'INTERNAL', templateName: 'Internal: Follow-up Overdue', offsets: [60] },
    { trigger: 'COUNSELING_SCHEDULED', channel: 'INTERNAL', templateName: 'Internal: Counseling Handover', offsets: [0, -30, -10] },
    { trigger: 'ADMISSION_CONFIRMED', channel: 'INTERNAL', templateName: 'Internal: Admission Alert', offsets: [0] },
    { trigger: 'PAYMENT_RECEIVED', channel: 'INTERNAL', templateName: 'Internal: Payment Alert', offsets: [0] },
    { trigger: 'DAILY_SUMMARY_TELECALLER', channel: 'EMAIL', templateName: 'Internal: Daily Task Summary', offsets: [0] },
    { trigger: 'DAILY_SUMMARY_COUNSELOR', channel: 'EMAIL', templateName: 'Internal: Daily Task Summary', offsets: [0] },
    { trigger: 'WEEKLY_FINANCE_REPORT', channel: 'EMAIL', templateName: 'Internal: Weekly Finance Report', offsets: [0] },
    { trigger: 'SYSTEM_BACKUP', channel: 'INTERNAL', templateName: 'Internal: System Backup', offsets: [0] }
  ];

  const templateIdsMap: Record<string, string> = {};
  for (const t of templates) {
    const templateName = t.name;
    const template = await prisma.messageTemplate.upsert({
      where: {
        tenantId_name: {
          tenantId: tenant.id,
          name: templateName
        }
      },
      update: {
        content: t.content,
        channel: t.channel,
        subject: t.subject || null,
      },
      create: {
        name: templateName,
        content: t.content,
        channel: t.channel,
        subject: t.subject || null,
        tenantId: tenant.id
      }
    });
    templateIdsMap[t.name] = template.id;
  }
  console.log(`  - Seeded ${templates.length} templates.`);

  let rulesCreated = 0;
  let rulesUpdated = 0;
  for (const r of rules) {
    const templateId = templateIdsMap[r.templateName];
    if (templateId) {
      const existing = await prisma.notificationRule.findFirst({
        where: { tenantId: tenant.id, trigger: r.trigger, channel: r.channel }
      });

      if (!existing) {
        await prisma.notificationRule.create({
          data: {
            name: `${r.trigger} ${r.channel} Default`,
            trigger: r.trigger,
            channel: r.channel,
            templateId,
            isActive: true,
            offsets: r.offsets,
            tenantId: tenant.id
          }
        });
        rulesCreated++;
      } else {
        await prisma.notificationRule.update({
          where: { id: existing.id },
          data: {
            templateId,
            offsets: r.offsets,
            isActive: true
          }
        });
        rulesUpdated++;
      }
    }
  }
  console.log(`  - Seeded/Updated notification rules. Created: ${rulesCreated}, Updated: ${rulesUpdated}.`);
}

async function seedNotifications(tenant: any) {
  console.log(`[${tenant.slug}] 🔔 Seeding Notifications & Scheduled Queue...`);
  const users = await prisma.user.findMany({ where: { tenantId: tenant.id } });
  const leads = await prisma.lead.findMany({ where: { tenantId: tenant.id } });
  const templates = await prisma.messageTemplate.findMany({ where: { tenantId: tenant.id } });

  if (users.length === 0 || leads.length === 0) {
    console.error('❌ Users or Leads not found. Please seed them first.');
    return;
  }

  // 1. Seed standard in-app notifications
  let notificationCount = 0;
  for (let i = 0; i < 20; i++) {
    const user = users[i % users.length];
    const lead = leads[i % leads.length];
    
    await prisma.notification.create({
      data: {
        tenantId: tenant.id,
        userId: user.id,
        leadId: lead.id,
        title: i % 2 === 0 ? 'New Lead Assigned' : 'Follow-up Call Overdue',
        message: i % 2 === 0 
          ? `Lead "${lead.name}" has been assigned to you.` 
          : `Scheduled follow-up with "${lead.name}" is past due. Please action.`,
        type: i % 2 === 0 ? 'LEAD_ASSIGNED' : 'FOLLOW_UP_OVERDUE',
        isRead: i < 12,
        createdAt: new Date(Date.now() - i * 4 * 60 * 60 * 1000),
      }
    });
    notificationCount++;
  }
  console.log(`  - Created ${notificationCount} internal notifications for staff.`);

  // 2. Seed ScheduledNotifications
  let scheduledCount = 0;
  const channels = ['EMAIL', 'WHATSAPP'];
  
  for (let i = 0; i < 30; i++) {
    const lead = leads[i % leads.length];
    const template = templates[i % templates.length] || null;
    const isSent = i < 20;

    const scheduledDate = new Date();
    scheduledDate.setHours(scheduledDate.getHours() + (isSent ? -i : i));

    await prisma.scheduledNotification.create({
      data: {
        tenantId: tenant.id,
        trigger: template ? template.name : 'MANUAL_OUTREACH',
        channel: template ? template.channel : channels[i % channels.length],
        recipientId: lead.id,
        contactInfo: template?.channel === 'EMAIL' ? (lead.email || 'lead@example.com') : lead.phone,
        templateId: template?.id || null,
        subject: template?.subject || 'Important CRM Update',
        body: template 
          ? template.content.replace('${name}', lead.name).replace('${leadSource}', lead.leadSource)
          : `Hello ${lead.name}, this is an automated message regarding your application.`,
        scheduledAt: scheduledDate,
        sentAt: isSent ? scheduledDate : null,
        status: isSent ? 'SENT' : 'PENDING',
        deliveredAt: isSent ? new Date(scheduledDate.getTime() + 2000) : null,
        openedAt: isSent && i % 3 === 0 ? new Date(scheduledDate.getTime() + 10000) : null,
        clickedAt: isSent && i % 6 === 0 ? new Date(scheduledDate.getTime() + 15000) : null,
      }
    });
    scheduledCount++;
  }
  console.log(`  - Created ${scheduledCount} scheduled/sent queue notifications.`);
}

async function seedMarketingCampaigns(tenant: any) {
  console.log(`[${tenant.slug}] 📈 Seeding Marketing Campaigns & Social Analytics...`);
  
  const template = await prisma.messageTemplate.findFirst({
    where: { tenantId: tenant.id, channel: 'EMAIL' }
  });

  const whatsappTemplate = await prisma.messageTemplate.findFirst({
    where: { tenantId: tenant.id, channel: 'WHATSAPP' }
  });

  const campaignsData = [
    // ── DIRECT / EMAIL ──────────────────────────────────────────────
    {
      name: 'Q3 Enterprise Software Blast',
      campaignKind: 'DIRECT',
      channel: 'EMAIL',
      status: 'COMPLETED',
      description: 'Mass email campaign promoting enterprise CRM solutions to corporate directors.',
      type: 'BROADCAST',
      targetCount: 155000,
      sentCount: 154800,
      failedCount: 200,
      createdBy: 'Zara Khan',
      tags: ['Enterprise', 'Q3', 'Email'],
      startedAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000),
      completedAt: new Date(Date.now() - 44 * 24 * 60 * 60 * 1000),
      templateId: template?.id || null,
    },
    {
      name: 'Welcome Onboarding Email Series',
      campaignKind: 'DIRECT',
      channel: 'EMAIL',
      status: 'IN_PROGRESS',
      description: 'Drip series sent to newly registered users guiding them through the CRM setup steps.',
      type: 'DRIP',
      targetCount: 3400,
      sentCount: 2100,
      failedCount: 45,
      createdBy: 'Mia Davis',
      tags: ['Onboarding', 'Drip', 'Email'],
      startedAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000),
      templateId: template?.id || null,
    },
    {
      name: 'Upcoming Webinar Registration Drive',
      campaignKind: 'DIRECT',
      channel: 'EMAIL',
      status: 'COMPLETED',
      description: 'Promotional email to existing leads inviting them to attend the upcoming product webinar.',
      type: 'BROADCAST',
      targetCount: 8500,
      sentCount: 8487,
      failedCount: 13,
      createdBy: 'Zara Khan',
      tags: ['Webinar', 'Registration', 'Email'],
      startedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
      completedAt: new Date(Date.now() - 19 * 24 * 60 * 60 * 1000),
      templateId: template?.id || null,
    },
    {
      name: 'Monthly Newsletter — July Edition',
      campaignKind: 'DIRECT',
      channel: 'EMAIL',
      status: 'COMPLETED',
      description: 'Monthly roundup of product updates, case studies, and industry news for all active subscribers.',
      type: 'BROADCAST',
      targetCount: 22000,
      sentCount: 21894,
      failedCount: 106,
      createdBy: 'Mia Davis',
      tags: ['Newsletter', 'Monthly', 'Email'],
      startedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      completedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
      templateId: template?.id || null,
    },
    {
      name: 'Dormant Lead Re-Activation',
      campaignKind: 'DIRECT',
      channel: 'EMAIL',
      status: 'DRAFT',
      description: 'Targeted email to leads who have not interacted in the last 60 days with a special offer.',
      type: 'DRIP',
      targetCount: 5600,
      sentCount: 0,
      failedCount: 0,
      createdBy: 'Zara Khan',
      tags: ['Re-activation', 'Dormant', 'Email'],
      templateId: template?.id || null,
    },
    // ── DIRECT / WHATSAPP ────────────────────────────────────────────
    {
      name: 'WhatsApp Re-engagement Drip V2',
      campaignKind: 'DIRECT',
      channel: 'WHATSAPP',
      status: 'IN_PROGRESS',
      description: 'Automated WhatsApp messaging to leads who haven\'t responded in 14 days.',
      type: 'DRIP',
      targetCount: 1200,
      sentCount: 450,
      failedCount: 5,
      createdBy: 'Mia Davis',
      tags: ['Re-engagement', 'WhatsApp', 'Drip'],
      startedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      templateId: whatsappTemplate?.id || null,
    },
    {
      name: 'Admission Deadline Reminder — WhatsApp Blast',
      campaignKind: 'DIRECT',
      channel: 'WHATSAPP',
      status: 'COMPLETED',
      description: 'Urgent WhatsApp reminder to all leads with pending applications about the admission deadline.',
      type: 'BROADCAST',
      targetCount: 2800,
      sentCount: 2786,
      failedCount: 14,
      createdBy: 'Zara Khan',
      tags: ['Deadline', 'WhatsApp', 'Admissions'],
      startedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      completedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      templateId: whatsappTemplate?.id || null,
    },
    {
      name: 'Post-Counseling Follow-up — WhatsApp',
      campaignKind: 'DIRECT',
      channel: 'WHATSAPP',
      status: 'IN_PROGRESS',
      description: 'Automated WhatsApp follow-up 24 hours after a counseling session is completed.',
      type: 'TRIGGER',
      targetCount: 600,
      sentCount: 382,
      failedCount: 3,
      createdBy: 'Mia Davis',
      tags: ['Follow-up', 'WhatsApp', 'Counseling'],
      startedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
      templateId: whatsappTemplate?.id || null,
    },
    // ── SOCIAL MEDIA CAMPAIGNS ────────────────────────────────────────
    {
      name: 'CentraCRM Launch Promo (Social Media)',
      campaignKind: 'SOCIAL',
      channel: 'MULTI',
      status: 'PUBLISHED',
      description: 'Promotional post across Facebook, Instagram, and LinkedIn for product launch.',
      socialPlatforms: ['FACEBOOK', 'INSTAGRAM', 'LINKEDIN'],
      socialContent: {
        text: 'Revolutionize your admissions and sales pipeline with CentraCRM. Scalable, secure, and sector-aware.',
        imageUrl: 'https://images.unsplash.com/photo-1551434678-e076c223a692',
        linkUrl: 'https://centracrm.com/launch',
        linkTitle: 'CentraCRM Launch Page'
      },
      createdBy: 'Mia Davis',
      tags: ['Launch', 'Social', 'BrandAwareness']
    },
    {
      name: 'Real Estate Sector Feature Spotlight',
      campaignKind: 'SOCIAL',
      channel: 'MULTI',
      status: 'PUBLISHED',
      description: 'Targeted social content showcasing the CRM\'s real estate pipeline features to property professionals.',
      socialPlatforms: ['FACEBOOK', 'LINKEDIN'],
      socialContent: {
        text: 'Manage site visits, bookings, and commissions all from one place. Centra CRM — built for real estate.',
        imageUrl: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa',
        linkUrl: 'https://centracrm.com/real-estate',
        linkTitle: 'Centra CRM for Real Estate'
      },
      createdBy: 'Zara Khan',
      tags: ['RealEstate', 'LinkedIn', 'Feature']
    },
    {
      name: 'Education CRM — Instagram Reel Campaign',
      campaignKind: 'SOCIAL',
      channel: 'MULTI',
      status: 'PUBLISHED',
      description: 'Short-form video reels explaining the education CRM workflow for international study counselors.',
      socialPlatforms: ['INSTAGRAM', 'FACEBOOK'],
      socialContent: {
        text: 'From inquiry to visa — track every step with Centra CRM. Designed for education consultancies.',
        imageUrl: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1',
        linkUrl: 'https://centracrm.com/education',
        linkTitle: 'Centra CRM for Education'
      },
      createdBy: 'Mia Davis',
      tags: ['Education', 'Instagram', 'Reels']
    },
    {
      name: 'LinkedIn Thought Leadership — CRM Trends 2025',
      campaignKind: 'SOCIAL',
      channel: 'MULTI',
      status: 'DRAFT',
      description: 'Long-form LinkedIn article post on top CRM automation trends for service businesses in 2025.',
      socialPlatforms: ['LINKEDIN'],
      socialContent: {
        text: 'The future of CRM is sector-aware automation. Here\'s what service businesses need to know in 2025.',
        imageUrl: 'https://images.unsplash.com/photo-1552664730-d307ca884978',
        linkUrl: 'https://centracrm.com/blog/crm-trends-2025',
        linkTitle: 'CRM Trends 2025 — Centra Blog'
      },
      createdBy: 'Zara Khan',
      tags: ['LinkedIn', 'ThoughtLeadership', 'B2B']
    }
  ];

  let directCount = 0;
  let socialCount = 0;

  for (const c of campaignsData) {
    const existing = await prisma.marketingCampaign.findFirst({
      where: { tenantId: tenant.id, name: c.name }
    });

    if (!existing) {
      const mc = await prisma.marketingCampaign.create({
        data: {
          tenantId: tenant.id,
          name: c.name,
          campaignKind: c.campaignKind,
          channel: c.channel,
          status: c.status,
          description: c.description,
          type: c.type || 'BROADCAST',
          targetCount: c.targetCount || 0,
          sentCount: c.sentCount || 0,
          failedCount: c.failedCount || 0,
          createdBy: c.createdBy,
          tags: c.tags,
          startedAt: c.startedAt || null,
          completedAt: c.completedAt || null,
          templateId: c.templateId || null,
          socialPlatforms: c.socialPlatforms || [],
          socialContent: c.socialContent || undefined,
          channels: c.channel ? [c.channel] : [],
        }
      });

      if (c.campaignKind === 'DIRECT') {
        directCount++;
      } else {
        socialCount++;
        for (const platform of c.socialPlatforms || []) {
          const isInstagram = platform === 'INSTAGRAM';
          const isLinkedIn = platform === 'LINKEDIN';
          await prisma.socialCampaignAnalytics.create({
            data: {
              tenantId: tenant.id,
              campaignId: mc.id,
              platform,
              reach: Math.round((isLinkedIn ? 80000 : 150000) + Math.random() * 50000),
              impressions: Math.round((isLinkedIn ? 120000 : 200000) + Math.random() * 100000),
              reactions: Math.round((isLinkedIn ? 4000 : 10000) + Math.random() * 5000),
              reactionsBreakdown: {
                like: Math.round((isLinkedIn ? 3200 : 8000) + Math.random() * 2000),
                love: Math.round((isLinkedIn ? 600 : 1500) + Math.random() * 500),
                wow: Math.round((isLinkedIn ? 200 : 500) + Math.random() * 500)
              },
              comments: Math.round((isLinkedIn ? 300 : 800) + Math.random() * 400),
              shares: Math.round((isLinkedIn ? 500 : 1200) + Math.random() * 600),
              clicks: Math.round((isLinkedIn ? 6000 : 15000) + Math.random() * 5000),
              saves: Math.round((isInstagram ? 1200 : 600) + Math.random() * 300),
              videoViews: isInstagram ? Math.round(30000 + Math.random() * 15000) : 0,
              engagementRate: (isLinkedIn ? 3.8 : 5.4) + Math.random() * 2.5,
            }
          });
        }
      }
    } else {
      console.log(`  - Marketing campaign already exists: ${c.name}`);
    }
  }

  console.log(`  - Seeded ${directCount} direct marketing campaigns and ${socialCount} social campaigns with analytics.`);
}

async function main() {
  const tenantId = process.argv[2];
  const table = process.argv[3];

  if (!tenantId) {
    console.error('Usage: npx ts-node scripts/seed_tenant_tables.ts <tenantId> [table]');
    console.error('Available tables: roles, users, catalogs, campaigns, templates, marketing, leads, webinars, counseling, applications, payments, notifications, all');
    process.exit(1);
  }

  // 1. Verify tenant exists
  const tenant = await prisma.tenant.findUnique({
    where: { id: tenantId }
  });

  if (!tenant) {
    console.error(`❌ Tenant with ID ${tenantId} not found.`);
    process.exit(1);
  }

  console.log(`\n======================================================`);
  console.log(`🌱 Seeding Tenant: "${tenant.name}" (Slug: "${tenant.slug}", Sector: ${tenant.sector})`);
  console.log(`======================================================`);

  const targetTable = table ? table.toLowerCase() : 'all';

  if (targetTable === 'all') {
    console.log(`[${tenant.slug}] 🧹 Wiping existing mock data for a clean high-value seed...`);
    await prisma.socialCampaignAnalytics.deleteMany({ where: { tenantId: tenant.id } });
    await prisma.scheduledNotification.deleteMany({ where: { tenantId: tenant.id } });
    await prisma.notification.deleteMany({ where: { tenantId: tenant.id } });
    await prisma.notificationRule.deleteMany({ where: { tenantId: tenant.id } });
    await prisma.messageTemplate.deleteMany({ where: { tenantId: tenant.id } });
    await prisma.payment.deleteMany({ where: { tenantId: tenant.id } });
    await prisma.fee.deleteMany({ where: { tenantId: tenant.id } });
    await prisma.admission.deleteMany({ where: { tenantId: tenant.id } });
    await prisma.application.deleteMany({ where: { tenantId: tenant.id } });
    await prisma.counselingLog.deleteMany({ where: { tenantId: tenant.id } });
    await prisma.followUp.deleteMany({ where: { tenantId: tenant.id } });
    await prisma.webinarRegistration.deleteMany({ where: { tenantId: tenant.id } });
    await prisma.webinar.deleteMany({ where: { tenantId: tenant.id } });
    await prisma.lead.deleteMany({ where: { tenantId: tenant.id } });
    await prisma.campaign.deleteMany({ where: { tenantId: tenant.id } });
    await prisma.marketingCampaign.deleteMany({ where: { tenantId: tenant.id } });
    await prisma.catalog.deleteMany({ where: { tenantId: tenant.id } });
    console.log(`[${tenant.slug}] ✅ Cleanup complete.`);
  }

  if (targetTable === 'roles' || targetTable === 'all') {
    await seedRoles(tenant);
  }
  if (targetTable === 'users' || targetTable === 'all') {
    await seedUsers(tenant);
  }
  if (targetTable === 'catalogs' || targetTable === 'all') {
    await seedCatalogs(tenant);
  }
  if (targetTable === 'campaigns' || targetTable === 'all') {
    await seedCampaigns(tenant);
  }
  if (targetTable === 'templates' || targetTable === 'all') {
    await seedTemplates(tenant);
  }
  if (targetTable === 'marketing' || targetTable === 'all') {
    await seedMarketingCampaigns(tenant);
  }
  if (targetTable === 'leads' || targetTable === 'all') {
    await seedLeads(tenant);
  }
  if (targetTable === 'webinars' || targetTable === 'all') {
    await seedWebinars(tenant);
  }
  if (targetTable === 'counseling' || targetTable === 'all') {
    await seedCounseling(tenant);
  }
  if (targetTable === 'applications' || targetTable === 'all') {
    await seedApplications(tenant);
  }
  if (targetTable === 'payments' || targetTable === 'all') {
    await seedPayments(tenant);
  }
  if (targetTable === 'notifications' || targetTable === 'all') {
    await seedNotifications(tenant);
  }

  console.log(`\n🎉 Seeding finished successfully for: ${targetTable}`);
}

main()
  .catch((e) => {
    console.error('❌ Seeding process error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
