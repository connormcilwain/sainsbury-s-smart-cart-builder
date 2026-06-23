
import { Order, ShoppingItem } from "../types";
import * as geminiService from "./gemini";
import * as claudeService from "./claude";
import * as koboldcppService from "./koboldcpp";
import { isPDFExtractorAvailable } from "./pdfExtractor";

export type AIProvider = 'gemini' | 'claude' | 'koboldcpp';

// Get current provider from localStorage or default to gemini
export const getCurrentProvider = (): AIProvider => {
  const stored = localStorage.getItem('sainsburys_ai_provider');
  return (stored as AIProvider) || 'gemini';
};

// Set the current provider
export const setCurrentProvider = (provider: AIProvider): void => {
  localStorage.setItem('sainsburys_ai_provider', provider);
};

// Get/set whether to use local model for receipt parsing
export const getUseLocalForParsing = (): boolean => {
  const stored = localStorage.getItem('sainsburys_use_local_parsing');
  return stored === 'true';
};

export const setUseLocalForParsing = (enabled: boolean): void => {
  localStorage.setItem('sainsburys_use_local_parsing', enabled.toString());
};

// Get the appropriate service based on current provider
const getService = () => {
  const provider = getCurrentProvider();
  if (provider === 'claude') return claudeService;
  if (provider === 'koboldcpp') return koboldcppService;
  return geminiService;
};

interface InputData {
  mimeType: string;
  data: string;
}

export const parseReceipt = async (input: string | InputData): Promise<Order> => {
  // Check if we should use local model for parsing (hybrid mode)
  const useLocalForParsing = getUseLocalForParsing();

  if (useLocalForParsing) {
    // Koboldcpp requires the local PDF server for PDF files — check it's reachable first
    const isPDF = typeof input !== 'string' && input.mimeType.includes('pdf');
    if (isPDF && !(await isPDFExtractorAvailable())) {
      console.warn("Hybrid mode enabled but PDF extractor server is unavailable — falling back to selected provider.");
      const service = getService();
      return service.parseReceipt(input);
    }
    // Use Koboldcpp for parsing regardless of main provider
    return koboldcppService.parseReceipt(input);
  }

  // Use the main provider
  const service = getService();
  return service.parseReceipt(input);
};

export const generateSmartList = async (history: Order[], userPrompt: string, budget: number): Promise<Order> => {
  const service = getService();
  return service.generateSmartList(history, userPrompt, budget);
};

export const updateSmartList = async (currentOrder: Order, adjustmentPrompt: string): Promise<Order> => {
  const service = getService();
  return service.updateSmartList(currentOrder, adjustmentPrompt);
};

export const generateMealIngredients = async (mealName: string): Promise<ShoppingItem[]> => {
  const service = getService();
  return service.generateMealIngredients(mealName);
};
