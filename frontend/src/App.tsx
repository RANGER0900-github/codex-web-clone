import { ChatWindow } from './components/ChatWindow';
import { useChatStore } from './store/chatStore';

function App() {
  const isConnected = useChatStore((state) => state.isConnected);

  return (
    <div className="App">
      <header className="bg-gray-800 border-b border-gray-700 px-4 py-3">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold text-white">Codex Web Clone</h1>
            <span className="text-xs px-2 py-1 rounded bg-blue-600 text-white">
              Beta
            </span>
          </div>
          <div className="status-indicator">
            <span className={`status-dot ${isConnected ? 'connected' : 'disconnected'}`} />
            <span className={isConnected ? 'text-green-400' : 'text-red-400'}>
              {isConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
        </div>
      </header>
      <ChatWindow />
    </div>
  );
}

export default App;