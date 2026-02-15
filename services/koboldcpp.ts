
import { Order, ShoppingItem } from "../types";
import { extractTextFromPDF } from "./pdfExtractor";

// Koboldcpp OpenAI-compatible chat endpoint (instruct models need chat format)
const KOBOLDCPP_URL = "http://localhost:5001/v1/chat/completions";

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

    const systemPrompt = `You are a receipt parser. Extract data from receipts and return ONLY valid JSON. No explanation, no markdown, just JSON.

Rules:
- If "Item A substituted with Item B", only extract Item B. Add "Substituted from Item A" to notes.
- Convert dates to YYYY-MM-DD format.
- Use "Total paid" for the order total (after discounts/vouchers).
- Categories: "Fruit & Veg", "Dairy", "Bakery", "Pantry", "Household", "Meat & Fish", "Drinks", "Frozen", "Other".`;

    const userPrompt = `Parse this receipt into JSON with this format:
{"date":"YYYY-MM-DD","store":"Store name","total":0.00,"items":[{"name":"Item","quantity":"1x","category":"Category","price":0.00,"notes":""}]}

Receipt:
${textInput}`;

    const response = await fetch(KOBOLDCPP_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: "koboldcpp",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        max_tokens: 4000,
        temperature: 0.3,
        top_p: 0.9,
      })
    });

    if (!response.ok) {
      throw new Error(`Koboldcpp API error: ${response.statusText}`);
    }

    const data = await response.json();
    const generatedText = data.choices?.[0]?.message?.content || "";

    // Extract JSON from response, handling potential truncation
    let jsonText = generatedText.trim();
    const jsonMatch = jsonText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      jsonText = jsonMatch[0];
    }

    let result;
    try {
      result = JSON.parse(jsonText);
    } catch {
      // If JSON is truncated (finish_reason: length), try to repair it
      console.warn("JSON truncated, attempting repair...");
      // Find the last complete item by looking for the last complete object in items array
      const lastCompleteItem = jsonText.lastIndexOf('}');
      if (lastCompleteItem > 0) {
        const repaired = jsonText.substring(0, lastCompleteItem + 1) + ']}';
        try {
          result = JSON.parse(repaired);
          console.log(`Repaired truncated JSON - recovered ${result.items?.length || 0} items`);
        } catch {
          throw new Error("Failed to parse or repair Koboldcpp response");
        }
      } else {
        throw new Error("Failed to parse Koboldcpp response as JSON");
      }
    }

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
