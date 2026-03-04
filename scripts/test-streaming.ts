/**
 * NVIDIA NIM API Streaming Test
 *
 * Tests streaming response from NVIDIA GLM-5 model
 * Verifies SSE (Server-Sent Events) format parsing
 */

async function testStreamingResponse(apiKey: string) {
  console.log('🔍 Testing NVIDIA API Streaming...\n');

  const response = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'z-ai/glm5',
      messages: [
        {
          role: 'user',
          content: 'Write a simple "Hello World" program in TypeScript'
        }
      ],
      stream: true,
      temperature: 0.7,
      max_tokens: 100,
    }),
  });

  if (!response.ok) {
    console.error('❌ Request failed:', response.status, response.statusText);
    const errorText = await response.text();
    console.error('Error:', errorText);
    process.exit(1);
  }

  console.log('✅ Stream connection established\n');
  console.log('Streaming response:\n');

  const reader = response.body?.getReader();
  if (!reader) {
    console.error('❌ Could not get stream reader');
    process.exit(1);
  }

  const decoder = new TextDecoder();
  let fullContent = '';
  let chunkCount = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split('\n');

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6).trim();

          // Check for stream end
          if (data === '[DONE]') {
            console.log('\n📦 Stream complete');
            break;
          }

          try {
            const parsed = JSON.parse(data);
            const content = parsed.choices?.[0]?.delta?.content || '';

            if (content) {
              process.stdout.write(content);
              fullContent += content;
              chunkCount++;
            }
          } catch (e) {
            // Skip unparseable lines
          }
        }
      }
    }

    console.log('\n\n✅ Streaming test successful');
    console.log(`📊 Stats:`);
    console.log(`   - Chunks received: ${chunkCount}`);
    console.log(`   - Total characters: ${fullContent.length}`);
    console.log(`   - Full response length: ${fullContent.length} chars`);

  } catch (error) {
    console.error('\n❌ Stream reading error:', error);
    throw error;
  }
}

// Run test
const apiKey = process.env.NVIDIA_API_KEY;

if (!apiKey) {
  console.error('❌ Error: NVIDIA_API_KEY environment variable not set');
  console.error('Usage: export NVIDIA_API_KEY="your-key-here"');
  process.exit(1);
}

testStreamingResponse(apiKey)
  .then(() => {
    console.log('\n✅ Test complete');
    process.exit(0);
  })
  .catch(() => {
    console.log('\n❌ Test failed');
    process.exit(1);
  });
