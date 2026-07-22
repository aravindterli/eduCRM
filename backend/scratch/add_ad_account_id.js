const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

async function main() {
  // Get current fields for MetaLeads connector
  const connector = await p.connectorDefinition.findUnique({
    where: { id: 'MetaLeads' },
    select: { fields: true }
  });

  if (!connector) {
    console.error('MetaLeads connector not found');
    return;
  }

  const currentFields = connector.fields;
  console.log('Current fields:', JSON.stringify(currentFields, null, 2));

  // Add adAccountId field if not already present
  const fields = Array.isArray(currentFields) ? currentFields : [];
  const alreadyHasAdAccountId = fields.some((f) => f.name === 'adAccountId');

  if (alreadyHasAdAccountId) {
    console.log('adAccountId field already exists — skipping.');
    return;
  }

  const updatedFields = [
    ...fields,
    {
      name: 'adAccountId',
      label: 'Ad Account ID (for Paid Ads)',
      isSensitive: false,
      placeholder: 'e.g. 3026700387420823'
    }
  ];

  await p.connectorDefinition.update({
    where: { id: 'MetaLeads' },
    data: { fields: updatedFields }
  });

  console.log('✅ adAccountId field added to MetaLeads connector successfully.');
}

main()
  .catch(e => console.error(e))
  .finally(() => p.$disconnect());
