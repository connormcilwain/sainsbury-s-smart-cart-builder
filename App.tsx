
import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { InputSection } from './components/InputSection';
import { ShoppingList } from './components/ShoppingList';
import { Dashboard } from './components/Dashboard';
import { SmartShop } from './components/SmartShop';
import { Favorites } from './components/Favorites';
import { parseReceipt, generateSmartList, updateSmartList } from './services/aiProvider';
import { TEST_ORDERS } from './services/testData';
import { AppStatus, Order, Meal, ShoppingItem } from './types';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import {
  getAllOrders,
  addOrder,
  addOrders,
  getAllFavorites,
  addFavorite as addFavoriteToDB,
  removeFavorite as removeFavoriteFromDB,
  getAllMeals,
  addMeal as addMealToDB,
  deleteMeal as deleteMealFromDB,
  migrateFromLocalStorage,
  clearAllData
} from './services/database';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'import' | 'insights' | 'smart-shop' | 'favorites'>('import');
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [processingLabel, setProcessingLabel] = useState("Processing...");

  // Favorites State
  const [favoriteItems, setFavoriteItems] = useState<string[]>([]);
  const [meals, setMeals] = useState<Meal[]>([]);

  // Load from database on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        // First, migrate any existing localStorage data
        await migrateFromLocalStorage();

        // Load orders
        const loadedOrders = await getAllOrders();
        setOrders(loadedOrders);

        // Load favorites
        const loadedFavorites = await getAllFavorites();
        setFavoriteItems(loadedFavorites);

        // Load meals
        const loadedMeals = await getAllMeals();
        setMeals(loadedMeals);
      } catch (error) {
        console.error("Failed to load data from database:", error);
      }
    };

    loadData();
  }, []);

  // Note: Database saving is handled in individual handlers for more granular control
  // This prevents unnecessary re-syncing of entire collections

  const handleLoadTestData = async () => {
    await addOrders(TEST_ORDERS);
    setOrders(TEST_ORDERS);
    setCurrentOrder(TEST_ORDERS[1]);
    setStatus(AppStatus.SUCCESS);
    setActiveTab('insights');
  };

  const handleAnalyzeText = async (text: string) => {
    processInput(text);
  };

  const handleAnalyzeFiles = async (files: File[]) => {
    setStatus(AppStatus.PROCESSING);
    setError(null);
    setProcessingLabel("Initializing batch upload...");

    const newOrders: Order[] = [];
    const errors: string[] = [];
    const duplicates: string[] = [];

    // Get existing order IDs for duplicate detection
    const existingOrderIds = new Set(orders.map(o => o.id));

    // Process one at a time to respect rate limiting (15 seconds between requests)
    const BATCH_SIZE = 1;

    for (let i = 0; i < files.length; i += BATCH_SIZE) {
        const batch = files.slice(i, i + BATCH_SIZE);
        const batchNumber = Math.floor(i / BATCH_SIZE) + 1;
        const totalBatches = Math.ceil(files.length / BATCH_SIZE);

        setProcessingLabel(`Processing file ${batchNumber} of ${totalBatches}... (${Math.ceil(batchNumber * 15 / 60)} min elapsed)`);

        const promises = batch.map(async (file) => {
            try {
                const base64String = await new Promise<string>((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onload = () => resolve((reader.result as string).split(',')[1]);
                    reader.onerror = reject;
                    reader.readAsDataURL(file);
                });
                return { order: await parseReceipt({ mimeType: file.type, data: base64String }), fileName: file.name };
            } catch (err) {
                console.error(`Error processing file ${file.name}:`, err);
                errors.push(file.name);
                return null;
            }
        });

        const results = await Promise.all(promises);
        results.forEach(result => {
            if (result?.order) {
                // Check for duplicates
                if (existingOrderIds.has(result.order.id)) {
                    duplicates.push(result.fileName);
                } else {
                    newOrders.push(result.order);
                    existingOrderIds.add(result.order.id);
                }
            }
        });
    }

    if (newOrders.length > 0) {
      await addOrders(newOrders);
      setOrders(prev => [...newOrders, ...prev]);

      const mergedItems = newOrders.flatMap(o => o.items);
      const mergedTotal = newOrders.reduce((sum, o) => sum + (o.total || 0), 0);

      setCurrentOrder({
        id: crypto.randomUUID(),
        date: new Date().toISOString().split('T')[0],
        store: newOrders.length === 1 ? newOrders[0].store : 'Multiple Stores',
        total: mergedTotal,
        items: mergedItems
      });

      setStatus(AppStatus.SUCCESS);
    } else {
      setStatus(AppStatus.ERROR);
      setError("Failed to process uploaded files. Please ensure they are valid receipts.");
    }

    // Build summary message
    const messages = [];
    if (newOrders.length > 0) {
      messages.push(`Processed ${newOrders.length} new order${newOrders.length > 1 ? 's' : ''}`);
    }
    if (duplicates.length > 0) {
      messages.push(`Skipped ${duplicates.length} duplicate${duplicates.length > 1 ? 's' : ''}`);
    }
    if (errors.length > 0) {
      messages.push(`Failed: ${errors.length} (${errors.slice(0,3).join(', ')}${errors.length > 3 ? '...' : ''})`);
    }

    if (messages.length > 0 && (newOrders.length > 0 || duplicates.length > 0)) {
      setError(messages.join(' • '));
    } else if (errors.length > 0 && newOrders.length === 0) {
      setError("Failed to process uploaded files. Please ensure they are valid receipts.");
    }
  };

  const processInput = async (input: string) => {
    setStatus(AppStatus.PROCESSING);
    setProcessingLabel("Processing...");
    setError(null);
    try {
      const parsedOrder = await parseReceipt(input);

      // Check for duplicates
      const isDuplicate = orders.some(o => o.id === parsedOrder.id);

      if (isDuplicate) {
        setStatus(AppStatus.ERROR);
        setError("This order has already been imported (duplicate detected).");
        return;
      }

      setCurrentOrder(parsedOrder);

      if (parsedOrder.items.length > 0) {
        await addOrder(parsedOrder);
        setOrders(prev => [parsedOrder, ...prev]);
      }

      setStatus(AppStatus.SUCCESS);
    } catch (err: any) {
      console.error(err);
      setStatus(AppStatus.ERROR);
      setError("Failed to process text. Ensure it's not empty and contains identifiable items.");
    }
  };

  const handleSmartShopGenerate = async (prompt: string, budget: number) => {
    setStatus(AppStatus.PROCESSING);
    setProcessingLabel("Creating your basket...");
    setError(null);
    try {
      const smartOrder = await generateSmartList(orders, prompt, budget);
      setCurrentOrder(smartOrder);
      setStatus(AppStatus.SUCCESS);
    } catch (err) {
      console.error(err);
      setStatus(AppStatus.ERROR);
      setError("Failed to generate smart basket. Please try again.");
    }
  };

  const handleSmartShopUpdate = async (instruction: string) => {
    if (!currentOrder) return;
    setStatus(AppStatus.PROCESSING);
    setProcessingLabel("Updating basket...");
    setError(null);
    try {
      const updatedOrder = await updateSmartList(currentOrder, instruction);
      setCurrentOrder(updatedOrder);
      setStatus(AppStatus.SUCCESS);
    } catch (err) {
      console.error(err);
      setStatus(AppStatus.ERROR);
      setError("Failed to update basket. Please try again.");
    }
  };

  const handleReset = () => {
    setStatus(AppStatus.IDLE);
    setCurrentOrder(null);
    setError(null);
    if (activeTab === 'smart-shop') {
        // Stay on smart shop
    } else {
        setActiveTab('import');
    }
  };

  // Favorites Helpers
  const handleToggleFavorite = async (itemName: string) => {
    if (favoriteItems.includes(itemName)) {
      await removeFavoriteFromDB(itemName);
      setFavoriteItems(prev => prev.filter(i => i !== itemName));
    } else {
      await addFavoriteToDB(itemName);
      setFavoriteItems(prev => [...prev, itemName]);
    }
  };

  const handleAddItemsToOrder = (items: ShoppingItem[]) => {
    if (items.length === 0) return;

    // If no order exists, create one
    if (!currentOrder) {
      const total = items.reduce((sum, i) => sum + (i.price || 0), 0);
      setCurrentOrder({
        id: crypto.randomUUID(),
        date: new Date().toISOString().split('T')[0],
        store: 'Custom Basket',
        total: total,
        items: items
      });
    } else {
      // Append to existing
      const updatedItems = [...currentOrder.items, ...items];
      // Recalculate total if possible, or just add estimated prices
      const addedTotal = items.reduce((sum, i) => sum + (i.price || 0), 0);
      const newTotal = (currentOrder.total || 0) + addedTotal;
      
      setCurrentOrder({
        ...currentOrder,
        items: updatedItems,
        total: newTotal
      });
    }

    // Give visual feedback and switch tab if needed
    // setStatus(AppStatus.SUCCESS); // Not needed if already success
    if (activeTab === 'favorites') {
      // Show simple alert or toast? For now, we stay on tab but could switch
      // setActiveTab('import'); // switching to 'import' shows the list if status is success
      // But we need to make sure the list view is rendered.
      // We will handle this in rendering logic below.
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <Header activeTab={activeTab} onTabChange={setActiveTab} />

      <main>
        {activeTab === 'insights' ? (
          <Dashboard orders={orders} />
        ) : activeTab === 'favorites' ? (
           <Favorites
             favoriteItems={favoriteItems}
             meals={meals}
             onAddFavorite={async (item) => {
               await addFavoriteToDB(item);
               setFavoriteItems(prev => [...prev, item]);
             }}
             onRemoveFavorite={async (item) => {
               await removeFavoriteFromDB(item);
               setFavoriteItems(prev => prev.filter(i => i !== item));
             }}
             onAddMeal={async (meal) => {
               await addMealToDB(meal);
               setMeals(prev => [...prev, meal]);
             }}
             onRemoveMeal={async (id) => {
               await deleteMealFromDB(id);
               setMeals(prev => prev.filter(m => m.id !== id));
             }}
             onAddItemsToOrder={(items) => {
                handleAddItemsToOrder(items);
                alert(`Added ${items.length} items to your basket!`);
             }}
           />
        ) : activeTab === 'smart-shop' ? (
           <>
             {status !== AppStatus.SUCCESS ? (
               <SmartShop 
                 orders={orders} 
                 onGenerate={handleSmartShopGenerate} 
                 isProcessing={status === AppStatus.PROCESSING}
               />
             ) : (
                <>
                  {currentOrder && (
                     <div className="max-w-5xl mx-auto px-4 mt-8">
                        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 flex items-center gap-3 text-purple-800 mb-4 animate-fade-in">
                           <CheckCircle2 className="w-5 h-5" />
                           <p>
                             Smart basket created! Total estimated cost: £{currentOrder.total?.toFixed(2)}
                           </p>
                        </div>
                     </div>
                  )}
                  <ShoppingList 
                    items={currentOrder?.items || []} 
                    onReset={handleReset} 
                    onUpdate={handleSmartShopUpdate}
                    isUpdating={status === AppStatus.PROCESSING}
                    favorites={favoriteItems}
                    onToggleFavorite={handleToggleFavorite}
                  />
                </>
             )}
              {status === AppStatus.ERROR && (
                <div className="max-w-3xl mx-auto mt-6 px-4">
                  <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 text-red-700">
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    <p>{error}</p>
                  </div>
                </div>
              )}
           </>
        ) : (
          /* Import / Shop Tab */
          <>
            {status === AppStatus.IDLE || status === AppStatus.PROCESSING || status === AppStatus.ERROR ? (
              <div className="animate-fade-in pb-12">
                <div className="text-center pt-12 pb-6 px-4">
                  <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight mb-4">
                    Automate your <span className="text-orange-600">Sainsbury's</span> Shop
                  </h2>
                  <p className="text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
                    Upload your PDF receipts, invoices, or paste messy lists. 
                    We'll extract the products, track your spending, and build a shopping basket.
                  </p>
                </div>

                <InputSection 
                  onAnalyzeText={handleAnalyzeText} 
                  onAnalyzeFiles={handleAnalyzeFiles}
                  onLoadTestData={handleLoadTestData}
                  isProcessing={status === AppStatus.PROCESSING} 
                  processingLabel={processingLabel}
                />

                {status === AppStatus.ERROR && (
                  <div className="max-w-3xl mx-auto mt-6 px-4">
                    <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 text-red-700">
                      <AlertCircle className="w-5 h-5 shrink-0" />
                      <p>{error}</p>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* Success State - Show Shopping List */
              <>
                {currentOrder && (
                  <div className="max-w-5xl mx-auto px-4 mt-8">
                     <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3 text-green-800 mb-4 animate-fade-in">
                        <CheckCircle2 className="w-5 h-5" />
                        <p>
                          {currentOrder.store === 'Multiple Stores' 
                            ? `Processed batch upload! Added £${currentOrder.total?.toFixed(2)} total to your insights.`
                            : `Order processed! Added £${currentOrder.total?.toFixed(2)} to your insights.`
                          }
                        </p>
                     </div>
                  </div>
                )}
                <ShoppingList 
                  items={currentOrder?.items || []} 
                  onReset={handleReset} 
                  onViewInsights={() => setActiveTab('insights')}
                  favorites={favoriteItems}
                  onToggleFavorite={handleToggleFavorite}
                />
              </>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default App;
