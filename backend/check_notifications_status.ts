import prisma from './config/prisma';

async function main() {
  console.log('--- NOTIFICATIONS STATUS ANALYSIS ---');

  // 1. Scheduled Notifications counts by status
  const scheduledCounts = await prisma.$queryRaw`
    SELECT status, COUNT(*)::int as count 
    FROM "ScheduledNotification" 
    GROUP BY status
  ` as any[];

  console.log('\n[1] Scheduled Notification Queue Counts:');
  if (scheduledCounts.length === 0) {
    console.log('No scheduled notifications found in the database.');
  } else {
    scheduledCounts.forEach(row => {
      console.log(`  - ${row.status}: ${row.count}`);
    });
  }

  // 2. In-App Notifications count
  const inAppCounts = await prisma.$queryRaw`
    SELECT "isRead", COUNT(*)::int as count 
    FROM "Notification" 
    GROUP BY "isRead"
  ` as any[];

  console.log('\n[2] In-App Notifications (Notification table):');
  if (inAppCounts.length === 0) {
    console.log('No in-app notifications found in the database.');
  } else {
    inAppCounts.forEach(row => {
      console.log(`  - ${row.isRead ? 'Read' : 'Unread'}: ${row.count}`);
    });
  }

  // 2b. Latest In-App Notifications detail
  const latestInApp = await prisma.notification.findMany({
    orderBy: { createdAt: 'desc' },
    take: 5
  });
  console.log('\n[2b] Latest In-App Notifications Detail:');
  if (latestInApp.length === 0) {
    console.log('No in-app notifications.');
  } else {
    latestInApp.forEach((n, idx) => {
      console.log(`  ${idx + 1}. Title: "${n.title}" | Msg: "${n.message}" | Type: "${n.type}" | Created: ${n.createdAt}`);
    });
  }

  // 3. Failed notifications detail (last 5 failures)
  const failures = await (prisma as any).scheduledNotification.findMany({
    where: { status: 'FAILED' },
    orderBy: { updatedAt: 'desc' },
    take: 5
  });

  console.log('\n[3] Latest Queue Failures (Max 5):');
  if (failures.length === 0) {
    console.log('No failed notifications in the queue.');
  } else {
    failures.forEach((f: any, idx: number) => {
      console.log(`\n  --- Failure ${idx + 1} ---`);
      console.log(`  ID: ${f.id}`);
      console.log(`  Trigger: ${f.trigger}`);
      console.log(`  Channel: ${f.channel}`);
      console.log(`  Recipient/Contact: ${f.contactInfo || f.recipientId}`);
      console.log(`  Error: ${f.errorLog}`);
      console.log(`  Scheduled At: ${f.scheduledAt}`);
      console.log(`  Updated At: ${f.updatedAt}`);
      console.log(`  Retry Count: ${f.retryCount}`);
    });
  }

  // 4. Pending notifications due now or in the past
  const duePending = await (prisma as any).scheduledNotification.count({
    where: {
      status: 'PENDING',
      scheduledAt: { lte: new Date() }
    }
  });

  console.log(`\n[4] Pending items due right now (or overdue): ${duePending}`);

  // 5. Active rules configured per tenant
  const rules = await prisma.notificationRule.findMany({
    include: { 
      tenant: { select: { name: true } },
      template: true 
    }
  });

  console.log('\n[5] Notification Rules Configured:');
  if (rules.length === 0) {
    console.log('No rules configured.');
  } else {
    rules.forEach(r => {
      console.log(`  - Tenant: ${r.tenant.name} | Rule: ${r.name} | Trigger: ${r.trigger} | Channel: ${r.channel} | Active: ${r.isActive} | Template: ${r.template ? r.template.name : 'NONE'} | Subject: "${r.template?.subject}" | Body: "${r.template?.content}"`);
    });
  }

  // 6. Message Templates in the database
  const templates = await prisma.messageTemplate.findMany();
  console.log('\n[6] Message Templates in Database:');
  if (templates.length === 0) {
    console.log('No templates found.');
  } else {
    templates.forEach(t => {
      console.log(`  - ID: ${t.id} | Name: "${t.name}" | Channel: ${t.channel} | Subject: "${t.subject}"`);
    });
  }
}

main()
  .catch(err => console.error('Error running diagnostic:', err))
  .finally(() => prisma.$disconnect());
