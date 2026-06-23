
import { GoogleGenAI, Type } from "@google/genai";
import { Order, ShoppingItem } from "../types";

const getGeminiKey = () => localStorage.getItem('sainsburys_gemini_api_key') || process.env.GEMINI_API_KEY || '';
const getAI = () => new GoogleGenAI({ apiKey: getGeminiKey() });

// Generate deterministic ID to prevent duplicates
const generateOrderId = (order: Partial<Order>): string => {
  const store = (order.store || 'unknown').toLowerCase().replace(/\s+/g, '_');
  const date = order.date || 'no-date';
  const total = (order.total || 0).toFixed(2);
  const itemCount = order.items?.length || 0;
  return `${store}_${date}_${total}_${itemCount}`;
};

interface InputData {
  mimeType: string;
  data: string; // base64
}

export const parseReceipt = async (input: string | InputData): Promise<Order> => {
  try {
    const isText = typeof input === 'string';
    
    const parts = [];
    
    if (isText) {
      parts.push({ text: `Extract data from this text receipt/list:\n${input}` });
    } else {
      parts.push({
        inlineData: {
          mimeType: input.mimeType,
          data: input.data
        }
      });
      parts.push({ text: "Extract data from this receipt image/PDF." });
    }

    const response = await getAI().models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: parts
      },
      config: {
        systemInstruction: `You are a receipt parsing assistant specially trained on UK supermarket receipts (Sainsbury's, Tesco, etc.).
        
        CRITICAL RULES:
        1. **Substitutions**: If the receipt says "Item A substituted with Item B", ONLY extract Item B (the item actually received). Add "Substituted from Item A" to the notes.
        2. **Date**: Extract the slot time or delivery date and convert strictly to YYYY-MM-DD ISO format.
        3. **Prices**: Extract the price paid. If e-vouchers or savings are listed, use the 'Total paid' for the order total, but individual item prices should be the listed shelf price if possible.
        4. **Categories**: Categorize items into: "Fruit & Veg", "Dairy", "Bakery", "Pantry", "Household", "Meat & Fish", "Drinks", "Frozen", "Other".
        5. **Missing Info**: If prices are missing, estimate reasonably for UK market (GBP). If date is missing, use today's date.`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            date: { type: Type.STRING, description: "YYYY-MM-DD format" },
            store: { type: Type.STRING, description: "Name of the supermarket" },
            total: { type: Type.NUMBER, description: "Total cost of the order" },
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  quantity: { type: Type.STRING },
                  category: { type: Type.STRING },
                  price: { type: Type.NUMBER, description: "Price of this line item" },
                  notes: { type: Type.STRING }
                },
                required: ["name", "category", "price"]
              }
            }
          },
          required: ["date", "items", "total", "store"]
        },
      },
    });

    const jsonText = response.text;
    if (!jsonText) {
      throw new Error("No data returned from Gemini");
    }

    const result = JSON.parse(jsonText);

    return {
      ...result,
      id: generateOrderId(result)
    };
  } catch (error) {
    console.error("Error parsing receipt:", error);
    throw error;
  }
};

