/**
 * NVIDIA Authentication Service
 *
 * Handles secure storage and validation of NVIDIA API keys
 * Uses AES-256-GCM encryption for local storage
 */
import { createCipheriv, createDecipheriv, randomBytes, pbkdf2Sync } from 'crypto';
import { promises as fs } from 'fs';
import path from 'path';
import { homedir } from 'os';
export class NvidiaAuthService {
    keyStoreDir;
    keyStorePath;
    encryptionKey = null;
    constructor() {
        // Store keys in user's home directory for security
        this.keyStoreDir = path.join(homedir(), '.codex-web-clone', 'keys');
        this.keyStorePath = path.join(this.keyStoreDir, 'nvidia-api-key.enc');
    }
    /**
     * Validate NVIDIA API key by calling the API
     */
    async validateApiKey(apiKey) {
        try {
            const response = await fetch('https://integrate.api.nvidia.com/v1/models', {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${apiKey}`,
                    'Content-Type': 'application/json',
                },
            });
            if (!response.ok) {
                return {
                    valid: false,
                    error: `API returned ${response.status}: ${response.statusText}`,
                };
            }
            const data = await response.json();
            const models = data.data?.map((m) => m.id) || [];
            return {
                valid: true,
                models,
            };
        }
        catch (error) {
            return {
                valid: false,
                error: error instanceof Error ? error.message : 'Unknown error',
            };
        }
    }
    /**
     * Store API key with AES-256-GCM encryption
     */
    async storeApiKey(apiKey) {
        // Ensure directory exists
        await fs.mkdir(this.keyStoreDir, { recursive: true });
        // Get or create encryption key
        const key = await this.getEncryptionKey();
        // Generate random IV
        const iv = randomBytes(16);
        // Create cipher
        const cipher = createCipheriv('aes-256-gcm', key, iv);
        // Encrypt
        const encrypted = Buffer.concat([
            cipher.update(apiKey, 'utf8'),
            cipher.final(),
        ]);
        // Get auth tag
        const authTag = cipher.getAuthTag();
        // Write: IV (16 bytes) + Auth Tag (16 bytes) + Encrypted data
        const data = Buffer.concat([iv, authTag, encrypted]);
        // Write with restricted permissions (0o600 = owner read/write only)
        await fs.writeFile(this.keyStorePath, data, { mode: 0o600 });
        console.log('✅ API key stored securely');
    }
    /**
     * Retrieve and decrypt API key
     */
    async getApiKey() {
        try {
            const key = await this.getEncryptionKey();
            const data = await fs.readFile(this.keyStorePath);
            // Extract IV, auth tag, and encrypted data
            const iv = data.subarray(0, 16);
            const authTag = data.subarray(16, 32);
            const encrypted = data.subarray(32);
            // Create decipher
            const decipher = createDecipheriv('aes-256-gcm', key, iv);
            decipher.setAuthTag(authTag);
            // Decrypt
            const decrypted = Buffer.concat([
                decipher.update(encrypted),
                decipher.final(),
            ]);
            return decrypted.toString('utf8');
        }
        catch (error) {
            if (error.code === 'ENOENT') {
                throw new Error('API key not found. Please set your API key first.');
            }
            throw new Error('Failed to decrypt API key. The key may be corrupted or your system key has changed.');
        }
    }
    /**
     * Check if API key is stored
     */
    async hasApiKey() {
        try {
            await fs.access(this.keyStorePath);
            return true;
        }
        catch {
            return false;
        }
    }
    /**
     * Delete stored API key
     */
    async deleteApiKey() {
        try {
            await fs.unlink(this.keyStorePath);
            console.log('✅ API key deleted');
        }
        catch (error) {
            if (error.code !== 'ENOENT') {
                throw error;
            }
        }
    }
    /**
     * Get or create encryption key derived from system keychain
     * Uses PBKDF2 for key derivation
     */
    async getEncryptionKey() {
        if (this.encryptionKey) {
            return this.encryptionKey;
        }
        // In production, this should integrate with system keychain (keytar, etc.)
        // For now, we use a machine-specific key derived from system info
        // This is a placeholder - in production, use proper keychain integration
        // like 'keytar' package for secure key storage
        const systemKey = await this.getSystemKey();
        // Derive encryption key using PBKDF2
        this.encryptionKey = pbkdf2Sync(systemKey, 'codex-web-clone-salt', 100000, 32, 'sha512');
        return this.encryptionKey;
    }
    /**
     * Get system-specific key
     * PRODUCTION WARNING: Replace with proper keychain integration!
     */
    async getSystemKey() {
        // Use machine-specific info as key source
        // WARNING: This is NOT secure for production!
        // TODO: Integrate with system keychain (keytar, gnome-keyring, etc.)
        const hostname = (await import('os')).hostname();
        const username = (await import('os')).userInfo().username;
        // Create a machine-specific key
        return `codex-${username}@${hostname}-key`;
    }
}
//# sourceMappingURL=nvidia-auth.js.map