import { Order } from "../types";

export const TEST_ORDERS: Order[] = [
  {
    id: "test-order-1",
    date: "2025-09-25",
    store: "Sainsbury's",
    total: 153.27,
    items: [
      { name: "Gorilla Black Tape", quantity: "1", category: "Household", price: 6.00, notes: "Substituted from Gorilla Superglue" },
      { name: "Sainsbury's Oriental Vegetable Stir Fry 300g", quantity: "1", category: "Fruit & Veg", price: 1.29, notes: "Substituted from Sweet & Crunchy" },
      { name: "Arla BOB Semi Skimmed Milk That Tastes Like Whole 2L", quantity: "2", category: "Dairy", price: 4.00 },
      { name: "BrewDog Shore Leave Amber Ale 4x440ml", quantity: "1", category: "Drinks", price: 4.75 },
      { name: "Cadbury Brunch Oats & Honey Wholegrain Cereal Bars", quantity: "2", category: "Bakery", price: 3.00 },
      { name: "Charlie Bigham's Thai Green Curry & Fragrant Rice 805g", quantity: "2", category: "Meat & Fish", price: 17.90 },
      { name: "Fussy Deodorant Refill Tropic Tonic 40g", quantity: "2", category: "Household", price: 10.00 },
      { name: "John Frieda Sheer Blonde Go Blonder Shampoo 250ml", quantity: "1", category: "Household", price: 4.65 },
      { name: "Lipton Lemon Ice Tea 6x330ml", quantity: "1", category: "Drinks", price: 4.00 },
      { name: "Sainsbury's 7% Fat Fresh British Turkey Mince 500g", quantity: "1", category: "Meat & Fish", price: 3.75 },
      { name: "Sainsbury's Authentic Greek Yogurt, Taste the Difference 500g", quantity: "1", category: "Dairy", price: 1.50 },
      { name: "Sainsbury's Baby Leaf Spinach 200g", quantity: "1", category: "Fruit & Veg", price: 3.50 },
      { name: "Sainsbury's Boston Butt Pork Shoulder Joint", quantity: "1", category: "Meat & Fish", price: 1.72 },
      { name: "Sainsbury's British Butter, Salted 250g", quantity: "2", category: "Dairy", price: 3.98 },
      { name: "Sainsbury's British Free Range Eggs Large x12", quantity: "1", category: "Dairy", price: 2.85 },
      { name: "Sainsbury's Carrots 1kg", quantity: "1", category: "Fruit & Veg", price: 0.69 },
      { name: "Sainsbury's Coleslaw, Taste the Difference 300g", quantity: "1", category: "Fruit & Veg", price: 1.38 },
      { name: "Sainsbury's Greek Feta Cubes In Brine 390g", quantity: "1", category: "Dairy", price: 2.75 },
      { name: "Sainsbury's Green Pepper", quantity: "2", category: "Fruit & Veg", price: 1.30 },
      { name: "Sainsburys British Pork Chipolata sausages 375g", quantity: "1", category: "Meat & Fish", price: 2.25 },
      { name: "Wilkinson Sword Intuition 2-in-1 Ultra Moisture Razor", quantity: "1", category: "Household", price: 6.80 }
    ]
  },
  {
    id: "test-order-2",
    date: "2025-10-07",
    store: "Sainsbury's",
    total: 185.95,
    items: [
      { name: "Always Ultra Sanitary Towels Day & Night Size 3", quantity: "1", category: "Household", price: 1.00, notes: "Substituted form Normal Size" },
      { name: "Coca-Cola Zero Sugar 10 x 330ml", quantity: "2", category: "Drinks", price: 7.00, notes: "Substituted from Caffeine Free" },
      { name: "Cookstown Unsmoked Prime Gammon Joint 1.8kg", quantity: "1", category: "Meat & Fish", price: 15.00 },
      { name: "Cravendale Filtered Fresh Semi Skimmed Milk 1L", quantity: "2", category: "Dairy", price: 2.80 },
      { name: "Deep Riverrock Sparkling Water 1.5L", quantity: "3", category: "Drinks", price: 3.75 },
      { name: "Dettol Antibacterial Large Multipurpose Cleaning Wipes", quantity: "1", category: "Household", price: 2.25 },
      { name: "itsu Hoisin Duck Gyoza Dinner Dumplings x12", quantity: "1", category: "Frozen", price: 3.25 },
      { name: "Knorr Stock Pots Red Wine 4x26g", quantity: "1", category: "Pantry", price: 1.50 },
      { name: "Nando's Perinaise Peri-Peri Mayonnaise Mild 465g", quantity: "1", category: "Pantry", price: 3.50 },
      { name: "Pepsi Max No Caffeine 8x330ml", quantity: "1", category: "Drinks", price: 3.50 },
      { name: "Sainsbury's Buttermilk British Chicken Mini Fillets 305g", quantity: "2", category: "Meat & Fish", price: 7.50 },
      { name: "Sainsbury's Chestnut Closed Cup Mushrooms 300g", quantity: "1", category: "Fruit & Veg", price: 1.29 },
      { name: "Sainsbury's Frites with Beef Dripping 300g", quantity: "1", category: "Frozen", price: 2.40 },
      { name: "Sainsbury's Golden Yolk Free Range British Eggs x6", quantity: "2", category: "Dairy", price: 4.34 },
      { name: "Sainsbury’s House Malbec Red Wine 75cl", quantity: "1", category: "Drinks", price: 4.79 },
      { name: "Sainsbury's Mixed Peppers, SO Organic x3", quantity: "1", category: "Fruit & Veg", price: 2.30 },
      { name: "Sainsbury's Peshwari Naan, Taste the Difference x2", quantity: "1", category: "Bakery", price: 1.80 },
      { name: "Sainsbury's Shepherd's Pie, Taste the Difference 800g", quantity: "1", category: "Meat & Fish", price: 5.62 },
      { name: "Sainsbury's Vittoria Cherry Vine Tomatoes 250g", quantity: "2", category: "Fruit & Veg", price: 3.38 },
      { name: "Wagamama Firecracker Mayo 265ml", quantity: "1", category: "Pantry", price: 1.75 }
    ]
  }
];