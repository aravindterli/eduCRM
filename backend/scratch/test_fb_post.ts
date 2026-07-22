import SocialService from '../services/social.service';
import prisma from '../config/prisma';

async function main() {
  try {
    const tenantId = 'd826f8f2-8e39-4391-9b24-bf433eee0602';
    const content = {
      text: "some interesting peice",
      linkUrl: "https://thefoundrys.com/apply",
      imageUrl: "https://cdn.searchenginejournal.com/wp-content/uploads/2019/07/the-essential-guide-to-using-images-legally-online.png"
    };

    console.log('Testing Facebook Post...');
    const res = await SocialService.postToFacebook(tenantId, content);
    console.log('Success:', res);
  } catch (err: any) {
    console.error('FAILED WITH ERROR:');
    if (err.response) {
      console.error('Status:', err.response.status);
      console.error('Data:', JSON.stringify(err.response.data));
    } else {
      console.error(err.message);
    }
  }
}

main().finally(() => prisma.$disconnect());
