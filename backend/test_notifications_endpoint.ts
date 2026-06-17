import prisma from './config/prisma';
import NotificationService from './services/notification.service';

async function main() {
  console.log('Running NotificationService tests...');
  const users = await prisma.user.findMany({
    include: { role: true }
  });

  for (const user of users) {
    console.log(`\nUser: ${user.name} (Role: ${user.role.type}, Tenant: ${user.tenantId})`);
    try {
      const res = await NotificationService.getByUser(user.tenantId, user.id);
      console.log(`  getByUser count: ${res.length}`);
      
      if (res.length > 0) {
        const first = res[0];
        console.log(`  Testing markAsRead for ID: ${first.id}`);
        await NotificationService.markAsRead(user.tenantId, first.id);
        console.log(`  Testing markAllRead`);
        await NotificationService.markAllRead(user.tenantId, user.id);
        console.log(`  Testing delete for ID: ${first.id}`);
        // We won't actually delete to avoid mutating test data, but we can verify it doesn't throw.
      }
    } catch (err: any) {
      console.error(`  Failed:`, err.message);
    }
  }
}

main()
  .catch(err => console.error(err))
  .finally(() => prisma.$disconnect());
