/**
 * Codex Web Clone Backend Server
 *
 * Main Express server with WebSocket support for real-time streaming
 */
import express from 'express';
import { WebSocketServer } from 'ws';
import { createServer } from 'http';
import { NvidiaAuthService } from './services/nvidia-auth.js';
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
// Chat endpoint with NVIDIA API integration
app.post('/api/chat', async (req, res) => {
    try {
        const { message } = req.body;
        if (!message) {
            res.status(400).json({ error: 'Message required' });
            return;
        }
        const authService = new NvidiaAuthService();
        const apiKey = await authService.getApiKey();
        const response = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: 'minimaxai/minimax-m2.5',
                messages: [{ role: 'user', content: message }],
                max_tokens: 1024,
                stream: false,
            }),
        });
        if (!response.ok) {
            const error = await response.text();
            throw new Error(`NVIDIA API error: ${response.status} - ${error}`);
        }
        const data = await response.json();
        const aiResponse = data.choices?.[0]?.message?.content || 'No response';
        res.json({ response: aiResponse });
    }
    catch (error) {
        console.error('Chat error:', error);
        res.status(500).json({ error: error instanceof Error ? error.message : 'Chat failed' });
    }
});
// Create HTTP server
const server = createServer(app);
// Initialize WebSocket server
const wss = new WebSocketServer({ server });
// Helper function to call NVIDIA API
async function callNvidiaApi(message) {
    const authService = new NvidiaAuthService();
    const apiKey = await authService.getApiKey();
    const response = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            model: 'minimaxai/minimax-m2.5',
            messages: [{ role: 'user', content: message }],
            max_tokens: 1024,
            stream: false,
        }),
    });
    if (!response.ok) {
        const error = await response.text();
        throw new Error(`NVIDIA API error: ${response.status} - ${error}`);
    }
    const data = await response.json();
    return data.choices?.[0]?.message?.content || 'No response';
}
wss.on('connection', (ws) => {
    console.log('📱 Client connected to WebSocket');
    ws.on('message', async (data) => {
        try {
            const message = JSON.parse(data.toString());
            console.log('Received:', message);
            // Handle different message types
            switch (message.type) {
                case 'ping':
                    ws.send(JSON.stringify({ type: 'pong' }));
                    break;
                case 'chat':
                    // Send "thinking" status
                    ws.send(JSON.stringify({ type: 'ai-thinking', data: true }));
                    try {
                        // Call NVIDIA API
                        const aiResponse = await callNvidiaApi(message.content || message.message);
                        // Send the AI response
                        ws.send(JSON.stringify({
                            type: 'ai-response',
                            data: aiResponse,
                        }));
                    }
                    catch (error) {
                        ws.send(JSON.stringify({
                            type: 'error',
                            error: error instanceof Error ? error.message : 'AI request failed',
                        }));
                    }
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
// Start server
server.listen(PORT, () => {
    console.log(`\n🚀 Codex Web Clone Backend running on http://localhost:${PORT}`);
    console.log(`📡 WebSocket server listening on ws://localhost:${PORT}`);
    console.log(`🏥 Health check: http://localhost:${PORT}/health\n`);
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