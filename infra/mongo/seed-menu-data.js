// MITAOE Food Delivery Platform - MongoDB Seed Data
// Collections: restaurants (denormalized), menu_documents

db.createCollection("restaurants", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["restId", "name", "cuisine"],
      properties: {
        _id: { bsonType: "objectId" },
        restId: { bsonType: "string", description: "UUID from PostgreSQL" },
        name: { bsonType: "string" },
        cuisine: { bsonType: "string" },
        lat: { bsonType: "double" },
        lng: { bsonType: "double" },
        avgRating: { bsonType: "double" },
        prepTimeMins: { bsonType: "int" },
        isActive: { bsonType: "bool" },
        tags: { bsonType: "array", items: { bsonType: "string" } }
      }
    }
  }
});

db.createCollection("menu_documents", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["itemId", "restId", "name", "price"],
      properties: {
        _id: { bsonType: "objectId" },
        itemId: { bsonType: "string", description: "UUID from PostgreSQL" },
        restId: { bsonType: "string" },
        name: { bsonType: "string" },
        description: { bsonType: "string" },
        price: { bsonType: "double" },
        category: { bsonType: "string" },
        isVeg: { bsonType: "bool" },
        inStock: { bsonType: "bool" },
        imageUrl: { bsonType: "string" },
        searchTags: { bsonType: "array", items: { bsonType: "string" } }
      }
    }
  }
});

// Insert Restaurants
db.restaurants.insertMany([
  {
    restId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb",
    name: "Sahyadri Spice & Thali",
    cuisine: "Maharashtrian",
    lat: 18.6800,
    lng: 73.8900,
    avgRating: 4.6,
    prepTimeMins: 25,
    isActive: true,
    tags: ["Traditional", "Vegetarian", "Pune Specialty", "Home Delivery"]
  },
  {
    restId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbc",
    name: "Pizza Parlor Express",
    cuisine: "Italian",
    lat: 18.5700,
    lng: 73.9200,
    avgRating: 4.3,
    prepTimeMins: 30,
    isActive: true,
    tags: ["Pizza", "Cheese", "Vegan Options", "Quick Delivery"]
  },
  {
    restId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbd",
    name: "North Indian Kitchen",
    cuisine: "North Indian",
    lat: 18.5900,
    lng: 73.8900,
    avgRating: 4.5,
    prepTimeMins: 28,
    isActive: true,
    tags: ["Butter Chicken", "Paneer", "Naan", "Spicy"]
  },
  {
    restId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbe",
    name: "Kerala Spice House",
    cuisine: "South Indian",
    lat: 18.6700,
    lng: 73.8800,
    avgRating: 4.4,
    prepTimeMins: 20,
    isActive: true,
    tags: ["Coconut", "Seafood", "Dosa", "Authentic"]
  }
]);