export const generateSmartList = async (history: Order[], userPrompt: string, budget: number = 70): Promise<Order> => {
  try {
    const currentDate = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    
    // Aggregate History to find Top Frequent Items (Top 60)
    // This reduces token usage and prevents the model from hallucinating a "history dump"
    const itemFrequency: Record<string, number> = {};
    const itemPrices: Record<string, number> = {};
    
    history.flatMap(o => o.items).forEach(item => {
      itemFrequency[item.name] = (itemFrequency[item.name] || 0) + 1;
      if (item.price && !itemPrices[item.name]) itemPrices[item.name] = item.price;
    });

    const frequentItemsContext = Object.entries(itemFrequency)
      .sort((a, b) => b[1] - a[1]) // Sort by frequency
      .slice(0, 60) // Top 60 most bought items
      .map(([name, count]) => `${name} (bought ${count} times, ~£${itemPrices[name]?.toFixed(2) || '?'})`)
      .join(", ");

    const response = await getAI().models.generateContent({
      model: 'gemini-3-pro-preview', 
      contents: {
        parts: [
          { text: `Current Date: ${currentDate}` },
          { text: `User's Top 60 Frequent Purchases: ${frequentItemsContext}` },
          { text: `User's Budget: £${budget.toFixed(2)} (DO NOT EXCEED)` },
          { text: `User Request: "${userPrompt}"` }
        ]
      },
      config: {
        systemInstruction: `You are an expert UK shopping assistant. Create a new shopping list based on the user's request and their past purchase habits.

        CRITICAL RULES:
        1. **BUDGET**: The total MUST NOT EXCEED £${budget.toFixed(2)}. This is the hard limit. Aim for £${(budget * 0.9).toFixed(2)} to £${budget.toFixed(2)}.
        2. **QUANTITY**: Generate appropriate items based on budget:
           - Small budget (£20-40): 8-15 items
           - Medium budget (£40-80): 15-25 items
           - Large budget (£80+): 20-35 items
        3. **PRICE CONSISTENCY**: The 'total' field MUST be the exact sum of all item prices.
        4. **Prioritize Habits**: Include their most frequent items (Milk, Bread, etc.) if they fit the budget.
        5. **SEASONALITY**: Prioritize fresh produce (Fruit & Veg) that is currently in season in the UK for ${currentDate}.
        6. **VALUE**: Suggest cheaper alternatives if appropriate for "value" requests or tight budgets.
        7. **REALISTIC PRICES**: Use current UK supermarket prices (Sainsbury's, Tesco) - be accurate, not optimistic.`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            date: { type: Type.STRING, description: "YYYY-MM-DD format" },
            total: { type: Type.NUMBER, description: "Sum of all item prices" },
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  quantity: { type: Type.STRING },
                  category: { type: Type.STRING },
                  price: { type: Type.NUMBER },
                  notes: { type: Type.STRING },
                  swappedFrom: { type: Type.STRING, description: "The original item this replaced, if any" },
                  reason: { type: Type.STRING, description: "Why this item was chosen (e.g. Seasonal, Cheaper)" }
                },
                required: ["name", "category", "price"]
              }
            }
          },
          required: ["items", "total"]
        },
      },
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("No data returned");
    
    const result = JSON.parse(jsonText);
    return {
      ...result,
      id: crypto.randomUUID(),
      store: 'Smart Suggestion'
    };

  } catch (error) {
    console.error("Error generating smart list:", error);
    throw error;
  }
};

export const updateSmartList = async (currentOrder: Order, adjustmentPrompt: string): Promise<Order> => {
  try {
    const currentListContext = JSON.stringify(currentOrder.items);
    const currentDate = new Date().toLocaleDateString('en-GB', { month: 'long' });

    const response = await getAI().models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          { text: `Current Shopping List: ${currentListContext}` },
          { text: `User Adjustment Request: "${adjustmentPrompt}"` }
        ]
      },
      config: {
        systemInstruction: `You are an expert shopping assistant. The user wants to adjust their current shopping list.
        
        Rules:
        1. Modify the list according to the user's request (add items, remove items, swap brands, change quantities).
        2. Keep existing items unless the user's request implies removing them or they conflict with the new goal.
        3. Recalculate the 'total' to strictly match the sum of item prices.
        4. Maintain JSON structure.
        5. Use UK prices.
        6. If the user asks for "Seasonal" items, prioritize UK produce in season for ${currentDate}.`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            date: { type: Type.STRING },
            total: { type: Type.NUMBER, description: "Sum of all item prices" },
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  quantity: { type: Type.STRING },
                  category: { type: Type.STRING },
                  price: { type: Type.NUMBER },
                  notes: { type: Type.STRING },
                  swappedFrom: { type: Type.STRING },
                  reason: { type: Type.STRING }
                },
                required: ["name", "category", "price"]
              }
            }
          },
          required: ["items", "total"]
        },
      },
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("No data returned");
    
    const result = JSON.parse(jsonText);
    return {
      ...result,
      id: currentOrder.id, // Keep ID
      store: currentOrder.store,
      date: currentOrder.date
    };

  } catch (error) {
    console.error("Error updating smart list:", error);
    throw error;
  }
};

export const generateMealIngredients = async (mealName: string): Promise<ShoppingItem[]> => {
  try {
    const currentDate = new Date().toLocaleDateString('en-GB', { month: 'long' });
    const response = await getAI().models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          { text: `Generate a shopping list of ingredients for: "${mealName}". Assuming a family of 4.` }
        ]
      },
      config: {
        systemInstruction: `You are a culinary assistant.
        1. Break down the meal into standard supermarket ingredients.
        2. Exclude common pantry staples like "water", "salt", "pepper" unless they are the main component.
        3. Use approximate UK prices.
        4. Categorize items.
        5. If the dish has flexible vegetable components (e.g. "Roast Veg"), prefer vegetables currently in season in the UK (${currentDate}).`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  quantity: { type: Type.STRING },
                  category: { type: Type.STRING },
                  price: { type: Type.NUMBER },
                },
                required: ["name", "category", "price"]
              }
            }
          }
        }
      }
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("No data returned");
    const result = JSON.parse(jsonText);
    return result.items || [];
  } catch (error) {
    console.error("Error generating meal:", error);
    throw error;
  }
};
