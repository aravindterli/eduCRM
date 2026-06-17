import { PrismaClient, RoleType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding global SUPERADMIN role...');

  let superAdminRole = await prisma.role.findFirst({
    where: { type: RoleType.SUPERADMIN, tenantId: null }
  });

  if (!superAdminRole) {
    superAdminRole = await prisma.role.create({
      data: {
        name: 'Super Administrator',
        type: RoleType.SUPERADMIN,
        permissions: {
          description: 'Global Super Admin with unrestricted access across the entire platform',
          all: true
        },
        tenantId: null,
      }
    });
  }

  console.log('✅ Global SUPERADMIN role created successfully with ID:', superAdminRole.id);
}

main()
  .catch((e) => {
    console.error('❌ Failed to seed global superadmin:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
