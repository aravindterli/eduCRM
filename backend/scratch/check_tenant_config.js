const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
  try {
    const tenantId = 'd826f8f2-8e39-4391-9b24-bf433eee0602';
    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
      select: { config: true }
    });
    console.log('Tenant Config:');
    console.log(JSON.stringify(tenant?.config, null, 2));
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

run();
