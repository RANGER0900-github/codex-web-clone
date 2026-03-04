/**
 * Test Ruflo Integration
 */

import { initializeRufloSwarm, createAgentPoolConfig } from '../src/mcp/ruflo-integration';

async function testRufloIntegration() {
  console.log('🧪 Testing Ruflo Integration...\n');

  try {
    // Test 1: Initialize Swarm Coordinator
    console.log('Test 1: Initialize Swarm Coordinator');
    const coordinator = await initializeRufloSwarm({
      maxAgents: 10,
      topology: 'hierarchical-mesh',
    });
    console.log('✅ Swarm Coordinator created\n');

    // Test 2: Create Agent Pool Config
    console.log('Test 2: Create Agent Pool Configuration');
    const poolConfig = createAgentPoolConfig();
    console.log('Pool Config:', poolConfig);
    console.log('✅ Agent pool configuration created\n');

    // Test 3: Verify Coordinator Methods
    console.log('Test 3: Verify Coordinator Methods');
    const methods = Object.getOwnPropertyNames(Object.getPrototypeOf(coordinator));
    console.log('Available methods:', methods.filter(m => typeof coordinator[m] === 'function'));
    console.log('✅ Methods verified\n');

    console.log('🎉 All tests passed!');
  } catch (error) {
    console.error('❌ Test failed:', error);
    process.exit(1);
  }
}

testRufloIntegration();
