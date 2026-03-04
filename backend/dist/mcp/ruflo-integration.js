/**
 * Ruflo Integration for Codex Web Clone
 *
 * Integrates UnifiedSwarmCoordinator for agent orchestration
 * Uses Ruflo's battle-tested coordination system
 */
import { UnifiedSwarmCoordinator } from '@claude-flow/swarm';
/**
 * Initialize Ruflo Swarm Coordinator
 * Uses default configuration that's battle-tested
 */
export async function initializeRufloSwarm(config = {}) {
    // Create coordinator with default config
    // Ruflo's UnifiedSwarmCoordinator has sensible defaults
    const coordinator = new UnifiedSwarmCoordinator();
    console.log('✅ Ruflo Swarm Coordinator initialized');
    return coordinator;
}
/**
 * Create agent pool configuration
 */
export function createAgentPoolConfig() {
    return {
        minAgents: 1,
        maxAgents: 15,
        scalingStrategy: 'adaptive',
        healthCheckInterval: 30000,
        taskTimeout: 300000,
    };
}
//# sourceMappingURL=ruflo-integration.js.map