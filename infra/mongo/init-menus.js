db = db.getSiblingDB('food_menu_db');

db.menu_items.insertMany([
  {
    _id: ObjectId("674a10000000000000000001"),
    restId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb",
    name: "Pune Special Pithla Bhakri Thali",
    description: "Authentic jowar bhakri, spicy zunka pithla, thecha, steamed rice, dal tadka & solkadhi.",
    category: "Main Course",
    price: NumberDecimal("180.00"),
    isVeg: true,
    inStock: true,
    imageUrl: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600",
    addons: [
      { name: "Extra Jowar Bhakri", price: NumberDecimal("30.00") },
      { name: "Masala Taak (Buttermilk)", price: NumberDecimal("25.00") }
    ]
  },
  {
    _id: ObjectId("674a10000000000000000002"),
    restId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb",
    name: "Kolhapuri Chicken Tambda Rassa Handi",
    description: "Fiery red spiced Kolhapuri chicken curry served with 2 butter rotis & jeera rice.",
    category: "Main Course",
    price: NumberDecimal("260.00"),
    isVeg: false,
    inStock: true,
    imageUrl: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=600",
    addons: [
      { name: "Extra Pandhra Rassa Bowl", price: NumberDecimal("45.00") },
      { name: "Garlic Naan", price: NumberDecimal("40.00") }
    ]
  },
  {
    _id: ObjectId("674a10000000000000000003"),
    restId: "cccccccc-cccc-cccc-cccc-cccccccccccc",
    name: "Paneer Tikka Makhani Sourdough Pizza (10\")",
    description: "Chargrilled cottage cheese, makhani drizzle, mozzarella & pickled onions on 48-hr sourdough.",
    category: "Pizzas",
    price: NumberDecimal("340.00"),
    isVeg: true,
    inStock: true,
    imageUrl: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600",
    addons: [
      { name: "Cheese Burst Crust", price: NumberDecimal("75.00") },
      { name: "Peri-Peri Dip", price: NumberDecimal("25.00") }
    ]
  }
]);
