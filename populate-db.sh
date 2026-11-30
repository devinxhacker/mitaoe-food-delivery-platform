#!/bin/bash

# MITAOE Food Delivery Platform - Database Seed Script v2
echo "🗄️  MITAOE Food Delivery - Database Population"
echo "=============================================="
echo

# Verify services
if ! docker compose ps | grep -q "postgres.*healthy"; then
    echo "❌ PostgreSQL not healthy"
    exit 1
fi

echo "✅ Services running"
echo

# ==================== POPULATE POSTGRESQL ====================
echo "📊 Populating PostgreSQL..."

docker exec -i food-postgres-postgis psql -U foodadmin -d food_delivery_db <<'EOSQL'

-- Clean up existing data
TRUNCATE TABLE users CASCADE;
TRUNCATE TABLE addresses CASCADE;
TRUNCATE TABLE customers CASCADE;
TRUNCATE TABLE delivery_partners CASCADE;
TRUNCATE TABLE restaurants CASCADE;
TRUNCATE TABLE review CASCADE;

-- ==================== USERS ====================
INSERT INTO users (user_id, name, email, phone, password_hash, role, created_at) VALUES
-- Customers
('11111111-1111-1111-1111-111111111111', 'Kiran Nandi', 'kiran@mitaoe.ac.in', '+919876543210', '$2a$10$nXiBJ06YRlo5dun3Fjk95OIFUmQrznN8xydX0Av2WZo4bKYB1DzwG', 'CUSTOMER', NOW()),
('11111111-1111-1111-1111-111111111112', 'Anjali Sharma', 'anjali.sharma@gmail.com', '+918765432109', '$2a$10$nXiBJ06YRlo5dun3Fjk95OIFUmQrznN8xydX0Av2WZo4bKYB1DzwG', 'CUSTOMER', NOW()),
('11111111-1111-1111-1111-111111111113', 'Rahul Verma', 'rahul.v@gmail.com', '+917654321098', '$2a$10$nXiBJ06YRlo5dun3Fjk95OIFUmQrznN8xydX0Av2WZo4bKYB1DzwG', 'CUSTOMER', NOW()),
('11111111-1111-1111-1111-111111111114', 'Priya Patel', 'priya.p@hotmail.com', '+916543210987', '$2a$10$nXiBJ06YRlo5dun3Fjk95OIFUmQrznN8xydX0Av2WZo4bKYB1DzwG', 'CUSTOMER', NOW()),
('11111111-1111-1111-1111-111111111115', 'Amit Singh', 'amit.singh@gmail.com', '+915432109876', '$2a$10$nXiBJ06YRlo5dun3Fjk95OIFUmQrznN8xydX0Av2WZo4bKYB1DzwG', 'CUSTOMER', NOW()),
-- Restaurant Owners
('22222222-2222-2222-2222-222222222222', 'Ashok Desai', 'owner@mitaoe.ac.in', '+919123456780', '$2a$10$nXiBJ06YRlo5dun3Fjk95OIFUmQrznN8xydX0Av2WZo4bKYB1DzwG', 'RESTAURANT_OWNER', NOW()),
('22222222-2222-2222-2222-222222222223', 'Meera Joshi', 'meera@pizzaparlor.in', '+919012345678', '$2a$10$nXiBJ06YRlo5dun3Fjk95OIFUmQrznN8xydX0Av2WZo4bKYB1DzwG', 'RESTAURANT_OWNER', NOW()),
('22222222-2222-2222-2222-222222222224', 'Vikram Singh', 'vikram@northindian.co', '+918901234567', '$2a$10$nXiBJ06YRlo5dun3Fjk95OIFUmQrznN8xydX0Av2WZo4bKYB1DzwG', 'RESTAURANT_OWNER', NOW()),
('22222222-2222-2222-2222-222222222225', 'Deepa Nair', 'deepa@keralaspice.in', '+918890123456', '$2a$10$nXiBJ06YRlo5dun3Fjk95OIFUmQrznN8xydX0Av2WZo4bKYB1DzwG', 'RESTAURANT_OWNER', NOW()),
-- Delivery Partners
('33333333-3333-3333-3333-333333333333', 'Uday Sapate', 'rider@mitaoe.ac.in', '+919999988888', '$2a$10$nXiBJ06YRlo5dun3Fjk95OIFUmQrznN8xydX0Av2WZo4bKYB1DzwG', 'DELIVERY_PARTNER', NOW()),
('33333333-3333-3333-3333-333333333334', 'Priya Jadhav', 'priya.jadhav@delivery.com', '+919999977777', '$2a$10$nXiBJ06YRlo5dun3Fjk95OIFUmQrznN8xydX0Av2WZo4bKYB1DzwG', 'DELIVERY_PARTNER', NOW()),
('33333333-3333-3333-3333-333333333335', 'Rohit Kumar', 'rohit.kumar@delivery.com', '+919999966666', '$2a$10$nXiBJ06YRlo5dun3Fjk95OIFUmQrznN8xydX0Av2WZo4bKYB1DzwG', 'DELIVERY_PARTNER', NOW()),
-- Admin
('44444444-4444-4444-4444-444444444444', 'Anushka Jadhav', 'admin@mitaoe.ac.in', '+911800001234', '$2a$10$nXiBJ06YRlo5dun3Fjk95OIFUmQrznN8xydX0Av2WZo4bKYB1DzwG', 'ADMIN', NOW());

