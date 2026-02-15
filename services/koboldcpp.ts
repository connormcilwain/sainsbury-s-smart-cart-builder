
import { Order, ShoppingItem } from "../types";
import { extractTextFromPDF } from "./pdfExtractor";

// Koboldcpp API endpoint - adjust if your setup differs
const KOBOLDCPP_URL = "http://localhost:5001/api/v1/generate";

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
    let textInput: string;

    if (typeof input === 'string') {
      // Already text
      textInput = input;
    } else {
      // Handle PDF or image
      const isPDF = input.mimeType.includes('pdf');

      if (isPDF) {
        // Extract text from PDF using local server
        console.log("Extracting text from PDF using local server...");
        textInput = await extractTextFromPDF(input.data);
      } else {
        // Images not supported by Koboldcpp
        throw new Error("Koboldcpp only supports text and PDF input. Image parsing requires Claude or Gemini.");
      }
    }

    const prompt = `Extract data from this receipt and return ONLY valid JSON in this exact format:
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
}

CRITICAL RULES:
1. If the receipt says "Item A substituted with Item B", ONLY extract Item B (the item actually received). Add "Substituted from Item A" to the notes.
2. Extract the slot time or delivery date and convert strictly to YYYY-MM-DD ISO format.
3. Extract the price paid. If e-vouchers or savings are listed, use the 'Total paid' for the order total.
4. Categorize items into: "Fruit & Veg", "Dairy", "Bakery", "Pantry", "Household", "Meat & Fish", "Drinks", "Frozen", "Other".
5. If prices are missing, estimate reasonably for UK market (GBP). If date is missing, use today's date.

Receipt text:
${textInput}

Return ONLY the JSON, no other text.`;

    const response = await fetch(KOBOLDCPP_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt: prompt,
        max_context_length: 4096,
        max_length: 2000,
        temperature: 0.3,
        top_p: 0.9,
        rep_pen: 1.1,
        stop_sequence: ["}\n\n", "```"],
      })
    });

    if (!response.ok) {
      throw new Error(`Koboldcpp API error: ${response.statusText}`);
    }

    const data = await response.json();
    const generatedText = data.results?.[0]?.text || "";

    // Extract JSON from response
    let jsonText = generatedText.trim();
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
    console.error("Error parsing receipt with Koboldcpp:", error);
    throw error;
  }
};

// Koboldcpp is too weak for these complex tasks - throw errors
export const generateSmartList = async (): Promise<Order> => {
  throw new Error("Smart list generation is not supported with Koboldcpp. Please use Claude or Gemini.");
};

export const updateSmartList = async (): Promise<Order> => {
  throw new Error("Smart list updates are not supported with Koboldcpp. Please use Claude or Gemini.");
};

export const generateMealIngredients = async (): Promise<ShoppingItem[]> => {
  throw new Error("Meal ingredient generation is not supported with Koboldcpp. Please use Claude or Gemini.");
};
