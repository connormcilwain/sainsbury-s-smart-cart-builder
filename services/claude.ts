
import Anthropic from "@anthropic-ai/sdk";
import { Order, ShoppingItem } from "../types";

const getAnthropicKey = () => localStorage.getItem('sainsburys_anthropic_api_key') || process.env.ANTHROPIC_API_KEY || '';
const getClient = () => new Anthropic({ apiKey: getAnthropicKey(), dangerouslyAllowBrowser: true });

// Rate limiter to stay within 8000 tokens/min
let lastRequestTime = 0;
const MIN_REQUEST_INTERVAL = 15000; // 15 seconds between requests

const waitForRateLimit = async () => {
  const now = Date.now();
  const timeSinceLastRequest = now - lastRequestTime;

  if (timeSinceLastRequest < MIN_REQUEST_INTERVAL) {
    const waitTime = MIN_REQUEST_INTERVAL - timeSinceLastRequest;
    console.log(`Rate limit: waiting ${waitTime}ms before next request`);
    await new Promise(resolve => setTimeout(resolve, waitTime));
  }

  lastRequestTime = Date.now();
};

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

    const content: any[] = [];

    if (isText) {
      content.push({
        type: "text",
        text: `Extract data from this text receipt/list:\n${input}`
      });
    } else {
      // Check if it's a PDF or an image
      const isPDF = input.mimeType.includes('pdf');

      if (isPDF) {
        // PDFs use document type
        content.push({
          type: "document",
          source: {
            type: "base64",
            media_type: "application/pdf",
            data: input.data
          }
        });
        content.push({
          type: "text",
          text: "Extract data from this receipt PDF."
        });
      } else {
        // Images use image type
        const mediaType = input.mimeType.includes('png') ? 'image/png' :
                         input.mimeType.includes('jpeg') || input.mimeType.includes('jpg') ? 'image/jpeg' :
                         input.mimeType.includes('gif') ? 'image/gif' :
                         input.mimeType.includes('webp') ? 'image/webp' : 'image/jpeg';

        content.push({
          type: "image",
          source: {
            type: "base64",
            media_type: mediaType,
            data: input.data
          }
        });
        content.push({
          type: "text",
          text: "Extract data from this receipt image."
        });
      }
    }

    await waitForRateLimit();

    const response = await getClient().messages.create({
      model: "claude-sonnet-4-5-20250929",
      max_tokens: 2000,
      system: `You are a receipt parsing assistant specially trained on UK supermarket receipts (Sainsbury's, Tesco, etc.).

CRITICAL RULES:
1. **Substitutions**: If the receipt says "Item A substituted with Item B", ONLY extract Item B (the item actually received). Add "Substituted from Item A" to the notes.
2. **Date**: Extract the slot time or delivery date and convert strictly to YYYY-MM-DD ISO format.
3. **Prices**: Extract the price paid. If e-vouchers or savings are listed, use the 'Total paid' for the order total, but individual item prices should be the listed shelf price if possible.
4. **Categories**: Categorize items into: "Fruit & Veg", "Dairy", "Bakery", "Pantry", "Household", "Meat & Fish", "Drinks", "Frozen", "Other".
5. **Missing Info**: If prices are missing, estimate reasonably for UK market (GBP). If date is missing, use today's date.

Return ONLY valid JSON in this exact format:
{
  "date": "YYYY-MM-DD",
  "store": "Name of the supermarket",
  "total": 0.00,
  "items": [
    {
      "name": "Item name",
      "quantity": "1x",
      "category": "Category",
      "price": 0.00,
      "notes": "Optional notes"
    }
  ]
}`,
      messages: [
        {
          role: "user",
          content: content
        }
      ]
    });

    const textContent = response.content.find(c => c.type === 'text');
    if (!textContent || textContent.type !== 'text') {
      throw new Error("No text response from Claude");
    }

    // Extract JSON from response (Claude might wrap it in markdown)
    let jsonText = textContent.text;
    const jsonMatch = jsonText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      jsonText = jsonMatch[0];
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

    const itemFrequency: Record<string, number> = {};
    const itemPrices: Record<string, number> = {};

    history.flatMap(o => o.items).forEach(item => {
      itemFrequency[item.name] = (itemFrequency[item.name] || 0) + 1;
      if (item.price && !itemPrices[item.name]) itemPrices[item.name] = item.price;
    });

    const frequentItemsContext = Object.entries(itemFrequency)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 60)
      .map(([name, count]) => `${name} (bought ${count} times, ~£${itemPrices[name]?.toFixed(2) || '?'})`)
      .join(", ");

    await waitForRateLimit();

    const response = await getClient().messages.create({
      model: "claude-sonnet-4-5-20250929",
      max_tokens: 2500,
      system: `You are an expert UK shopping assistant. Create a new shopping list based on the user's request and their past purchase habits.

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
7. **REALISTIC PRICES**: Use current UK supermarket prices (Sainsbury's, Tesco) - be accurate, not optimistic.

Return ONLY valid JSON in this exact format:
{
  "date": "YYYY-MM-DD",
  "total": 0.00,
  "items": [
    {
      "name": "Item name",
      "quantity": "1x",
      "category": "Category",
      "price": 0.00,
      "notes": "Optional",
      "swappedFrom": "Original item if swapped",
      "reason": "Why chosen (e.g., Seasonal, Cheaper)"
    }
  ]
}`,
      messages: [
        {
          role: "user",
          content: `Current Date: ${currentDate}
User's Top 60 Frequent Purchases: ${frequentItemsContext}
User's Budget: £${budget.toFixed(2)} (DO NOT EXCEED)
User Request: "${userPrompt}"`
        }
      ]
    });

    const textContent = response.content.find(c => c.type === 'text');
    if (!textContent || textContent.type !== 'text') {
      throw new Error("No text response from Claude");
    }

    let jsonText = textContent.text;
    const jsonMatch = jsonText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      jsonText = jsonMatch[0];
    }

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

    await waitForRateLimit();

    const response = await getClient().messages.create({
      model: "claude-sonnet-4-5-20250929",
      max_tokens: 1500,
      system: `You are an expert shopping assistant. The user wants to adjust their current shopping list.

Rules:
1. Modify the list according to the user's request (add items, remove items, swap brands, change quantities).
2. Keep existing items unless the user's request implies removing them or they conflict with the new goal.
3. Recalculate the 'total' to strictly match the sum of item prices.
4. Maintain JSON structure.
5. Use UK prices.
6. If the user asks for "Seasonal" items, prioritize UK produce in season for ${currentDate}.

Return ONLY valid JSON in this exact format:
{
  "date": "YYYY-MM-DD",
  "total": 0.00,
  "items": [
    {
      "name": "Item name",
      "quantity": "1x",
      "category": "Category",
      "price": 0.00,
      "notes": "Optional",
      "swappedFrom": "Original item if swapped",
      "reason": "Why chosen"
    }
  ]
}`,
      messages: [
        {
          role: "user",
          content: `Current Shopping List: ${currentListContext}
User Adjustment Request: "${adjustmentPrompt}"`
        }
      ]
    });

    const textContent = response.content.find(c => c.type === 'text');
    if (!textContent || textContent.type !== 'text') {
      throw new Error("No text response from Claude");
    }

    let jsonText = textContent.text;
    const jsonMatch = jsonText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      jsonText = jsonMatch[0];
    }

    const result = JSON.parse(jsonText);
    return {
      ...result,
      id: currentOrder.id,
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

    await waitForRateLimit();

    const response = await getClient().messages.create({
      model: "claude-sonnet-4-5-20250929",
      max_tokens: 1200,
      system: `You are a culinary assistant.
1. Break down the meal into standard supermarket ingredients.
2. Exclude common pantry staples like "water", "salt", "pepper" unless they are the main component.
3. Use approximate UK prices.
4. Categorize items.
5. If the dish has flexible vegetable components (e.g. "Roast Veg"), prefer vegetables currently in season in the UK (${currentDate}).

Return ONLY valid JSON in this exact format:
{
  "items": [
    {
      "name": "Item name",
      "quantity": "1x",
      "category": "Category",
      "price": 0.00
    }
  ]
}`,
      messages: [
        {
          role: "user",
          content: `Generate a shopping list of ingredients for: "${mealName}". Assuming a family of 4.`
        }
      ]
    });

    const textContent = response.content.find(c => c.type === 'text');
    if (!textContent || textContent.type !== 'text') {
      throw new Error("No text response from Claude");
    }

    let jsonText = textContent.text;
    const jsonMatch = jsonText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      jsonText = jsonMatch[0];
    }

    const result = JSON.parse(jsonText);
    return result.items || [];
  } catch (error) {
    console.error("Error generating meal:", error);
    throw error;
  }
};
