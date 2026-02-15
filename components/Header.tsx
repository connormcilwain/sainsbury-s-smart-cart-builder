
import React, { useState } from 'react';
import { ShoppingBag, BarChart2, PlusCircle, Sparkles, Heart, HelpCircle } from 'lucide-react';
import { Settings } from './Settings';
import { Help } from './Help';

interface HeaderProps {
  activeTab: 'import' | 'insights' | 'smart-shop' | 'favorites';
  onTabChange: (tab: 'import' | 'insights' | 'smart-shop' | 'favorites') => void;
}

export const Header: React.FC<HeaderProps> = ({ activeTab, onTabChange }) => {
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  return (
    <>
      <Help isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />
      <header className="bg-white border-b border-orange-100 sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-orange-600 p-2 rounded-lg">
            <ShoppingBag className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-xl font-bold text-slate-800 tracking-tight hidden sm:block">
            Smart<span className="text-orange-600">Cart</span> Builder
          </h1>
          <h1 className="text-xl font-bold text-slate-800 tracking-tight sm:hidden">
            Smart<span className="text-orange-600">Cart</span>
          </h1>
        </div>

        <div className="flex gap-1 sm:gap-2 items-center">
          <button
            onClick={() => setIsHelpOpen(true)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors bg-slate-100 text-slate-700 hover:bg-slate-200"
            title="Help"
          >
            <HelpCircle className="w-4 h-4" />
            <span className="hidden lg:inline">Help</span>
          </button>
          <Settings />
          <button
            onClick={() => onTabChange('import')}
            className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg text-sm font-medium transition-colors
              ${activeTab === 'import' 
                ? 'bg-orange-50 text-orange-700' 
                : 'text-slate-600 hover:bg-slate-50'
              }`}
          >
            <PlusCircle className="w-4 h-4" />
            <span className="hidden sm:inline">Import</span>
          </button>
          
          <button
            onClick={() => onTabChange('favorites')}
            className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg text-sm font-medium transition-colors
              ${activeTab === 'favorites' 
                ? 'bg-red-50 text-red-700' 
                : 'text-slate-600 hover:bg-slate-50'
              }`}
          >
            <Heart className="w-4 h-4" />
            <span className="hidden sm:inline">Favourites</span>
            <span className="sm:hidden">Favs</span>
          </button>

          <button
            onClick={() => onTabChange('smart-shop')}
            className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg text-sm font-medium transition-colors
              ${activeTab === 'smart-shop' 
                ? 'bg-purple-50 text-purple-700' 
                : 'text-slate-600 hover:bg-slate-50'
              }`}
          >
            <Sparkles className="w-4 h-4" />
            <span className="hidden sm:inline">Smart Shop</span>
            <span className="sm:hidden">Smart</span>
          </button>

          <button
            onClick={() => onTabChange('insights')}
            className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg text-sm font-medium transition-colors
              ${activeTab === 'insights' 
                ? 'bg-orange-50 text-orange-700' 
                : 'text-slate-600 hover:bg-slate-50'
              }`}
          >
            <BarChart2 className="w-4 h-4" />
            <span className="hidden sm:inline">Insights</span>
            <span className="sm:hidden">Stats</span>
          </button>
        </div>
      </div>
    </header>
    </>
  );
};
