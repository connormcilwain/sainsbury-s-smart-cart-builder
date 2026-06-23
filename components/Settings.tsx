
import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Brain, Database, Trash2, Cpu, Key, Eye, EyeOff } from 'lucide-react';
import { AIProvider, getCurrentProvider, setCurrentProvider, getUseLocalForParsing, setUseLocalForParsing } from '../services/aiProvider';
import { clearAllData } from '../services/database';

interface SettingsProps {
  onProviderChange?: (provider: AIProvider) => void;
  onDataCleared?: () => void;
}

export const Settings: React.FC<SettingsProps> = ({ onProviderChange, onDataCleared }) => {
  const [provider, setProvider] = useState<AIProvider>(getCurrentProvider());
  const [isOpen, setIsOpen] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [useLocalForParsing, setUseLocalForParsingState] = useState<boolean>(getUseLocalForParsing());
  const [geminiKey, setGeminiKey] = useState(() => localStorage.getItem('sainsburys_gemini_api_key') || '');
  const [anthropicKey, setAnthropicKey] = useState(() => localStorage.getItem('sainsburys_anthropic_api_key') || '');
  const [showGeminiKey, setShowGeminiKey] = useState(false);
  const [showAnthropicKey, setShowAnthropicKey] = useState(false);
  const [keySaved, setKeySaved] = useState<string | null>(null);

  useEffect(() => {
    // Listen for changes from other components
    const handleStorageChange = () => {
      setProvider(getCurrentProvider());
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const handleProviderChange = (newProvider: AIProvider) => {
    setCurrentProvider(newProvider);
    setProvider(newProvider);
    onProviderChange?.(newProvider);
  };

  const handleToggleLocalParsing = () => {
    const newValue = !useLocalForParsing;
    setUseLocalForParsing(newValue);
    setUseLocalForParsingState(newValue);
  };

  const handleSaveKey = (provider: 'gemini' | 'anthropic', value: string) => {
    const key = provider === 'gemini' ? 'sainsburys_gemini_api_key' : 'sainsburys_anthropic_api_key';
    if (value.trim()) {
      localStorage.setItem(key, value.trim());
    } else {
      localStorage.removeItem(key);
    }
    setKeySaved(provider);
    setTimeout(() => setKeySaved(null), 2000);
  };

  const handleClearDatabase = async () => {
    try {
      await clearAllData();
      setShowClearConfirm(false);
      setIsOpen(false);
      onDataCleared?.();
      window.location.reload(); // Refresh to show empty state
    } catch (error) {
      console.error('Failed to clear database:', error);
      alert('Failed to clear database. Check console for details.');
    }
  };

  const providers: { id: AIProvider; name: string; description: string; color: string }[] = [
    {
      id: 'gemini',
      name: 'Google Gemini',
      description: 'Fast and capable for all tasks',
      color: 'orange'
    },
    {
      id: 'claude',
      name: 'Anthropic Claude',
      description: 'Advanced reasoning, rate-limited',
      color: 'purple'
    },
    {
      id: 'koboldcpp',
      name: 'Koboldcpp (Local)',
      description: 'Local model - use hybrid mode instead',
      color: 'blue'
    },
  ];

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors bg-slate-100 text-slate-700 hover:bg-slate-200"
        title="Settings"
      >
        <SettingsIcon className="w-4 h-4" />
        <span className="hidden lg:inline">Settings</span>
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => {
              setIsOpen(false);
              setShowClearConfirm(false);
            }}
          />
          <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-slate-200 overflow-hidden z-20">
            {/* AI Provider Section */}
            <div className="p-3 border-b border-slate-100">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-3">
                <Brain className="w-4 h-4" />
                AI Provider
              </div>
              <div className="space-y-1">
                {providers.map((prov) => (
                  <button
                    key={prov.id}
                    onClick={() => handleProviderChange(prov.id)}
                    className={`w-full text-left px-3 py-2.5 text-sm rounded-md transition-colors ${
                      provider === prov.id
                        ? `bg-${prov.color}-50 text-${prov.color}-700 font-medium`
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                    style={{
                      backgroundColor: provider === prov.id
                        ? prov.color === 'orange' ? '#fff7ed'
                          : prov.color === 'purple' ? '#faf5ff'
                          : '#eff6ff'
                        : undefined,
                      color: provider === prov.id
                        ? prov.color === 'orange' ? '#c2410c'
                          : prov.color === 'purple' ? '#6b21a8'
                          : '#1e40af'
                        : undefined
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="font-medium">{prov.name}</div>
                      {provider === prov.id && <span className="text-xs">✓</span>}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {prov.description}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Local Model Hybrid Mode */}
            <div className="p-3 border-b border-slate-100">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-3">
                <Cpu className="w-4 h-4" />
                Hybrid Mode
              </div>
              <button
                onClick={handleToggleLocalParsing}
                className={`w-full flex items-center justify-between px-3 py-2.5 text-sm rounded-md transition-colors ${
                  useLocalForParsing
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div>
                  <div className="font-medium text-left">Use Local for Parsing</div>
                  <div className="text-xs text-slate-500 mt-0.5 text-left">
                    {useLocalForParsing
                      ? 'Koboldcpp for receipts, main AI for other tasks'
                      : 'Use main AI provider for all tasks'}
                  </div>
                </div>
                <div className={`w-10 h-6 rounded-full transition-colors ${
                  useLocalForParsing ? 'bg-blue-600' : 'bg-slate-300'
                }`}>
                  <div className={`w-5 h-5 bg-white rounded-full shadow-sm transition-transform transform ${
                    useLocalForParsing ? 'translate-x-5' : 'translate-x-0.5'
                  } mt-0.5`} />
                </div>
              </button>
              {useLocalForParsing && (
                <div className="mt-2 px-3 py-2 bg-blue-50 border border-blue-200 rounded-md">
                  <p className="text-xs text-blue-800">
                    <strong>Active:</strong> Receipt parsing uses local PDF extractor + Koboldcpp. Smart Shop and other features use {provider === 'claude' ? 'Claude' : 'Gemini'}.
                  </p>
                </div>
              )}
            </div>

            {/* API Keys Section */}
            <div className="p-3 border-b border-slate-100">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-3">
                <Key className="w-4 h-4" />
                API Keys
              </div>
              <p className="text-xs text-slate-500 mb-3">
                Keys are stored locally in your browser and sent directly to the AI provider.
              </p>
              <div className="space-y-3">
                {/* Gemini */}
                <div>
                  <label className="text-xs font-medium text-slate-600 mb-1 block">Gemini API Key</label>
                  <div className="flex gap-1">
                    <div className="relative flex-1">
                      <input
                        type={showGeminiKey ? 'text' : 'password'}
                        value={geminiKey}
                        onChange={e => setGeminiKey(e.target.value)}
                        placeholder="AIza…"
                        className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded-md pr-7 font-mono focus:outline-none focus:ring-1 focus:ring-orange-400"
                      />
                      <button
                        type="button"
                        onClick={() => setShowGeminiKey(v => !v)}
                        className="absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        {showGeminiKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                    <button
                      onClick={() => handleSaveKey('gemini', geminiKey)}
                      className="px-2.5 py-1.5 text-xs font-medium rounded-md bg-orange-100 text-orange-700 hover:bg-orange-200 transition-colors shrink-0"
                    >
                      {keySaved === 'gemini' ? '✓' : 'Save'}
                    </button>
                  </div>
                </div>
                {/* Anthropic */}
                <div>
                  <label className="text-xs font-medium text-slate-600 mb-1 block">Anthropic API Key</label>
                  <div className="flex gap-1">
                    <div className="relative flex-1">
                      <input
                        type={showAnthropicKey ? 'text' : 'password'}
                        value={anthropicKey}
                        onChange={e => setAnthropicKey(e.target.value)}
                        placeholder="sk-ant-…"
                        className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded-md pr-7 font-mono focus:outline-none focus:ring-1 focus:ring-purple-400"
                      />
                      <button
                        type="button"
                        onClick={() => setShowAnthropicKey(v => !v)}
                        className="absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        {showAnthropicKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                    <button
                      onClick={() => handleSaveKey('anthropic', anthropicKey)}
                      className="px-2.5 py-1.5 text-xs font-medium rounded-md bg-purple-100 text-purple-700 hover:bg-purple-200 transition-colors shrink-0"
                    >
                      {keySaved === 'anthropic' ? '✓' : 'Save'}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Database Section */}
            <div className="p-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-3">
                <Database className="w-4 h-4" />
                Database
              </div>

              {!showClearConfirm ? (
                <button
                  onClick={() => setShowClearConfirm(true)}
                  className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-red-600 hover:bg-red-50 rounded-md transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  Clear All Data
                </button>
              ) : (
                <div className="bg-red-50 border border-red-200 rounded-md p-3">
                  <p className="text-xs text-red-800 mb-3 font-medium">
                    Are you sure? This will permanently delete all orders, favorites, and meals.
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={handleClearDatabase}
                      className="flex-1 px-3 py-2 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-md transition-colors"
                    >
                      Yes, Delete All
                    </button>
                    <button
                      onClick={() => setShowClearConfirm(false)}
                      className="flex-1 px-3 py-2 text-xs font-medium text-slate-600 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
