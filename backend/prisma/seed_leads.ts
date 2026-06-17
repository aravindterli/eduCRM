import { PrismaClient, RoleType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding dummy leads...');

  const tenant = await prisma.tenant.findFirst();
  if (!tenant) {
    console.error('No tenant found, seeding leads aborted.');
    return;
  }

  const assignedTo = await prisma.user.findFirst({ where: { role: { type: RoleType.STANDARDUSER } } });
  
  const leads = [
    {
      name: 'Rahul Sharma',
      phone: '+919876543210',
      email: 'rahul.s@example.com',
      location: 'Mumbai',
      leadSource: 'Google Ads',
      stage: 'NEW',
    },
    {
      name: 'Priya Patel',
      phone: '+919876543211',
      email: 'priya.p@example.com',
      location: 'Delhi',
      leadSource: 'Facebook',
      stage: 'QUALIFIED',
      assignedId: assignedTo?.id,
    },
    {
      name: 'Amit Kumar',
      phone: '+919876543212',
      email: 'amit.k@example.com',
      location: 'Bangalore',
      leadSource: 'Organic Search',
      stage: 'NEGOTIATION',
      assignedId: assignedTo?.id,
    },
    {
      name: 'Sneha Gupta',
      phone: '+919876543213',
      email: 'sneha.g@example.com',
      location: 'Pune',
      leadSource: 'Referral',
      stage: 'CONTACTED',
    },
    {
      name: 'Vikram Singh',
      phone: '+919876543214',
      email: 'vikram.s@example.com',
      location: 'Hyderabad',
      leadSource: 'Website Form',
      stage: 'RESPONDED',
      assignedId: assignedTo?.id,
    }
  ];

  for (const leadData of leads) {
    await prisma.lead.create({
      data: {
        ...leadData,
        tenantId: tenant.id
      }
    });
  }

  console.log('Dummy leads created successfully!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
