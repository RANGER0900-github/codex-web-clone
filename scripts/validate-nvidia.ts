/**
 * NVIDIA NIM API Validation Script
 *
 * Validates NVIDIA API key authentication and basic connectivity
 * Uses NVIDIA NIM API at https://integrate.api.nvidia.com/v1
 */

async function validateNvidiaApiKey(apiKey: string) {
  console.log('🔍 Validating NVIDIA API Key...\n');

  try {
    // Test basic API connectivity using models endpoint
    const response = await fetch('https://integrate.api.nvidia.com/v1/models', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
    });

    const result = {
      status: response.status,
      statusText: response.statusText,
      headers: Object.fromEntries(response.headers.entries()),
      ok: response.ok,
    };

    if (response.ok) {
      console.log('✅ NVIDIA API Key validation successful\n');
      console.log('Response:', JSON.stringify(result, null, 2));

      // Try to parse and display available models
      try {
        const data = await response.json();
        console.log('\n📋 Available models:');
        if (data.data && Array.isArray(data.data)) {
          data.data.forEach((model: any) => {
            console.log(`  - ${model.id}`);
          });
        }
      } catch (e) {
        console.log('Note: Could not parse models list');
      }
    } else {
      console.error('❌ NVIDIA API Key validation failed\n');
      console.error('Response:', JSON.stringify(result, null, 2));
      const errorText = await response.text();
      console.error('Error details:', errorText);
    }

    return result;
  } catch (error) {
    console.error('❌ Validation request failed:', error);
    throw error;
  }
}

// Run validation
const apiKey = process.env.NVIDIA_API_KEY;

if (!apiKey) {
  console.error('❌ Error: NVIDIA_API_KEY environment variable not set');
  console.error('Usage: export NVIDIA_API_KEY="your-key-here"');
  process.exit(1);
}

validateNvidiaApiKey(apiKey)
  .then(() => {
    console.log('\n✅ Validation complete');
    process.exit(0);
  })
  .catch(() => {
    console.log('\n❌ Validation failed');
    process.exit(1);
  });
