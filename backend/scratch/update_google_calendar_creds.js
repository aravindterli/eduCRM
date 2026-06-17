const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const tenants = await prisma.tenant.findMany({
    select: { id: true, name: true }
  });

  for (const tenant of tenants) {
    console.log(`Setting credentials for tenant: ${tenant.name} (${tenant.id})`);

    const existingConfig = tenant.config || {};
    const updatedConfig = {
      ...existingConfig,
      googlecalendar: {
        clientId: process.env.GOOGLE_CLIENT_ID || 'placeholder-client-id',
        clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'placeholder-client-secret',
        redirectUri: process.env.GOOGLE_REDIRECT_URI || 'placeholder-redirect-uri'
      }
    };

    await prisma.tenant.update({
      where: { id: tenant.id },
      data: { config: updatedConfig }
    });
  }

  console.log('✅ Google Calendar credentials successfully updated for all tenants!');
}

run()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