-- ==================== CUSTOMERS ====================
INSERT INTO customers (customer_id, loyalty_points, preferred_cuisine, avg_spend_monthly) VALUES
('11111111-1111-1111-1111-111111111111', 2450, 'Maharashtrian', 15000),
('11111111-1111-1111-1111-111111111112', 1850, 'North Indian', 12500),
('11111111-1111-1111-1111-111111111113', 3200, 'Italian', 18000),
('11111111-1111-1111-1111-111111111114', 950, 'Chinese', 8000),
('11111111-1111-1111-1111-111111111115', 2100, 'Multi-Cuisine', 14000);

-- ==================== ADDRESSES ====================
INSERT INTO addresses (addr_id, customer_id, label, street, city, state, pincode, lat, lng, is_primary) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', 'MITAOE Campus', '19 Dr. Babasaheb Ambedkar Road', 'Pune', 'MH', '411001', 18.6765, 73.8929, true),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaab', '11111111-1111-1111-1111-111111111111', 'Home', 'Koregaon Park, Pune', 'Pune', 'MH', '411001', 18.5392, 73.8824, false),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaac', '11111111-1111-1111-1111-111111111112', 'Office', 'IT Park, Pune', 'Pune', 'MH', '411057', 18.5967, 73.9155, true),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaad', '11111111-1111-1111-1111-111111111113', 'Home', 'Viman Nagar, Pune', 'Pune', 'MH', '411014', 18.5699, 73.9253, true),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaae', '11111111-1111-1111-1111-111111111114', 'Home', 'Hinjewadi, Pune', 'Pune', 'MH', '411057', 18.5979, 73.8769, true);

-- ==================== RESTAURANT OWNERS ====================
INSERT INTO restaurant_owners (owner_id, aadhar_verified, bank_account_verified) VALUES
('22222222-2222-2222-2222-222222222222', true, true),
('22222222-2222-2222-2222-222222222223', true, true),
('22222222-2222-2222-2222-222222222224', true, true),
('22222222-2222-2222-2222-222222222225', true, true);

-- ==================== RESTAURANTS ====================
INSERT INTO restaurants (rest_id, owner_id, name, cuisine, lat, lng, avg_rating, prep_time_mins, is_open, fssai_verified) VALUES
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '22222222-2222-2222-2222-222222222222', 'Sahyadri Spice & Thali', 'Maharashtrian', 18.6800, 73.8900, 4.6, 25, true, true),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbc', '22222222-2222-2222-2222-222222222223', 'Pizza Parlor Express', 'Italian', 18.5700, 73.9200, 4.3, 30, true, true),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbd', '22222222-2222-2222-2222-222222222224', 'North Indian Kitchen', 'North Indian', 18.5900, 73.8900, 4.5, 28, true, true),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbe', '22222222-2222-2222-2222-222222222225', 'Kerala Spice House', 'South Indian', 18.6700, 73.8800, 4.4, 20, true, true);

