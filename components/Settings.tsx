
import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Brain, Database, Trash2 } from 'lucide-react';
import { AIProvider, getCurrentProvider, setCurrentProvider } from '../services/aiProvider';
import { clearAllData } from '../services/database';

interface SettingsProps {
  onProviderChange?: (provider: AIProvider) => void;
  onDataCleared?: () => void;
}

export const Settings: React.FC<SettingsProps> = ({ onProviderChange, onDataCleared }) => {
  const [provider, setProvider] = useState<AIProvider>(getCurrentProvider());
  const [isOpen, setIsOpen] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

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
      description: 'Local model - text receipts only',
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
