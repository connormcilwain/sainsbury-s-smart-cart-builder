
export interface ShoppingItem {
  name: string;
  quantity: string;
  category: string;
  notes?: string;
  price?: number; // Estimated or extracted price
  swappedFrom?: string; // If this was a smart swap, what was the original item?
  reason?: string; // Why was this item chosen/swapped?
}

export interface Order {
  id: string;
  date: string; // ISO date string
  store: string;
  total: number;
  items: ShoppingItem[];
}

export interface Meal {
  id: string;
  name: string;
  ingredients: ShoppingItem[];
}

export enum AppStatus {
  IDLE = 'IDLE',
  PROCESSING = 'PROCESSING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}

export interface AnalysisResult {
  order: Order;
}
