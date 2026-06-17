import { PrismaClient, RoleType } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding test users...');
  
  const password = await bcrypt.hash('password123', 10);
  
  // Find tenant to assign these test users to
  // Prefer Techoptima University (touniversity-edu), fallback to any non-system tenant
  let targetTenant = await prisma.tenant.findUnique({
    where: { slug: 'touniversity-edu' }
  });
  
  if (!targetTenant) {
    targetTenant = await prisma.tenant.findFirst({
      where: { slug: { not: 'system' } }
    });
  }

  if (targetTenant) {
    console.log(`🎯 Found target tenant for seeding: ${targetTenant.name} (${targetTenant.slug})`);
  } else {
    console.log('⚠️ No target tenant found. Seeding users with tenantId: null');
  }

  const tenantId = targetTenant ? targetTenant.id : null;
  
  const userPresets = [
    {
      name: 'Admin User',
      email: 'admin@test.com',
      roleType: RoleType.ADMIN,
      roleName: 'ADMIN',
      permissions: {}
    },
    {
      name: 'Marketing User',
      email: 'marketing@test.com',
      roleType: RoleType.STANDARDUSER,
      roleName: 'Marketing',
      permissions: {
        marketing: { read: true, write: true, edit: true, delete: true },
        leads: { read: true, write: true, edit: true, delete: false },
        reports: { read: true, write: false, edit: false, delete: false },
        finance: { read: false, write: false, edit: false, delete: false }
      }
    },
    {
      name: 'Telecaller User',
      email: 'telecaller@test.com',
      roleType: RoleType.STANDARDUSER,
      roleName: 'Telecaller',
      permissions: {
        leads: { read: true, write: true, edit: true, delete: false },
        meetings: { read: true, write: true, edit: true, delete: false },
        programs: { read: false, write: false, edit: false, delete: false },
        reports: { read: true, write: false, edit: false, delete: false }
      }
    },
    {
      name: 'assignedTo User',
      email: 'assignedTo@test.com',
      roleType: RoleType.STANDARDUSER,
      roleName: 'Counselor',
      permissions: {
        leads: { read: true, write: true, edit: true, delete: false },
        meetings: { read: true, write: true, edit: true, delete: false },
        reports: { read: true, write: false, edit: false, delete: false }
      }
    },
    {
      name: 'Finance User',
      email: 'finance@test.com',
      roleType: RoleType.STANDARDUSER,
      roleName: 'Finance',
      permissions: {
        finance: { read: true, write: true, edit: true, delete: false }
      }
    },
  ];

  for (const preset of userPresets) {
    // Upsert the role first
    let role = await prisma.role.findFirst({
      where: { 
        name: preset.roleName, 
        type: preset.roleType,
        tenantId: tenantId
      }
    });

    if (!role) {
      role = await prisma.role.create({
        data: {
          name: preset.roleName,
          type: preset.roleType,
          permissions: preset.permissions,
          tenantId: tenantId
        }
      });
      console.log(`Created role ${preset.roleName}`);
    } else {
      // Update permissions if role already exists
      role = await prisma.role.update({
        where: { id: role.id },
        data: {
          permissions: preset.permissions
        }
      });
      console.log(`Updated permissions for role ${preset.roleName}`);
    }

    const user = await prisma.user.upsert({
      where: { email: preset.email },
      update: {
        password: password,
        roleId: role.id,
        tenantId: tenantId
      },
      create: {
        name: preset.name,
        email: preset.email,
        password: password,
        roleId: role.id,
        tenantId: tenantId
      }
    });
    console.log(`User ${preset.name} created/updated: ${user.email} (Tenant: ${targetTenant?.slug || 'none'})`);
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
