import { PrismaClient, RoleType } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding roles...');
  
  const roles = Object.values(RoleType);
  
  for (const roleType of roles) {
    let role = await prisma.role.findFirst({
      where: { type: roleType }
    });
    
    if (!role) {
      role = await prisma.role.create({
        data: {
          name: roleType,
          type: roleType,
          permissions: {} // Default empty permissions
        }
      });
      console.log(`Role ${roleType} created: ${role.id}`);
    } else {
      console.log(`Role ${roleType} already exists: ${role.id}`);
    }
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
