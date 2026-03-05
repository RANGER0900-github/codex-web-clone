import React, { useState, useEffect } from 'react';
import { useChatStore } from '../store/chatStore';

export const Settings: React.FC = () => {
  const [apiKey, setApiKey] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [hasKey, setHasKey] = useState(false);
  const { isConnected } = useChatStore();

  useEffect(() => {
    // Check if API key exists
    fetch('http://localhost:3000/api/has-key')
      .then(res => res.json())
      .then(data => setHasKey(data.hasKey))
      .catch(() => setHasKey(false));
  }, []);

  const handleSaveKey = async () => {
    if (!apiKey.trim()) {
      setMessage('Please enter an API key');
      return;
    }

    setIsLoading(true);
    setMessage('');

    try {
      const response = await fetch('http://localhost:3000/api/store-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey: apiKey.trim() }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setMessage('✅ API key saved successfully!');
        setApiKey('');
        setHasKey(true);
      } else {
        setMessage(`❌ Error: ${data.error || 'Failed to save key'}`);
      }
    } catch (error) {
      setMessage('❌ Failed to connect to server');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="settings-panel p-6 bg-gray-800 rounded-lg">
      <h2 className="text-xl font-bold mb-4 text-white">Settings</h2>

      {/* Connection Status */}
      <div className="mb-4 p-3 bg-gray-700 rounded">
        <div className="flex items-center gap-2">
          <span className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></span>
          <span className={isConnected ? 'text-green-400' : 'text-red-400'}>
            {isConnected ? 'Connected to backend' : 'Disconnected'}
          </span>
        </div>
      </div>

      {/* API Key Status */}
      <div className="mb-4 p-3 bg-gray-700 rounded">
        <div className="flex items-center gap-2">
          <span className={`w-3 h-3 rounded-full ${hasKey ? 'bg-green-500' : 'bg-yellow-500'}`}></span>
          <span className={hasKey ? 'text-green-400' : 'text-yellow-400'}>
            {hasKey ? 'NVIDIA API key configured' : 'No API key - configure below'}
          </span>
        </div>
      </div>

      {/* API Key Input */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-300 mb-2">
          NVIDIA API Key
        </label>
        <input
          type="password"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder="nvapi-xxxxxxxxxxxxxxxxxxxxxxxx"
          className="w-full px-4 py-2 bg-gray-900 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
        />
        <p className="text-xs text-gray-500 mt-1">
          Get your key from{' '}
          <a
            href="https://build.nvidia.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-400 hover:underline"
          >
            build.nvidia.com
          </a>
        </p>
      </div>

      {/* Save Button */}
      <button
        onClick={handleSaveKey}
        disabled={isLoading || !apiKey.trim()}
        className="w-full px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
      >
        {isLoading ? 'Saving...' : 'Save API Key'}
      </button>

      {/* Message */}
      {message && (
        <div className="mt-4 p-3 bg-gray-700 rounded">
          <p className="text-sm text-center">{message}</p>
        </div>
      )}

      {/* Help Text */}
      <div className="mt-4 p-3 bg-gray-700 rounded text-sm text-gray-400">
        <p className="font-medium mb-2">How to get your NVIDIA API key:</p>
        <ol className="list-decimal list-inside space-y-1">
          <li>Visit <a href="https://build.nvidia.com/" target="_blank" className="text-blue-400">build.nvidia.com</a></li>
          <li>Find a model (e.g., GLM-5)</li>
          <li>Click "Get API Key" or "Get Free API Key"</li>
          <li>Copy the key and paste it above</li>
        </ol>
      </div>
    </div>
  );
};