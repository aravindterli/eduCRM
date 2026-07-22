const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const fees = await prisma.fee.findMany({
    include: {
      payments: true
    }
  });
  console.log('--- FEES & PAYMENTS ---');
  console.log(JSON.stringify(fees, null, 2));

  const payments = await prisma.payment.findMany();
  console.log('--- ALL PAYMENTS ---');
  console.log(JSON.stringify(payments, null, 2));

  const admissions = await prisma.admission.findMany();
  console.log('--- ALL ADMISSIONS ---');
  console.log(JSON.stringify(admissions, null, 2));
}

run()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
