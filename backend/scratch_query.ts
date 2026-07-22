import prisma from './config/prisma';

async function main() {
  console.log('Querying last 5 scheduled notifications...');
  const notifications = await (prisma as any).scheduledNotification.findMany({
    orderBy: { createdAt: 'desc' },
    take: 5
  });

  for (const n of notifications) {
    console.log(`\n========================================`);
    console.log(`ID: ${n.id}`);
    console.log(`Channel: ${n.channel}`);
    console.log(`Status: ${n.status}`);
    console.log(`Contact: ${n.contactInfo}`);
    console.log(`Subject: ${n.subject}`);
    console.log(`Body Snippet: ${n.body ? n.body.substring(0, 150) : 'null'}`);
  }
}

main()
  .catch(err => console.error(err))
  .finally(() => prisma.$disconnect());
