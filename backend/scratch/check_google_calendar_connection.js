const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
  console.log('🔍 Checking stored Google Calendar configurations...');
  const tenants = await prisma.tenant.findMany({
    select: { id: true, name: true, config: true }
  });

  for (const tenant of tenants) {
    const config = tenant.config || {};
    const gc = config.googlecalendar || config.googleCalendar || {};
    
    console.log(`\nTenant: ${tenant.name} (${tenant.id})`);
    if (gc.accessToken) {
      console.log('✅ Google Calendar is CONNECTED!');
      console.log(`   - Client ID: ${gc.clientId ? gc.clientId.substring(0, 15) + '...' : 'None'}`);
      console.log(`   - Access Token: ${gc.accessToken ? gc.accessToken.substring(0, 10) + '...' : 'None'}`);
      console.log(`   - Refresh Token: ${gc.refreshToken ? gc.refreshToken.substring(0, 10) + '...' : 'None'}`);
      console.log(`   - Expires At: ${gc.expiresAt ? new Date(gc.expiresAt).toLocaleString() : 'None'}`);
    } else {
      console.log('❌ Google Calendar is NOT connected yet.');
    }
  }
}

run()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
