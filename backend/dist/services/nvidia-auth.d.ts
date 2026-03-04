/**
 * NVIDIA Authentication Service
 *
 * Handles secure storage and validation of NVIDIA API keys
 * Uses AES-256-GCM encryption for local storage
 */
export interface ApiKeyValidationResult {
    valid: boolean;
    error?: string;
    models?: string[];
}
export declare class NvidiaAuthService {
    private readonly keyStoreDir;
    private readonly keyStorePath;
    private encryptionKey;
    constructor();
    /**
     * Validate NVIDIA API key by calling the API
     */
    validateApiKey(apiKey: string): Promise<ApiKeyValidationResult>;
    /**
     * Store API key with AES-256-GCM encryption
     */
    storeApiKey(apiKey: string): Promise<void>;
    /**
     * Retrieve and decrypt API key
     */
    getApiKey(): Promise<string>;
    /**
     * Check if API key is stored
     */
    hasApiKey(): Promise<boolean>;
    /**
     * Delete stored API key
     */
    deleteApiKey(): Promise<void>;
    /**
     * Get or create encryption key derived from system keychain
     * Uses PBKDF2 for key derivation
     */
    private getEncryptionKey;
    /**
     * Get system-specific key
     * PRODUCTION WARNING: Replace with proper keychain integration!
     */
    private getSystemKey;
}
//# sourceMappingURL=nvidia-auth.d.ts.map