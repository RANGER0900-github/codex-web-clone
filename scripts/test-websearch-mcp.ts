/**
 * Websearch MCP Test
 *
 * Validates websearch MCP integration using Tavily API
 * Tests documentation search capabilities
 */

import fetch from 'node-fetch';

const TAVILY_API_KEY = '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';

interface TavilySearchResult {
  title: string;
  url: string;
  content: string;
  score: number;
}

interface TavilyResponse {
  results: TavilySearchResult[];
  query: string;
}

async function testWebsearchMCP() {
  console.log('🔍 Testing Tavily Websearch...\n');

  const query = 'NVIDIA NIM API documentation';

  try {
    const response = await fetch('https://api.tavily.com/search', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${TAVILY_API_KEY}`,
      },
      body: JSON.stringify({
        query,
        search_depth: 'advanced',
        max_results: 5,
        include_answer: true,
      }),
    });

    if (!response.ok) {
      console.error('❌ Tavily API request failed:', response.status, response.statusText);
      const errorText = await response.text();
      console.error('Error:', errorText);
      process.exit(1);
    }

    const data = await response.json() as TavilyResponse;

    console.log('✅ Websearch test successful\n');
    console.log(`Query: "${query}"\n`);
    console.log(`Found ${data.results.length} results:\n`);

    data.results.forEach((result, idx) => {
      console.log(`${idx + 1}. ${result.title}`);
      console.log(`   URL: ${result.url}`);
      console.log(`   Score: ${result.score}`);
      console.log(`   Snippet: ${result.content.substring(0, 150)}...\n`);
    });

    return data;
  } catch (error) {
    console.error('❌ Websearch test failed:', error);
    throw error;
  }
}

// Run test
console.log('Testing with Tavily API key from project config...\n');

testWebsearchMCP()
  .then(() => {
    console.log('✅ All websearch tests complete');
    process.exit(0);
  })
  .catch(() => {
    console.log('❌ Websearch test failed');
    process.exit(1);
  });
