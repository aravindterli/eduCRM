const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

async function main() {
  const tenants = await p.tenant.findMany({
    select: { id: true, name: true, config: true }
  });

  for (const tenant of tenants) {
    const config = tenant.config || {};
    const keys = Object.keys(config);
    console.log(`\n${tenant.name} (${tenant.id}):`);
    console.log('  Config keys:', keys);

    // Look for any meta-related keys
    const metaKeys = keys.filter(k => k.toLowerCase().includes('meta') || k.toLowerCase().includes('lead') || k.toLowerCase().includes('facebook'));
    if (metaKeys.length > 0) {
      console.log('  Meta-related keys:', metaKeys);
      for (const k of metaKeys) {
        const val = config[k];
        console.log(`  [${k}]:`, JSON.stringify(val, null, 4));
      }
    }
  }
}

main()
  .catch(e => console.error(e))
  .finally(() => p.$disconnect());