// Insert Menu Items
db.menu_documents.insertMany([
  // Sahyadri Spice & Thali
  {
    itemId: "cccccccc-cccc-cccc-cccc-cccccccccccc",
    restId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb",
    name: "Pithla Bhakri",
    description: "Traditional gram flour curry with crispy bhakri bread",
    price: 180,
    category: "Main Course",
    isVeg: true,
    inStock: true,
    imageUrl: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400",
    searchTags: ["pithla", "bhakri", "gram flour", "maharashtrian", "veg"]
  },
  {
    itemId: "cccccccc-cccc-cccc-cccc-cccccccccccd",
    restId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb",
    name: "Kolhapuri Chicken",
    description: "Spicy chicken curry in Kolhapuri style",
    price: 320,
    category: "Main Course",
    isVeg: false,
    inStock: true,
    imageUrl: "https://images.unsplash.com/photo-1565557623814-dea706bda2cd?w=400",
    searchTags: ["kolhapuri", "chicken", "spicy", "non-veg", "maharashtrian"]
  },
  {
    itemId: "cccccccc-cccc-cccc-cccc-cccccccccce",
    restId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb",
    name: "Varan Bhaat",
    description: "Lentil soup with steamed rice",
    price: 150,
    category: "Main Course",
    isVeg: true,
    inStock: true,
    imageUrl: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400",
    searchTags: ["varan", "bhaat", "lentil", "rice", "light meal", "veg"]
  },
  {
    itemId: "cccccccc-cccc-cccc-cccc-ccccccccccf",
    restId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb",
    name: "Puran Poli",
    description: "Sweet flatbread with lentil filling",
    price: 120,
    category: "Dessert",
    isVeg: true,
    inStock: true,
    imageUrl: "https://images.unsplash.com/photo-1626073275301-de0e2ee9c5b1?w=400",
    searchTags: ["puran", "poli", "sweet", "flatbread", "dessert", "veg"]
  },

  // Pizza Parlor Express
  {
    itemId: "dddddddd-dddd-dddd-dddd-dddddddddddd",
    restId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbc",
    name: "Margherita Pizza",
    description: "Classic tomato, mozzarella, and basil",
    price: 350,
    category: "Pizza",
    isVeg: true,
    inStock: true,
    imageUrl: "https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?w=400",
    searchTags: ["margherita", "pizza", "cheese", "veg", "italian"]
  },
  {
    itemId: "dddddddd-dddd-dddd-dddd-dddddddddde",
    restId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbc",
    name: "Pepperoni Delight",
    description: "Loaded with pepperoni and cheese",
    price: 450,
    category: "Pizza",
    isVeg: false,
    inStock: true,
    imageUrl: "https://images.unsplash.com/photo-1628840042765-356cda07f4ee?w=400",
    searchTags: ["pepperoni", "pizza", "cheese", "non-veg", "italian"]
  },
  {
    itemId: "dddddddd-dddd-dddd-dddd-ddddddddddf",
    restId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbc",
    name: "Garlic Bread (6pc)",
    description: "Crispy bread with garlic butter",
    price: 180,
    category: "Starter",
    isVeg: true,
    inStock: true,
    imageUrl: "https://images.unsplash.com/photo-1541519227354-08fa5d50c44d?w=400",
    searchTags: ["garlic bread", "starter", "bread", "veg"]
  },
  {
    itemId: "dddddddd-dddd-dddd-dddd-ddddddddde0",
    restId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbc",
    name: "Coke 300ml",
    description: "Cold carbonated beverage",
    price: 50,
    category: "Beverage",
    isVeg: true,
    inStock: true,
    imageUrl: "https://images.unsplash.com/photo-1554866585-d7caa3dab89d?w=400",
    searchTags: ["coke", "drink", "beverage", "soda", "cold drink"]
  },

  // North Indian Kitchen
  {
    itemId: "eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee",
    restId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbd",
    name: "Butter Chicken",
    description: "Chicken in creamy tomato butter sauce",
    price: 380,
    category: "Main Course",
    isVeg: false,
    inStock: true,
    imageUrl: "https://images.unsplash.com/photo-1585937421612-70a19fb6b537?w=400",
    searchTags: ["butter chicken", "chicken", "gravy", "creamy", "non-veg", "north indian"]
  },
  {
    itemId: "eeeeeeee-eeee-eeee-eeee-eeeeeeeeeef",
    restId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbd",
    name: "Paneer Tikka Masala",
    description: "Cottage cheese in aromatic tomato gravy",
    price: 320,
    category: "Main Course",
    isVeg: true,
    inStock: true,
    imageUrl: "https://images.unsplash.com/photo-1625864267067-cb2a97d79bb8?w=400",
    searchTags: ["paneer", "tikka", "masala", "cottage cheese", "veg", "north indian"]
  },
  {
    itemId: "eeeeeeee-eeee-eeee-eeee-eeeeeeeeef0",
    restId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbd",
    name: "Naan (3pc)",
    description: "Traditional Indian flatbread",
    price: 120,
    category: "Bread",
    isVeg: true,
    inStock: true,
    imageUrl: "https://images.unsplash.com/photo-1626209551319-20af3c3faea5?w=400",
    searchTags: ["naan", "bread", "flatbread", "veg"]
  },
  {
    itemId: "eeeeeeee-eeee-eeee-eeee-eeeeeeeeef1",
    restId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbd",
    name: "Gulab Jamun",
    description: "Soft milk solids in sugar syrup",
    price: 100,
    category: "Dessert",
    isVeg: true,
    inStock: true,
    imageUrl: "https://images.unsplash.com/photo-1555939594-58d7cb561424?w=400",
    searchTags: ["gulab jamun", "dessert", "sweet", "milk", "veg"]
  },

  // Kerala Spice House
  {
    itemId: "ffffffff-ffff-ffff-ffff-ffffffffffff",
    restId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbe",
    name: "Fish Curry",
    description: "Spicy fish in coconut milk",
    price: 380,
    category: "Main Course",
    isVeg: false,
    inStock: true,
    imageUrl: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400",
    searchTags: ["fish", "curry", "seafood", "coconut", "spicy", "non-veg", "kerala"]
  },
  {
    itemId: "ffffffff-ffff-ffff-ffff-fffffffffffE",
    restId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbe",
    name: "Avial",
    description: "Mixed vegetables in coconut paste",
    price: 240,
    category: "Main Course",
    isVeg: true,
    inStock: true,
    imageUrl: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400",
    searchTags: ["avial", "vegetables", "coconut", "veg", "kerala"]
  },
  {
    itemId: "ffffffff-ffff-ffff-ffff-ffffffff00f",
    restId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbe",
    name: "Dosa",
    description: "Crispy rice and lentil crepe",
    price: 150,
    category: "Breakfast",
    isVeg: true,
    inStock: true,
    imageUrl: "https://images.unsplash.com/photo-1619246878856-1a7e62f1e7f9?w=400",
    searchTags: ["dosa", "breakfast", "crepe", "veg", "south indian"]
  },
  {
    itemId: "ffffffff-ffff-ffff-ffff-ffffffff00f1",
    restId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbe",
    name: "Payasam",
    description: "Traditional Kerala dessert with jaggery",
    price: 120,
    category: "Dessert",
    isVeg: true,
    inStock: true,
    imageUrl: "https://images.unsplash.com/photo-1555939594-58d7cb561424?w=400",
    searchTags: ["payasam", "dessert", "sweet", "jaggery", "veg", "kerala"]
  }
]);

// Create search indexes for Elasticsearch sync
db.menu_documents.createIndex({ "searchTags": 1 });
db.menu_documents.createIndex({ "name": "text", "description": "text", "searchTags": "text" });
db.restaurants.createIndex({ "tags": 1 });
db.restaurants.createIndex({ "name": "text", "cuisine": "text", "tags": "text" });

print("✓ MongoDB seed data inserted successfully!");
print("Collections: restaurants, menu_documents");
print("Sample search: db.menu_documents.find({ searchTags: 'butter chicken' })");
