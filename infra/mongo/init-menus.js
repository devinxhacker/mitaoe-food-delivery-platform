db = db.getSiblingDB('food_menu_db');

const menuItems = [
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
  },
  {
    _id: ObjectId("674a10000000000000000004"),
    restId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb",
    name: "Alandi Misal Pav",
    description: "Sprouted moth bean curry topped with farsan, onions, lemon and toasted pav.",
    category: "Breakfast",
    price: NumberDecimal("150.00"),
    isVeg: true,
    inStock: true,
    imageUrl: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600",
    addons: [{ name: "Extra Pav", price: NumberDecimal("25.00") }]
  },
  {
    _id: ObjectId("674a10000000000000000005"),
    restId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb",
    name: "Sabudana Khichdi",
    description: "Tapioca pearls tossed with roasted peanuts, potato, cumin and fresh coriander.",
    category: "Breakfast",
    price: NumberDecimal("135.00"),
    isVeg: true,
    inStock: true,
    imageUrl: "https://images.unsplash.com/photo-1547592180-85f173990554?w=600",
    addons: []
  },
  {
    _id: ObjectId("674a10000000000000000006"),
    restId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb",
    name: "Puran Poli with Ghee",
    description: "Two soft jaggery and chana dal flatbreads served with a spoon of ghee.",
    category: "Dessert",
    price: NumberDecimal("125.00"),
    isVeg: true,
    inStock: true,
    imageUrl: "https://images.unsplash.com/photo-1605197161470-5d6e0e49f164?w=600",
    addons: []
  },
  {
    _id: ObjectId("674a10000000000000000007"),
    restId: "cccccccc-cccc-cccc-cccc-cccccccccccc",
    name: "Classic Margherita Pizza",
    description: "Tomato sauce, mozzarella and basil on a crisp hand-stretched base.",
    category: "Pizzas",
    price: NumberDecimal("295.00"),
    isVeg: true,
    inStock: true,
    imageUrl: "https://images.unsplash.com/photo-1579751626657-72bc17010498?w=600",
    addons: [{ name: "Extra Mozzarella", price: NumberDecimal("55.00") }]
  },
  {
    _id: ObjectId("674a10000000000000000008"),
    restId: "cccccccc-cccc-cccc-cccc-cccccccccccc",
    name: "Roasted Veggie Pizza",
    description: "Roasted peppers, olives, sweet corn, onion and mozzarella.",
    category: "Pizzas",
    price: NumberDecimal("365.00"),
    isVeg: true,
    inStock: true,
    imageUrl: "https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=600",
    addons: []
  },
  {
    _id: ObjectId("674a10000000000000000009"),
    restId: "cccccccc-cccc-cccc-cccc-cccccccccccc",
    name: "Peri Peri Chicken Wings",
    description: "Six oven-roasted wings tossed in smoky peri peri sauce.",
    category: "Starters",
    price: NumberDecimal("285.00"),
    isVeg: false,
    inStock: true,
    imageUrl: "https://images.unsplash.com/photo-1527477396000-e27163b481c2?w=600",
    addons: []
  },
  {
    _id: ObjectId("674a10000000000000000010"),
    restId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbd",
    name: "Punjabi Butter Chicken",
    description: "Tandoori chicken simmered in a rich tomato, butter and cream gravy.",
    category: "Main Course",
    price: NumberDecimal("390.00"),
    isVeg: false,
    inStock: true,
    imageUrl: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=600",
    addons: [{ name: "Butter Naan", price: NumberDecimal("55.00") }]
  },
  {
    _id: ObjectId("674a10000000000000000011"),
    restId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbd",
    name: "Dal Makhani",
    description: "Slow-cooked black lentils finished with cream and a touch of butter.",
    category: "Main Course",
    price: NumberDecimal("260.00"),
    isVeg: true,
    inStock: true,
    imageUrl: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600",
    addons: []
  },
  {
    _id: ObjectId("674a10000000000000000012"),
    restId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbd",
    name: "Paneer Tikka Masala",
    description: "Charred paneer cubes in a spiced onion and tomato gravy.",
    category: "Main Course",
    price: NumberDecimal("310.00"),
    isVeg: true,
    inStock: true,
    imageUrl: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=600",
    addons: []
  },
  {
    _id: ObjectId("674a10000000000000000013"),
    restId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbe",
    name: "Kerala Fish Moilee",
    description: "Coastal fish curry with coconut milk, curry leaves and green chilli.",
    category: "Main Course",
    price: NumberDecimal("370.00"),
    isVeg: false,
    inStock: true,
    imageUrl: "https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?w=600",
    addons: []
  },
  {
    _id: ObjectId("674a10000000000000000014"),
    restId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbe",
    name: "Masala Dosa",
    description: "Crisp rice crepe filled with potato masala, served with sambar and chutney.",
    category: "Breakfast",
    price: NumberDecimal("175.00"),
    isVeg: true,
    inStock: true,
    imageUrl: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600",
    addons: [{ name: "Extra Sambar", price: NumberDecimal("30.00") }]
  },
  {
    _id: ObjectId("674a10000000000000000015"),
    restId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbe",
    name: "Appam and Vegetable Stew",
    description: "Soft fermented rice hoppers with vegetables in gently spiced coconut stew.",
    category: "Main Course",
    price: NumberDecimal("240.00"),
    isVeg: true,
    inStock: true,
    imageUrl: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600",
    addons: []
  },
  {
    _id: ObjectId("674a10000000000000000016"),
    restId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbe",
    name: "Mango Lassi",
    description: "Chilled yoghurt drink blended with ripe mango.",
    category: "Beverages",
    price: NumberDecimal("95.00"),
    isVeg: true,
    inStock: true,
    imageUrl: "https://images.unsplash.com/photo-1570197788417-0e82375c9371?w=600",
    addons: []
  }
];

menuItems.forEach((item) => {
  db.menu_items.updateOne({ _id: item._id }, { $setOnInsert: item }, { upsert: true });
});
