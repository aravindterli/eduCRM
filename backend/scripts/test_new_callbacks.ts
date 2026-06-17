import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api/v1';

async function testEndpoints() {
  console.log('🚀 Starting verification of new webhook and callback endpoints...\n');

  // 1. Google OAuth redirect check
  try {
    console.log('🔄 Testing Google Calendar OAuth Redirect (GET /auth/google)...');
    const res = await axios.get(`${BASE_URL}/auth/google?tenantId=af1edd01-7616-43aa-ac63-a80cf1bd8955`, { maxRedirects: 0 });
    console.log(`Status: ${res.status} (Redirection URL generated successfully)`);
  } catch (error: any) {
    if (error.response) {
      console.log(`❌ Failed: GET /auth/google returned status ${error.response.status} - ${error.response.data?.message || error.message}`);
    } else if (error.code === 'ERR_FR_TOO_MANY_REDIRECTS') {
      console.log('✅ Success: Redirected successfully (Max redirects exceeded as expected).');
    } else {
      console.log(`❌ Error: ${error.message}`);
    }
  }

  console.log('\n----------------------------------------\n');

  // 2. Stripe Webhook checkout session completed mock trigger
  try {
    console.log('🔄 Testing Stripe Webhook (POST /finance/webhook/stripe)...');
    const res = await axios.post(`${BASE_URL}/finance/webhook/stripe`, {
      type: 'checkout.session.completed',
      data: {
        object: {
          id: 'cs_test_session',
          amount_total: 150000,
          payment_intent: 'pi_test_payment_intent',
          metadata: {
            feeId: 'test-fee-id-123'
          }
        }
      }
    });
    console.log(`✅ Success: Stripe Webhook status ${res.status}. Response:`, res.data);
  } catch (error: any) {
    console.log(`❌ Stripe Webhook Error: ${error.response?.data?.message || error.message}`);
  }

  console.log('\n----------------------------------------\n');

  // 3. PayPal Webhook payment capture mock trigger
  try {
    console.log('🔄 Testing PayPal Webhook (POST /finance/webhook/paypal)...');
    const res = await axios.post(`${BASE_URL}/finance/webhook/paypal`, {
      event_type: 'PAYMENT.CAPTURE.COMPLETED',
      resource: {
        id: 'pp_test_capture_id',
        custom_id: 'test-fee-id-123',
        amount: {
          value: '1500.00'
        }
      }
    });
    console.log(`✅ Success: PayPal Webhook status ${res.status}. Response:`, res.data);
  } catch (error: any) {
    console.log(`❌ PayPal Webhook Error: ${error.response?.data?.message || error.message}`);
  }

  console.log('\n----------------------------------------\n');

  // 4. Zoom url validation challenge trigger
  try {
    console.log('🔄 Testing Zoom Webhook Endpoint Verification challenge (POST /webinars/zoom/webhook)...');
    const res = await axios.post(`${BASE_URL}/webinars/zoom/webhook`, {
      event: 'endpoint.url_validation',
      payload: {
        plainToken: 'zoom_test_plain_token_123456'
      }
    });
    console.log(`✅ Success: Zoom Webhook status ${res.status}. Verification Response:`, res.data);
  } catch (error: any) {
    console.log(`❌ Zoom Webhook Error: ${error.response?.data?.message || error.message}`);
  }

  console.log('\n🎉 Verification checks completed!');
}

testEndpoints();
