/**
 * Ruflo Integration for Codex Web Clone
 *
 * Integrates UnifiedSwarmCoordinator for agent orchestration
 * Uses Ruflo's battle-tested coordination system
 */
import { UnifiedSwarmCoordinator } from '@claude-flow/swarm';
export interface RufloConfig {
    maxAgents?: number;
}
/**
 * Initialize Ruflo Swarm Coordinator
 * Uses default configuration that's battle-tested
 */
export declare function initializeRufloSwarm(config?: RufloConfig): Promise<UnifiedSwarmCoordinator>;
/**
 * Create agent pool configuration
 */
export declare function createAgentPoolConfig(): {
    minAgents: number;
    maxAgents: number;
    scalingStrategy: "adaptive";
    healthCheckInterval: number;
    taskTimeout: number;
};
//# sourceMappingURL=ruflo-integration.d.ts.map