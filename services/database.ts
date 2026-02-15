
import Dexie, { Table } from 'dexie';
import { Order, Meal } from '../types';

export interface FavoriteItem {
  id?: number;
  name: string;
  addedAt: Date;
}

// Define the database schema
class SmartCartDatabase extends Dexie {
  orders!: Table<Order, string>; // string = id type
  favorites!: Table<FavoriteItem, number>;
  meals!: Table<Meal, string>;

  constructor() {
    super('SmartCartDB');

    // Define tables and indexes
    this.version(1).stores({
      orders: 'id, date, store, total',
      favorites: '++id, name',
      meals: 'id, name'
    });
  }
}

// Create database instance
export const db = new SmartCartDatabase();

// Helper functions for orders
export const getAllOrders = async (): Promise<Order[]> => {
  return db.orders.orderBy('date').reverse().toArray();
};

export const addOrder = async (order: Order): Promise<string> => {
  await db.orders.add(order);
  return order.id;
};

export const addOrders = async (orders: Order[]): Promise<void> => {
  await db.orders.bulkAdd(orders);
};

export const deleteOrder = async (id: string): Promise<void> => {
  await db.orders.delete(id);
};

export const clearAllOrders = async (): Promise<void> => {
  await db.orders.clear();
};

// Helper functions for favorites
export const getAllFavorites = async (): Promise<string[]> => {
  const favorites = await db.favorites.toArray();
  return favorites.map(f => f.name);
};

export const addFavorite = async (name: string): Promise<void> => {
  const existing = await db.favorites.where('name').equals(name).first();
  if (!existing) {
    await db.favorites.add({ name, addedAt: new Date() });
  }
};

export const removeFavorite = async (name: string): Promise<void> => {
  await db.favorites.where('name').equals(name).delete();
};

export const setFavorites = async (names: string[]): Promise<void> => {
  await db.favorites.clear();
  await db.favorites.bulkAdd(names.map(name => ({ name, addedAt: new Date() })));
};

// Helper functions for meals
export const getAllMeals = async (): Promise<Meal[]> => {
  return db.meals.toArray();
};

export const addMeal = async (meal: Meal): Promise<string> => {
  await db.meals.add(meal);
  return meal.id;
};

export const deleteMeal = async (id: string): Promise<void> => {
  await db.meals.delete(id);
};

export const setMeals = async (meals: Meal[]): Promise<void> => {
  await db.meals.clear();
  await db.meals.bulkAdd(meals);
};

// Clear all data from database
export const clearAllData = async (): Promise<void> => {
  await db.orders.clear();
  await db.favorites.clear();
  await db.meals.clear();
  console.log('Database cleared: all orders, favorites, and meals removed');
};

// Migration helper - import data from localStorage
export const migrateFromLocalStorage = async (): Promise<void> => {
  const migrationKey = 'sainsburys_db_migrated';

  // Check if already migrated
  if (localStorage.getItem(migrationKey)) {
    return;
  }

  try {
    // Migrate orders
    const savedOrders = localStorage.getItem('sainsburys_smart_cart_orders');
    if (savedOrders) {
      const orders: Order[] = JSON.parse(savedOrders);
      if (orders.length > 0) {
        await addOrders(orders);
        console.log(`Migrated ${orders.length} orders to database`);
      }
    }

    // Migrate favorites
    const savedFavorites = localStorage.getItem('sainsburys_smart_cart_favorites');
    if (savedFavorites) {
      const favorites: string[] = JSON.parse(savedFavorites);
      if (favorites.length > 0) {
        await setFavorites(favorites);
        console.log(`Migrated ${favorites.length} favorites to database`);
      }
    }

    // Migrate meals
    const savedMeals = localStorage.getItem('sainsburys_smart_cart_meals');
    if (savedMeals) {
      const meals: Meal[] = JSON.parse(savedMeals);
      if (meals.length > 0) {
        await setMeals(meals);
        console.log(`Migrated ${meals.length} meals to database`);
      }
    }

    // Mark migration as complete
    localStorage.setItem(migrationKey, 'true');
    console.log('Database migration complete');
  } catch (error) {
    console.error('Failed to migrate from localStorage:', error);
  }
};
