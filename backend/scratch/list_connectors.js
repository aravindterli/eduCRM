const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

async function main() {
  const connectors = await p.connectorDefinition.findMany({
    select: { id: true, name: true, fields: true }
  });
  console.log(JSON.stringify(connectors, null, 2));
}

main()
  .catch(e => console.error(e))
  .finally(() => p.$disconnect());
