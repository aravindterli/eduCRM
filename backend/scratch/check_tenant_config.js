const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const tenant = await prisma.tenant.findUnique({
    where: { id: 'd826f8f2-8e39-4391-9b24-bf433eee0602' }
  });
  console.log('Tenant:', tenant.name);
  console.log('Config:', JSON.stringify(tenant.config, null, 2));
}

run().then(() => process.exit(0)).catch(err => { console.error(err); process.exit(1); });
