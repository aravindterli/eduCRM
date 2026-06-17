import CommunicationService from './services/communication.service';

async function main() {
  console.log('Testing sendTenantWelcomeEmail...');
  const mockTenant = {
    name: 'Test University',
    slug: 'test-uni',
    sector: 'EDUCATION'
  };

  const recipient = 'terliaravind19@gmail.com'; // From TEST_EMAIL in env or custom
  console.log(`Sending test onboarding email to ${recipient}...`);

  const result = await CommunicationService.sendTenantWelcomeEmail(
    mockTenant,
    recipient,
    'Aravind Test Admin',
    'welcomeTestPassword123'
  );

  console.log('Result:', result);
}

main()
  .catch(err => console.error('Error testing email:', err));
