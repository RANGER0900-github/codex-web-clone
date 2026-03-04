/**
 * Codex Web Clone Backend Server
 *
 * Main Express server with WebSocket support for real-time streaming
 */
import express from 'express';
import { WebSocketServer } from 'ws';
import { createServer } from 'http';
import { NvidiaAuthService } from './services/nvidia-auth.js';
// Ruflo is optional - will be used for agent orchestration
let initializeRufloSwarm = null;
try {
    const rufloModule = await import('./mcp/ruflo-integration.js');
    initializeRufloSwarm = rufloModule.initializeRufloSwarm;
}
catch (error) {
    console.log('⚠️  Ruflo integration not available (agent orchestration disabled)');
    console.log('   This is OK for basic functionality');
}
const app = express();
const PORT = process.env.PORT || 3000;
// Middleware
app.use(express.json());
// Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        version: '1.0.0',
    });
});
// API key validation endpoint
app.post('/api/validate-key', async (req, res) => {
    try {
        const { apiKey } = req.body;
        if (!apiKey) {
            res.status(400).json({ error: 'API key required' });
            return;
        }
        const authService = new NvidiaAuthService();
        const result = await authService.validateApiKey(apiKey);
        if (result.valid) {
            res.json({
                valid: true,
                models: result.models,
            });
        }
        else {
            res.status(401).json({
                valid: false,
                error: result.error,
            });
        }
    }
    catch (error) {
        console.error('Key validation error:', error);
        res.status(500).json({ error: 'Validation failed' });
    }
});
// Store API key endpoint
app.post('/api/store-key', async (req, res) => {
    try {
        const { apiKey } = req.body;
        if (!apiKey) {
            res.status(400).json({ error: 'API key required' });
            return;
        }
        const authService = new NvidiaAuthService();
        // Validate first
        const validation = await authService.validateApiKey(apiKey);
        if (!validation.valid) {
            res.status(401).json({ error: 'Invalid API key', details: validation.error });
            return;
        }
        // Store if valid
        await authService.storeApiKey(apiKey);
        res.json({
            success: true,
            message: 'API key stored securely',
            models: validation.models,
        });
    }
    catch (error) {
        console.error('Key storage error:', error);
        res.status(500).json({ error: 'Failed to store API key' });
    }
});
// Check if API key exists
app.get('/api/has-key', async (req, res) => {
    try {
        const authService = new NvidiaAuthService();
        const hasKey = await authService.hasApiKey();
        res.json({ hasKey });
    }
    catch (error) {
        console.error('Key check error:', error);
        res.status(500).json({ error: 'Failed to check API key' });
    }
});
// Chat endpoint (placeholder for now)
app.post('/api/chat', async (req, res) => {
    try {
        const { message } = req.body;
        if (!message) {
            res.status(400).json({ error: 'Message required' });
            return;
        }
        // TODO: Implement actual chat logic with Ruflo orchestration
        res.json({
            response: 'Chat endpoint ready - Ruflo integration pending',
            message,
        });
    }
    catch (error) {
        console.error('Chat error:', error);
        res.status(500).json({ error: 'Chat failed' });
    }
});
// Create HTTP server
const server = createServer(app);
// Initialize WebSocket server
const wss = new WebSocketServer({ server });
wss.on('connection', (ws) => {
    console.log('📱 Client connected to WebSocket');
    ws.on('message', (data) => {
        try {
            const message = JSON.parse(data.toString());
            console.log('Received:', message);
            // Handle different message types
            switch (message.type) {
                case 'ping':
                    ws.send(JSON.stringify({ type: 'pong' }));
                    break;
                case 'chat':
                    // TODO: Implement Ruflo orchestration and AI streaming
                    ws.send(JSON.stringify({
                        type: 'ai-response',
                        data: 'WebSocket ready - AI streaming pending',
                    }));
                    break;
                default:
                    ws.send(JSON.stringify({
                        type: 'error',
                        error: 'Unknown message type',
                    }));
            }
        }
        catch (error) {
            console.error('WebSocket message error:', error);
            ws.send(JSON.stringify({
                type: 'error',
                error: 'Invalid message format',
            }));
        }
    });
    ws.on('close', () => {
        console.log('📱 Client disconnected');
    });
    ws.on('error', (error) => {
        console.error('WebSocket error:', error);
    });
    // Send welcome message
    ws.send(JSON.stringify({
        type: 'connected',
        message: 'Connected to Codex Web Clone backend',
    }));
});
// Start server (Ruflo initialization is optional)
async function startServer() {
    try {
        if (initializeRufloSwarm) {
            const coordinator = await initializeRufloSwarm();
            console.log('✅ Ruflo Swarm Coordinator initialized');
        }
    }
    catch (error) {
        console.log('⚠️  Warning: Ruflo initialization skipped (optional feature)');
        console.log('   Reason:', error instanceof Error ? error.message : 'Unknown error');
    }
    server.listen(PORT, () => {
        console.log(`\n🚀 Codex Web Clone Backend running on http://localhost:${PORT}`);
        console.log(`📡 WebSocket server listening on ws://localhost:${PORT}`);
        console.log(`🏥 Health check: http://localhost:${PORT}/health\n`);
    });
}
startServer().catch((error) => {
    console.error('❌ Server startup failed:', error);
    process.exit(1);
});
// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('\n🛑 SIGTERM received, shutting down gracefully...');
    server.close(() => {
        console.log('✅ Server closed');
        process.exit(0);
    });
});
process.on('SIGINT', () => {
    console.log('\n🛑 SIGINT received, shutting down gracefully...');
    server.close(() => {
        console.log('✅ Server closed');
        process.exit(0);
    });
});
//# sourceMappingURL=server.js.map