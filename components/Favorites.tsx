
import React, { useState } from 'react';
import { ShoppingItem, Meal } from '../types';
import { generateMealIngredients } from '../services/aiProvider';
import { Plus, Trash2, ShoppingBag, Heart, ChefHat, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';

interface FavoritesProps {
  favoriteItems: string[];
  meals: Meal[];
  onAddFavorite: (item: string) => void;
  onRemoveFavorite: (item: string) => void;
  onAddMeal: (meal: Meal) => void;
  onRemoveMeal: (id: string) => void;
  onAddItemsToOrder: (items: ShoppingItem[]) => void;
}

export const Favorites: React.FC<FavoritesProps> = ({
  favoriteItems,
  meals,
  onAddFavorite,
  onRemoveFavorite,
  onAddMeal,
  onRemoveMeal,
  onAddItemsToOrder,
}) => {
  const [newItem, setNewItem] = useState('');
  const [newMealName, setNewMealName] = useState('');
  const [isGeneratingMeal, setIsGeneratingMeal] = useState(false);
  const [expandedMeal, setExpandedMeal] = useState<string | null>(null);
  
  // Track selected items for "Add to Basket" actions
  const [selectedStaples, setSelectedStaples] = useState<Set<string>>(new Set());
  const [selectedMealIngredients, setSelectedMealIngredients] = useState<Record<string, Set<string>>>({});

  const handleAddStaple = (e: React.FormEvent) => {
    e.preventDefault();
    if (newItem.trim()) {
      onAddFavorite(newItem.trim());
      setNewItem('');
    }
  };

  const handleGenerateMeal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMealName.trim() || isGeneratingMeal) return;

    setIsGeneratingMeal(true);
    try {
      const ingredients = await generateMealIngredients(newMealName);
      const newMeal: Meal = {
        id: crypto.randomUUID(),
        name: newMealName,
        ingredients: ingredients
      };
      onAddMeal(newMeal);
      setNewMealName('');
      // Initialize selected ingredients for this meal (select all by default)
      const ingredientNames = new Set(ingredients.map(i => i.name));
      setSelectedMealIngredients(prev => ({ ...prev, [newMeal.id]: ingredientNames }));
      setExpandedMeal(newMeal.id);
    } catch (error) {
      console.error("Failed to generate meal", error);
      alert("Could not generate meal ingredients. Please try again.");
    } finally {
      setIsGeneratingMeal(false);
    }
  };

  const toggleStapleSelection = (item: string) => {
    const newSet = new Set(selectedStaples);
    if (newSet.has(item)) newSet.delete(item);
    else newSet.add(item);
    setSelectedStaples(newSet);
  };

  const addSelectedStaplesToOrder = () => {
    const itemsToAdd: ShoppingItem[] = (Array.from(selectedStaples) as string[]).map(name => ({
      name,
      quantity: '1',
      category: 'Favorites',
      price: 0 // Unknown price
    }));
    onAddItemsToOrder(itemsToAdd);
    setSelectedStaples(new Set()); // Clear selection
  };

  const toggleMealExpand = (id: string) => {
    if (expandedMeal === id) {
        setExpandedMeal(null);
    } else {
        setExpandedMeal(id);
        // Ensure selection state exists
        if (!selectedMealIngredients[id]) {
            const meal = meals.find(m => m.id === id);
            if (meal) {
                const allIng = new Set(meal.ingredients.map(i => i.name));
                setSelectedMealIngredients(prev => ({...prev, [id]: allIng}));
            }
        }
    }
  };

  const toggleMealIngredient = (mealId: string, ingredientName: string) => {
    const currentSet = new Set(selectedMealIngredients[mealId] || []);
    if (currentSet.has(ingredientName)) currentSet.delete(ingredientName);
    else currentSet.add(ingredientName);
    setSelectedMealIngredients(prev => ({ ...prev, [mealId]: currentSet }));
  };

  const addMealToOrder = (meal: Meal) => {
    const selectedNames = selectedMealIngredients[meal.id];
    if (!selectedNames) return;

    const itemsToAdd = meal.ingredients.filter(i => selectedNames.has(i.name));
    onAddItemsToOrder(itemsToAdd);
    setExpandedMeal(null); // Close accordion
  };

  return (
    <div className="max-w-6xl mx-auto px-4 mt-8 pb-20 grid md:grid-cols-2 gap-8 animate-fade-in">
      
      {/* LEFT COLUMN: Staple Favorites */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-fit">
        <div className="p-6 border-b border-slate-200 bg-red-50">
          <div className="flex items-center gap-2 mb-2">
            <Heart className="w-5 h-5 text-red-600 fill-red-600" />
            <h2 className="text-xl font-bold text-slate-900">Favourite Items</h2>
          </div>
          <p className="text-sm text-slate-600 mb-4">Quickly add your frequent purchases.</p>
          
          <form onSubmit={handleAddStaple} className="flex gap-2">
            <input
              type="text"
              value={newItem}
              onChange={(e) => setNewItem(e.target.value)}
              placeholder="Add item (e.g. Milk)..."
              className="flex-1 px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
            />
            <button 
              type="submit" 
              disabled={!newItem.trim()}
              className="bg-red-600 text-white p-2 rounded-lg hover:bg-red-700 disabled:opacity-50"
            >
              <Plus className="w-5 h-5" />
            </button>
          </form>
        </div>

        <div className="p-4 flex-1">
          {favoriteItems.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-sm">
              No favorite items yet. Add them above or heart them in your list.
            </div>
          ) : (
            <div className="space-y-2 max-h-[500px] overflow-y-auto">
              {favoriteItems.map(item => (
                <div key={item} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
                  <div className="flex items-center gap-3">
                    <input 
                      type="checkbox" 
                      checked={selectedStaples.has(item)}
                      onChange={() => toggleStapleSelection(item)}
                      className="w-4 h-4 text-red-600 rounded border-slate-300 focus:ring-red-500"
                    />
                    <span className="text-slate-800">{item}</span>
                  </div>
                  <button onClick={() => onRemoveFavorite(item)} className="text-slate-400 hover:text-red-500">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {favoriteItems.length > 0 && (
          <div className="p-4 border-t border-slate-100 bg-slate-50 sticky bottom-0">
             <button
               onClick={addSelectedStaplesToOrder}
               disabled={selectedStaples.size === 0}
               className="w-full flex items-center justify-center gap-2 bg-red-600 text-white py-3 rounded-xl font-medium hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
             >
               <ShoppingBag className="w-4 h-4" />
               Add {selectedStaples.size} items to Basket
             </button>
          </div>
        )}
      </div>

      {/* RIGHT COLUMN: Favorite Meals */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-fit">
        <div className="p-6 border-b border-slate-200 bg-emerald-50">
           <div className="flex items-center gap-2 mb-2">
            <ChefHat className="w-5 h-5 text-emerald-600" />
            <h2 className="text-xl font-bold text-slate-900">Favourite Meals</h2>
          </div>
          <p className="text-sm text-slate-600 mb-4">Create meals and we'll auto-list ingredients.</p>

          <form onSubmit={handleGenerateMeal} className="flex gap-2">
            <input
              type="text"
              value={newMealName}
              onChange={(e) => setNewMealName(e.target.value)}
              placeholder="Dish name (e.g. Spaghetti Bolognese)..."
              className="flex-1 px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button 
              type="submit" 
              disabled={!newMealName.trim() || isGeneratingMeal}
              className="bg-emerald-600 text-white p-2 rounded-lg hover:bg-emerald-700 disabled:opacity-50 min-w-[40px] flex items-center justify-center"
            >
              {isGeneratingMeal ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
            </button>
          </form>
        </div>

        <div className="p-4 flex-1">
          {meals.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-sm">
              No meals saved yet. Try adding one above!
            </div>
          ) : (
            <div className="space-y-4">
               {meals.map(meal => {
                 const isExpanded = expandedMeal === meal.id;
                 const selectedCount = selectedMealIngredients[meal.id]?.size ?? meal.ingredients.length;
                 
                 return (
                   <div key={meal.id} className={`border rounded-xl transition-all ${isExpanded ? 'border-emerald-200 bg-emerald-50/30' : 'border-slate-200'}`}>
                     <div 
                        className="flex items-center justify-between p-4 cursor-pointer hover:bg-slate-50 rounded-xl"
                        onClick={() => toggleMealExpand(meal.id)}
                     >
                       <div className="flex flex-col">
                         <span className="font-semibold text-slate-900">{meal.name}</span>
                         <span className="text-xs text-slate-500">{meal.ingredients.length} ingredients</span>
                       </div>
                       <div className="flex items-center gap-3">
                         <button 
                            onClick={(e) => { e.stopPropagation(); onRemoveMeal(meal.id); }}
                            className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-full"
                         >
                            <Trash2 className="w-4 h-4" />
                         </button>
                         {isExpanded ? <ChevronUp className="w-5 h-5 text-emerald-600" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
                       </div>
                     </div>
                     
                     {isExpanded && (
                       <div className="px-4 pb-4 border-t border-emerald-100 pt-2 animate-fade-in">
                          <p className="text-xs text-slate-500 mb-3 italic">Uncheck items you already have:</p>
                          <div className="space-y-2 mb-4">
                            {meal.ingredients.map((ing, idx) => {
                                const isChecked = selectedMealIngredients[meal.id]?.has(ing.name) ?? false;
                                return (
                                    <div key={idx} className="flex items-start gap-3 text-sm">
                                        <input 
                                            type="checkbox" 
                                            checked={isChecked}
                                            onChange={() => toggleMealIngredient(meal.id, ing.name)}
                                            className="mt-0.5 w-4 h-4 text-emerald-600 rounded border-slate-300 focus:ring-emerald-500 cursor-pointer"
                                        />
                                        <div className="flex-1">
                                            <span className={`${!isChecked ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
                                                {ing.name}
                                            </span>
                                            {ing.quantity !== "1" && <span className="text-xs text-slate-500 ml-1">({ing.quantity})</span>}
                                        </div>
                                    </div>
                                );
                            })}
                          </div>
                          <button
                            onClick={() => addMealToOrder(meal)}
                            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-lg text-sm font-medium transition-colors"
                          >
                            Add {selectedCount} items to Basket
                          </button>
                       </div>
                     )}
                   </div>
                 );
               })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
