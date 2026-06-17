import { PrismaClient, RoleType } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding test data...');
  
  // 1. Create assignedTo Role
  let assignedToRole = await prisma.role.findFirst({
    where: { type: RoleType.STANDARDUSER }
  });
  if (!assignedToRole) {
    assignedToRole = await prisma.role.create({
      data: {
        name: 'Standard User',
        type: RoleType.STANDARDUSER,
        permissions: { can_counsel: true }
      }
    });
  }
  console.log('assignedTo Role created/found');

  // 2. Create Test assignedTo User
  const testUser = await prisma.user.upsert({
    where: { email: 'assignedTo@test.com' },
    update: {},
    create: {
      name: 'Test assignedTo',
      email: 'assignedTo@test.com',
      password: 'hashed_password', // Mock password
      roleId: assignedToRole.id
    }
  });
  console.log('Test assignedTo User created/found:', testUser.id);
  
  // 3. Ensure some catalogs exist
  const firstTenant = await prisma.tenant.findFirst();
  if (firstTenant) {
    const existingCatalog = await prisma.catalog.findFirst({
      where: { tenantId: firstTenant.id, name: 'Computer Science' }
    });
    if (!existingCatalog) {
      await prisma.catalog.create({
        data: {
          name: 'Computer Science',
          description: 'Test catalog',
          tenantId: firstTenant.id
        }
      });
      console.log('Test Catalog created');
    } else {
      console.log('Test Catalog already exists');
    }
  } else {
    console.log('No tenant found, skipping Catalog seed');
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
