const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();
p.tenant.findMany({ select: { id: true, name: true, config: true } }).then(tenants => {
  for (const t of tenants) {
    const c = t.config || {};
    console.log('\n=== Tenant:', t.id, '-', t.name, '===');
    console.log('config.meta:', JSON.stringify(c.meta || {}));
    console.log('config.metaleads:', JSON.stringify(c.metaleads || {}));
    console.log('config.MetaLeads:', JSON.stringify(c.MetaLeads || {}));
  }
}).catch(e => console.error(e)).finally(() => p.$disconnect());
