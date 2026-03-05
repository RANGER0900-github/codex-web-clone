import { useState, useEffect } from 'react';
import { ChatWindow } from './components/ChatWindow';
import { Settings } from './components/Settings';
import { useChatStore } from './store/chatStore';

function App() {
  const [showSettings, setShowSettings] = useState(false);
  const isConnected = useChatStore((state) => state.isConnected);

  // Check for stored API key on load
  useEffect(() => {
    fetch('http://localhost:3000/api/has-key')
      .then(res => res.json())
      .then(data => {
        if (!data.hasKey) {
          // Auto-show settings if no API key
          setShowSettings(true);
        }
      })
      .catch(() => {
        // If backend not available, show settings
        setShowSettings(true);
      });
  }, []);

  return (
    <div className="App flex flex-col h-screen">
      <header className="bg-gray-800 border-b border-gray-700 px-4 py-3">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold text-white">Codex Web Clone</h1>
            <span className="text-xs px-2 py-1 rounded bg-blue-600 text-white">
              Beta
            </span>
          </div>
          <div className="flex items-center gap-4">
            <div className="status-indicator">
              <span className={`status-dot ${isConnected ? 'connected' : 'disconnected'}`} />
              <span className={isConnected ? 'text-green-400' : 'text-red-400'}>
                {isConnected ? 'Connected' : 'Disconnected'}
              </span>
            </div>
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="px-3 py-1.5 text-sm bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
            >
              ⚙️ Settings
            </button>
          </div>
        </div>
      </header>

      {showSettings && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="max-w-md w-full">
            <Settings />
            <button
              onClick={() => setShowSettings(false)}
              className="mt-4 w-full px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}

      <ChatWindow />
    </div>
  );
}

export default App;