-- ==================== DELIVERY PARTNERS ====================
INSERT INTO delivery_partners (partner_id, vehicle_type, vehicle_number, avg_rating, completed_deliveries) VALUES
('33333333-3333-3333-3333-333333333333', 'BIKE', 'MH-14-KL-4821', 4.7, 342),
('33333333-3333-3333-3333-333333333334', 'SCOOTER', 'MH-14-AB-1234', 4.5, 198),
('33333333-3333-3333-3333-333333333335', 'BIKE', 'MH-14-CD-5678', 4.6, 267);

-- ==================== ADMINS ====================
INSERT INTO admins (admin_id, permissions) VALUES
('44444444-4444-4444-4444-444444444444', 'FULL_ACCESS');

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_restaurants_owner_id ON restaurants(owner_id);
CREATE INDEX IF NOT EXISTS idx_addresses_customer_id ON addresses(customer_id);

SELECT '✅ PostgreSQL seed complete' as status;
EOSQL

echo "✅ PostgreSQL populated"
echo

# ==================== POPULATE MONGODB ====================
echo "📊 Populating MongoDB..."

docker exec -i food-mongodb mongosh food_menu_db <<'EOMONGO'

// Drop and recreate collections
db.restaurants.deleteMany({});
db.menu_items.deleteMany({});

// Insert restaurants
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
    tags: ["Traditional", "Vegetarian", "Pune"]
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
    tags: ["Pizza", "Cheese", "Fast"]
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
    tags: ["Butter Chicken", "Paneer", "Naan"]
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
    tags: ["Coconut", "Seafood", "Dosa"]
  }
]);

// Insert menu items
db.menu_items.insertMany([
  { itemId: "cccccccc-cccc-cccc-cccc-cccccccccccc", restId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb", name: "Pithla Bhakri", price: 180, isVeg: true, inStock: true, searchTags: ["pithla", "maharashtrian"] },
  { itemId: "cccccccc-cccc-cccc-cccc-cccccccccccd", restId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb", name: "Kolhapuri Chicken", price: 320, isVeg: false, inStock: true, searchTags: ["kolhapuri", "chicken"] },
  { itemId: "dddddddd-dddd-dddd-dddd-dddddddddddd", restId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbc", name: "Margherita Pizza", price: 350, isVeg: true, inStock: true, searchTags: ["margherita", "pizza"] },
  { itemId: "dddddddd-dddd-dddd-dddd-dddddddddde", restId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbc", name: "Pepperoni Delight", price: 450, isVeg: false, inStock: true, searchTags: ["pepperoni", "pizza"] },
  { itemId: "eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee", restId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbd", name: "Butter Chicken", price: 380, isVeg: false, inStock: true, searchTags: ["butter", "chicken"] },
  { itemId: "eeeeeeee-eeee-eeee-eeee-eeeeeeeeeef", restId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbd", name: "Paneer Tikka Masala", price: 320, isVeg: true, inStock: true, searchTags: ["paneer", "tikka"] },
  { itemId: "ffffffff-ffff-ffff-ffff-ffffffffffff", restId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbe", name: "Fish Curry", price: 380, isVeg: false, inStock: true, searchTags: ["fish", "curry"] },
  { itemId: "ffffffff-ffff-ffff-ffff-fffffffffffE", restId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbe", name: "Avial", price: 240, isVeg: true, inStock: true, searchTags: ["avial", "vegetables"] }
]);

// Create search indexes
db.menu_items.createIndex({ name: "text", searchTags: "text" });
db.restaurants.createIndex({ name: "text", cuisine: "text", tags: "text" });

print("✅ MongoDB seed complete!");
EOMONGO

echo "✅ MongoDB populated"
echo

echo "=============================================="
echo "✅ ALL DATABASES POPULATED!"
echo "=============================================="
echo
echo "Demo Credentials:"
echo "  Customer: kiran@mitaoe.ac.in / demo123"
echo "  Restaurant: owner@mitaoe.ac.in / demo123"
echo "  Driver: rider@mitaoe.ac.in / demo123"
echo "  Admin: admin@mitaoe.ac.in / demo123"
echo
echo "🚀 Open http://localhost:3000 to access the app!"
