import React, { useState } from 'react';
import { Order } from '../types';
import { Sparkles, ShoppingBag, ArrowRight } from 'lucide-react';

interface SmartShopProps {
  orders: Order[];
  onGenerate: (prompt: string, budget: number) => void;
  isProcessing: boolean;
}

export const SmartShop: React.FC<SmartShopProps> = ({ orders, onGenerate, isProcessing }) => {
  const [prompt, setPrompt] = useState('');
  const [budget, setBudget] = useState(70); // Default £70 for typical UK weekly shop

  const suggestions = [
    "I want a healthy weekly shop for 2 people",
    "Planning a birthday party for kids",
    "Restock my usual essentials but swap for cheaper brands",
    "Vegetarian dinner ingredients for the week",
    "Refresh my basket with seasonal produce"
  ];

  return (
    <div className="max-w-4xl mx-auto mt-8 px-4 animate-fade-in">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center p-3 bg-purple-100 rounded-full mb-4">
          <Sparkles className="w-8 h-8 text-purple-600" />
        </div>
        <h2 className="text-3xl font-bold text-slate-900 mb-2">Smart Shop Assistant</h2>
        <p className="text-slate-600 max-w-xl mx-auto">
          Tell us what you need. We'll analyze your {orders.length > 0 ? `${orders.length} past orders` : 'history'}{' '}
          to build a personalized basket with value alternatives.
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 relative overflow-hidden">
        {/* Decorative background element */}
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-purple-50 rounded-full blur-3xl opacity-50 pointer-events-none"></div>

        <div className="relative z-10">
          {/* Budget Control */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Budget: <span className="text-purple-600 font-bold">£{budget}</span>
            </label>
            <input
              type="range"
              min="20"
              max="200"
              step="5"
              value={budget}
              onChange={(e) => setBudget(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
            />
            <div className="flex justify-between text-xs text-slate-400 mt-1">
              <span>£20 (Small)</span>
              <span>£200 (Large)</span>
            </div>
          </div>

          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., 'Build me a weekly plan that is high protein but low cost'..."
            className="w-full h-32 p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none text-slate-700 text-lg mb-4 placeholder:text-slate-400"
          />

          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex flex-wrap gap-2 justify-center md:justify-start">
              {suggestions.map((s) => (
                <button
                  key={s}
                  onClick={() => setPrompt(s)}
                  className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-600 px-3 py-1.5 rounded-full transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>

            <button
              onClick={() => prompt.trim() && onGenerate(prompt, budget)}
              disabled={!prompt.trim() || isProcessing}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-white shadow-lg transition-all transform hover:-translate-y-0.5
                ${!prompt.trim() || isProcessing
                  ? 'bg-slate-300 cursor-not-allowed shadow-none'
                  : 'bg-purple-600 hover:bg-purple-700 shadow-purple-500/30'
                }`}
            >
              {isProcessing ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Thinking...
                </>
              ) : (
                <>
                  <ShoppingBag className="w-5 h-5" />
                  Generate Basket
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {orders.length === 0 && (
        <div className="mt-6 text-center text-sm text-slate-400">
          Tip: Import some receipts in the "Import" tab first for better recommendations!
        </div>
      )}
    </div>
  );
};