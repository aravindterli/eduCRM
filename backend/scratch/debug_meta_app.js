const dotenv = require('dotenv');
dotenv.config();

const tokens = {
  META_WHATSAPP_TOKEN: process.env.META_WHATSAPP_TOKEN,
  META_ACCESS_TOKEN: process.env.META_ACCESS_TOKEN
};

async function checkToken(name, token) {
  if (!token) {
    console.log(`- ${name}: Not configured in .env`);
    return;
  }
  try {
    const res = await fetch(`https://graph.facebook.com/v19.0/app?access_token=${token}`);
    const data = await res.json();
    if (res.ok) {
      console.log(`✅ ${name} belongs to Meta App:`);
      console.log(`   - App Name: ${data.name}`);
      console.log(`   - App ID:   ${data.id}`);
    } else {
      console.log(`❌ ${name} check failed: ${data.error?.message || JSON.stringify(data)}`);
    }
  } catch (err) {
    console.log(`❌ ${name} request failed: ${err.message}`);
  }
}

async function run() {
  console.log('Inspecting tokens configured in your backend/.env:\n');
  await checkToken('META_WHATSAPP_TOKEN', tokens.META_WHATSAPP_TOKEN);
  console.log('');
  await checkToken('META_ACCESS_TOKEN', tokens.META_ACCESS_TOKEN);
}

run();
