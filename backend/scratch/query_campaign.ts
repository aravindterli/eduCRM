import prisma from '../config/prisma';

async function main() {
  const tenants = await prisma.tenant.findMany({
    select: { id: true, name: true, config: true }
  });

  console.log('--- TENANTS & FACEBOOK CONFIG ---');
  for (const t of tenants) {
    const config = (t.config as any) || {};
    console.log(`Tenant ID: ${t.id}`);
    console.log(`Tenant Name: ${t.name}`);
    console.log(`Facebook Config: ${JSON.stringify(config.facebookpages || config.facebookPages || {})}`);
    console.log('-------------------------------');
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
