
import React, { useState, useEffect } from 'react';
import { Brain } from 'lucide-react';
import { AIProvider, getCurrentProvider, setCurrentProvider } from '../services/aiProvider';

interface AIProviderToggleProps {
  onProviderChange?: (provider: AIProvider) => void;
}

export const AIProviderToggle: React.FC<AIProviderToggleProps> = ({ onProviderChange }) => {
  const [provider, setProvider] = useState<AIProvider>(getCurrentProvider());
  const [isOpen, setIsOpen] = useState(false);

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
    setIsOpen(false);
    onProviderChange?.(newProvider);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors bg-slate-100 text-slate-700 hover:bg-slate-200"
        title="Select AI Provider"
      >
        <Brain className="w-4 h-4" />
        <span className="hidden sm:inline">
          {provider === 'claude' ? 'Claude' : 'Gemini'}
        </span>
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-slate-200 overflow-hidden z-20">
            <div className="p-2 text-xs font-semibold text-slate-500 border-b border-slate-100">
              AI Provider
            </div>
            <button
              onClick={() => handleProviderChange('gemini')}
              className={`w-full text-left px-4 py-3 text-sm transition-colors ${
                provider === 'gemini'
                  ? 'bg-orange-50 text-orange-700 font-medium'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <div className="font-medium">Google Gemini</div>
              <div className="text-xs text-slate-500 mt-0.5">
                {provider === 'gemini' && '✓ Active'}
              </div>
            </button>
            <button
              onClick={() => handleProviderChange('claude')}
              className={`w-full text-left px-4 py-3 text-sm transition-colors ${
                provider === 'claude'
                  ? 'bg-purple-50 text-purple-700 font-medium'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <div className="font-medium">Anthropic Claude</div>
              <div className="text-xs text-slate-500 mt-0.5">
                {provider === 'claude' && '✓ Active'}
              </div>
            </button>
          </div>
        </>
      )}
    </div>
  );
};
