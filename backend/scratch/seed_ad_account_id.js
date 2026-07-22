const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

const AD_ACCOUNT_ID = '3026700387420823';
// Techoptima University tenant ID (the one with metaLeads configured)
const TENANT_ID = 'd826f8f2-8e39-4391-9b24-bf433eee0602';

async function main() {
  const tenant = await p.tenant.findUnique({
    where: { id: TENANT_ID },
    select: { id: true, name: true, config: true }
  });

  if (!tenant) {
    console.error('Tenant not found');
    return;
  }

  const config = tenant.config || {};
  const metaLeads = config.metaLeads || config.metaleads || {};

  console.log('Current metaLeads config:', JSON.stringify(metaLeads, null, 2));

  if (metaLeads.adAccountId) {
    console.log(`adAccountId already set: ${metaLeads.adAccountId}`);
    return;
  }

  // Inject adAccountId — use the same key that already exists in config
  const configKey = config.metaLeads ? 'metaLeads' : 'metaleads';
  const updatedConfig = {
    ...config,
    [configKey]: {
      ...metaLeads,
      adAccountId: AD_ACCOUNT_ID
    }
  };

  await p.tenant.update({
    where: { id: TENANT_ID },
    data: { config: updatedConfig }
  });

  console.log(`✅ ${tenant.name} — adAccountId set to ${AD_ACCOUNT_ID} under [${configKey}]`);
}

main()
  .catch(e => console.error(e))
  .finally(() => p.$disconnect());
