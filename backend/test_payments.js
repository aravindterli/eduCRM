const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function test() {
  try {
    const convertedLeads = await prisma.lead.findMany({
      where: { stage: 'CONVERTED' },
      select: {
        id: true,
        name: true,
        createdAt: true,
        updatedAt: true,
        stage: true
      }
    });

    console.log('=== Converted Leads in Database ===');
    if (convertedLeads.length > 0) {
      let totalDays = 0;
      convertedLeads.forEach((lead, idx) => {
        const ms = new Date(lead.updatedAt || lead.createdAt).getTime() - new Date(lead.createdAt).getTime();
        const days = Math.max(0, ms / (1000 * 60 * 60 * 24));
        totalDays += days;
        console.log(`${idx + 1}. Lead Name: "${lead.name}"`);
        console.log(`   Created At: ${lead.createdAt.toISOString()}`);
        console.log(`   Updated At: ${lead.updatedAt.toISOString()}`);
        console.log(`   Close Days: ${days.toFixed(4)} days\n`);
      });
      const avg = totalDays / convertedLeads.length;
      console.log('=== Final Calculation ===');
      console.log(`Total Days: ${totalDays.toFixed(4)}`);
      console.log(`Count of Converted Leads: ${convertedLeads.length}`);
      console.log(`Formula: Total Days / Count = ${totalDays.toFixed(4)} / ${convertedLeads.length} = ${avg.toFixed(4)} days`);
      console.log(`Rounded Value (shown on Dashboard): ${avg.toFixed(0)}d`);
    } else {
      console.log('No converted leads found in database.');
    }
  } catch (e) {
    console.error('Error:', e);
  } finally {
    await prisma.$disconnect();
  }
}

test();
