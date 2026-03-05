# Codex Web Clone

A real-time AI chat application powered by NVIDIA NIM API with WebSocket streaming.

## Features

- Real-time chat with AI models via WebSocket
- NVIDIA NIM API integration (minimax-m2.5 model)
- React + Vite frontend
- Express + WebSocket backend
- Secure API key storage

## Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn

### Setup

1. **Clone the repository**
```bash
git clone https://github.com/RANGER0900-github/codex-web-clone.git
cd codex-web-clone
```

2. **Install dependencies**
```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

3. **Configure NVIDIA API Key**

The app requires an NVIDIA NIM API key. Get one at: https://build.nvidia.com/

Start the backend and store your API key:
```bash
# Terminal 1 - Start backend
cd backend
npm run dev

# Terminal 2 - Store API key
curl -X POST http://localhost:3000/api/store-key \
  -H "Content-Type: application/json" \
  -d '{"apiKey": "your-nvidia-api-key-here"}'
```

4. **Run the application**

```bash
# Terminal 1 - Backend (port 3000)
cd backend
npm run dev

# Terminal 2 - Frontend (port 5173)
cd frontend
npm run dev
```

5. **Open browser**

Navigate to: http://localhost:5173

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/health` | GET | Health check |
| `/api/store-key` | POST | Store NVIDIA API key |
| `/api/has-key` | GET | Check if API key exists |
| `/api/chat` | POST | Send chat message (HTTP) |
| `/ws` | WS | WebSocket for streaming chat |

## WebSocket Usage

```javascript
const ws = new WebSocket('ws://localhost:3000/ws');

ws.onopen = () => {
  // Send chat message
  ws.send(JSON.stringify({
    type: 'chat',
    message: 'Hello!'
  }));
};

ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  if (data.type === 'ai-response') {
    console.log('AI:', data.data);
  }
};
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| PORT | 3000 | Backend server port |

## Tech Stack

- **Frontend**: React, Vite, TypeScript, TailwindCSS, Zustand
- **Backend**: Express, WebSocket (ws), TypeScript
- **AI**: NVIDIA NIM API (minimaxai/minimax-m2.5)

## License

MIT
