
import React, { useMemo, useState } from 'react';
import { ShoppingItem } from '../types';
import { ExternalLink, Check, Copy, BarChart2, PlusCircle, ArrowRightLeft, Sparkles, Send, Heart } from 'lucide-react';

interface ShoppingListProps {
  items: ShoppingItem[];
  onReset: () => void;
  onViewInsights?: () => void;
  onUpdate?: (instruction: string) => void;
  isUpdating?: boolean;
  favorites?: string[];
  onToggleFavorite?: (itemName: string) => void;
}

export const ShoppingList: React.FC<ShoppingListProps> = ({ 
  items, 
  onReset, 
  onViewInsights, 
  onUpdate, 
  isUpdating,
  favorites = [],
  onToggleFavorite
}) => {
  const [copied, setCopied] = useState(false);
  const [updatePrompt, setUpdatePrompt] = useState('');

  // Group items by category
  const groupedItems = useMemo(() => {
    return items.reduce((acc, item) => {
      const category = item.category || 'Uncategorized';
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(item);
      return acc;
    }, {} as Record<string, ShoppingItem[]>);
  }, [items]);

  const handleCopy = () => {
    const text = items.map(i => `- ${i.quantity ? `[${i.quantity}] ` : ''}${i.name}`).join('\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getSainsburysLink = (item: ShoppingItem) => {
    const query = encodeURIComponent(`${item.name} ${item.notes || ''}`);
    return `https://www.sainsburys.co.uk/gol-ui/SearchResults/${query}`;
  };

  const handleUpdateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (updatePrompt.trim() && onUpdate) {
        onUpdate(updatePrompt);
        setUpdatePrompt('');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 pb-20 mt-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Your Shopping List</h2>
          <p className="text-slate-500">Found {items.length} items</p>
        </div>
        <div className="flex flex-wrap gap-2">
           <button 
            onClick={handleCopy}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors text-sm font-medium"
          >
            {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied' : 'Copy List'}
          </button>
          
          {onViewInsights && (
            <button 
              onClick={onViewInsights}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors text-sm font-medium"
            >
              <BarChart2 className="w-4 h-4" />
              View Insights
            </button>
          )}

          <button 
            onClick={onReset}
            className="flex items-center gap-2 px-4 py-2 bg-orange-50 border border-orange-200 rounded-lg text-orange-700 hover:bg-orange-100 transition-colors text-sm font-medium"
          >
            <PlusCircle className="w-4 h-4" />
            Import More
          </button>
        </div>
      </div>
      
      {/* Adjustment Section - Only if onUpdate is provided (Smart Shop Mode) */}
      {onUpdate && (
          <div className="bg-purple-50 rounded-xl border border-purple-100 p-4 mb-8">
            <h3 className="text-purple-900 font-semibold mb-2 flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                Refine this basket
            </h3>
            <form onSubmit={handleUpdateSubmit} className="flex gap-2">
                <input 
                    type="text" 
                    value={updatePrompt}
                    onChange={(e) => setUpdatePrompt(e.target.value)}
                    placeholder="e.g. 'Swap the chicken for tofu', 'Remove the alcohol', 'Add snacks for kids'..."
                    className="flex-1 rounded-lg border-slate-200 focus:border-purple-500 focus:ring-purple-500 px-4 py-2 text-sm"
                    disabled={isUpdating}
                />
                <button 
                    type="submit" 
                    disabled={!updatePrompt.trim() || isUpdating}
                    className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 disabled:opacity-50"
                >
                    {isUpdating ? (
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                        <Send className="w-4 h-4" />
                    )}
                    <span className="hidden sm:inline">Update</span>
                </button>
            </form>
          </div>
      )}

      <div className="space-y-8">
        {(Object.entries(groupedItems) as [string, ShoppingItem[]][]).map(([category, categoryItems]) => (
          <div key={category} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="bg-slate-50 px-6 py-3 border-b border-slate-200 flex justify-between items-center">
              <h3 className="font-semibold text-slate-700">{category}</h3>
              <span className="text-xs font-medium bg-white px-2 py-1 rounded border border-slate-200 text-slate-500">
                {categoryItems.length} items
              </span>
            </div>
            <div className="divide-y divide-slate-100">
              {categoryItems.map((item, idx) => {
                const isFav = favorites.includes(item.name);
                return (
                  <div key={idx} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between hover:bg-orange-50/30 transition-colors group gap-4">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center text-orange-600 font-semibold text-sm shrink-0 mt-1 sm:mt-0">
                        {idx + 1}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium text-slate-900">{item.name}</h4>
                          {onToggleFavorite && (
                            <button 
                              onClick={() => onToggleFavorite(item.name)}
                              className={`p-1 rounded-full hover:bg-slate-100 transition-colors ${isFav ? 'text-red-500' : 'text-slate-300'}`}
                              title={isFav ? "Remove from favourites" : "Add to favourites"}
                            >
                              <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                            </button>
                          )}
                        </div>
                        <p className="text-sm text-slate-500">
                          {item.quantity && <span className="font-medium text-slate-700">{item.quantity} • </span>}
                          {item.price ? `£${item.price.toFixed(2)}` : ''}
                          {item.price && item.notes ? ' • ' : ''}
                          {item.notes}
                        </p>
                        
                        {/* Smart Shop Insights */}
                        {(item.swappedFrom || item.reason) && (
                          <div className="mt-2 flex flex-col gap-1">
                            {item.swappedFrom && (
                              <div className="flex items-center gap-1.5 text-xs text-amber-700 bg-amber-50 px-2 py-1 rounded w-fit">
                                <ArrowRightLeft className="w-3 h-3" />
                                Swapped from <strong>{item.swappedFrom}</strong>
                              </div>
                            )}
                            {item.reason && (
                              <div className="flex items-center gap-1.5 text-xs text-purple-700 bg-purple-50 px-2 py-1 rounded w-fit">
                                <Sparkles className="w-3 h-3" />
                                {item.reason}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <a 
                      href={getSainsburysLink(item)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-4 py-2 bg-white border border-orange-200 text-orange-700 rounded-lg hover:bg-orange-600 hover:text-white hover:border-transparent transition-all text-sm font-medium opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 shrink-0 justify-center"
                    >
                      <span>Shop</span>
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 p-4 sm:hidden z-10">
          <p className="text-center text-xs text-slate-400">Tap "Shop" to open Sainsbury's search</p>
      </div>
    </div>
  );
};
