CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Actor Hierarchy (JOINED Inheritance - Slide 5)
CREATE TABLE IF NOT EXISTS users (
    user_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(120) NOT NULL,
    email VARCHAR(160) UNIQUE NOT NULL,
    phone VARCHAR(20) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(32) NOT NULL CHECK (role IN ('CUSTOMER', 'RESTAURANT_OWNER', 'DELIVERY_PARTNER', 'ADMIN')),
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS customers (
    user_id UUID PRIMARY KEY REFERENCES users(user_id) ON DELETE CASCADE,
    loyalty_pts INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS restaurant_owners (
    user_id UUID PRIMARY KEY REFERENCES users(user_id) ON DELETE CASCADE,
    fssai_id VARCHAR(32) NOT NULL,
    bank_id VARCHAR(64) NOT NULL
);

CREATE TABLE IF NOT EXISTS delivery_partners (
    user_id UUID PRIMARY KEY REFERENCES users(user_id) ON DELETE CASCADE,
    vehicle_no VARCHAR(24) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ONLINE',
    rating DOUBLE PRECISION NOT NULL DEFAULT 4.8,
    current_lat DOUBLE PRECISION,
    current_lng DOUBLE PRECISION
);

CREATE TABLE IF NOT EXISTS admins (
    user_id UUID PRIMARY KEY REFERENCES users(user_id) ON DELETE CASCADE,
    access_lvl INT NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS addresses (
    addr_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES customers(user_id) ON DELETE CASCADE,
    label VARCHAR(50) NOT NULL DEFAULT 'Home',
    full_address TEXT NOT NULL,
    lat DOUBLE PRECISION NOT NULL,
    lng DOUBLE PRECISION NOT NULL,
    pincode VARCHAR(10) NOT NULL
);

-- 2. Restaurants with PostGIS GIST Spatial Index (Slide 5 & Slide 7)
CREATE TABLE IF NOT EXISTS restaurants (
    rest_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    owner_id UUID NOT NULL REFERENCES restaurant_owners(user_id),
    name VARCHAR(160) NOT NULL,
    cuisine VARCHAR(80) NOT NULL,
    city_id VARCHAR(40) NOT NULL DEFAULT 'PUNE',
    address_text VARCHAR(255) NOT NULL,
    lat DOUBLE PRECISION NOT NULL,
    lng DOUBLE PRECISION NOT NULL,
    geo_point GEOMETRY(Point, 4326) NOT NULL,
    avg_rating DOUBLE PRECISION NOT NULL DEFAULT 4.5,
    prep_time_mins INT NOT NULL DEFAULT 25,
    is_open BOOLEAN NOT NULL DEFAULT TRUE,
    fssai_verified BOOLEAN NOT NULL DEFAULT TRUE
);
CREATE INDEX IF NOT EXISTS idx_restaurants_geo ON restaurants USING GIST (geo_point);

-- 3. Coupons
CREATE TABLE IF NOT EXISTS coupons (
    promo_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(32) UNIQUE NOT NULL,
    discount_pct DOUBLE PRECISION NOT NULL,
    max_discount NUMERIC(10, 2) NOT NULL,
    valid_until DATE NOT NULL
);

-- 4. Orders (Composite B-Tree index + Transparent Itemized Pricing - Slide 2, 5, 7)
CREATE TABLE IF NOT EXISTS orders (
    order_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cust_id UUID NOT NULL,
    rest_id UUID NOT NULL,
    addr_id UUID NOT NULL,
    status VARCHAR(24) NOT NULL,
    item_subtotal NUMERIC(10, 2) NOT NULL,
    delivery_fee NUMERIC(10, 2) NOT NULL,
    packaging_fee NUMERIC(10, 2) NOT NULL,
    platform_fee NUMERIC(10, 2) NOT NULL,
    tax_amount NUMERIC(10, 2) NOT NULL,
    discount_amount NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    total_amt NUMERIC(10, 2) NOT NULL,
    coupon_code VARCHAR(32),
    delivery_instructions VARCHAR(255),
    idempotency_key VARCHAR(100) UNIQUE NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_orders_cust_created ON orders (cust_id, created_at DESC);

CREATE TABLE IF NOT EXISTS order_items (
    order_item_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
    item_id VARCHAR(64) NOT NULL,
    item_name VARCHAR(160) NOT NULL,
    qty INT NOT NULL,
    price_snapshot NUMERIC(10, 2) NOT NULL
);

-- 5. Payments with Idempotency Key (Slide 5 & Slide 8)
CREATE TABLE IF NOT EXISTS payments (
    pay_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL UNIQUE,
    idempotency_key VARCHAR(100) UNIQUE NOT NULL,
    gateway VARCHAR(20) NOT NULL,
    gateway_txn_id VARCHAR(120),
    method VARCHAR(24) NOT NULL,
    amount NUMERIC(10, 2) NOT NULL,
    status VARCHAR(24) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 6. Deliveries with Optimistic Locking Version Column (Slide 5 & Slide 7)
CREATE TABLE IF NOT EXISTS deliveries (
    deliv_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL UNIQUE,
    partner_id UUID,
    pickup_lat DOUBLE PRECISION NOT NULL,
    pickup_lng DOUBLE PRECISION NOT NULL,
    drop_lat DOUBLE PRECISION NOT NULL,
    drop_lng DOUBLE PRECISION NOT NULL,
    current_lat DOUBLE PRECISION,
    current_lng DOUBLE PRECISION,
    eta_mins INT NOT NULL DEFAULT 25,
    status VARCHAR(24) NOT NULL,
    version BIGINT NOT NULL DEFAULT 0
);

-- 7. Reviews
CREATE TABLE IF NOT EXISTS reviews (
    review_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL UNIQUE,
    cust_id UUID NOT NULL,
    rest_id UUID NOT NULL,
    partner_id UUID,
    rest_rating INT NOT NULL CHECK (rest_rating BETWEEN 1 AND 5),
    driver_rating INT NOT NULL CHECK (driver_rating BETWEEN 1 AND 5),
    comment TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 8. Transactional Outbox & Idempotent Consumer Tracking (craveKart + Slide 5)
CREATE TABLE IF NOT EXISTS outbox_events (
    event_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    aggregate_id UUID NOT NULL,
    order_id UUID NOT NULL,
    topic VARCHAR(80) NOT NULL,
    payload JSONB NOT NULL,
    status VARCHAR(16) NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    sent_at TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_outbox_status ON outbox_events (status, created_at);

CREATE TABLE IF NOT EXISTS processed_events (
    event_id VARCHAR(120) PRIMARY KEY,
    consumer_group VARCHAR(80) NOT NULL,
    processed_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Seed Initial MITAOE Alandi / Pune Demo Data
INSERT INTO users (user_id, name, email, phone, password_hash, role) VALUES
  ('11111111-1111-1111-1111-111111111111', 'Kiran Nandi', 'kiran@mitaoe.ac.in', '+919876543210', '$2a$10$nXiBJ06YRlo5dun3Fjk95OIFUmQrznN8xydX0Av2WZo4bKYB1DzwG', 'CUSTOMER'),
  ('22222222-2222-2222-2222-222222222222', 'Pranav Walunj (Owner)', 'owner@mitaoe.ac.in', '+919876543211', '$2a$10$nXiBJ06YRlo5dun3Fjk95OIFUmQrznN8xydX0Av2WZo4bKYB1DzwG', 'RESTAURANT_OWNER'),
  ('33333333-3333-3333-3333-333333333333', 'Uday Sapate (Rider)', 'rider@mitaoe.ac.in', '+919876543212', '$2a$10$nXiBJ06YRlo5dun3Fjk95OIFUmQrznN8xydX0Av2WZo4bKYB1DzwG', 'DELIVERY_PARTNER'),
  ('44444444-4444-4444-4444-444444444444', 'Anushka Jadhav (Admin)', 'admin@mitaoe.ac.in', '+919876543213', '$2a$10$nXiBJ06YRlo5dun3Fjk95OIFUmQrznN8xydX0Av2WZo4bKYB1DzwG', 'ADMIN')
ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash;

INSERT INTO customers (user_id, loyalty_pts) VALUES ('11111111-1111-1111-1111-111111111111', 250) ON CONFLICT DO NOTHING;
INSERT INTO restaurant_owners (user_id, fssai_id, bank_id) VALUES ('22222222-2222-2222-2222-222222222222', 'FSSAI115260009182', 'HDFC0001234') ON CONFLICT DO NOTHING;
INSERT INTO delivery_partners (user_id, vehicle_no, status, rating, current_lat, current_lng) VALUES ('33333333-3333-3333-3333-333333333333', 'MH-14-KL-4821', 'ONLINE', 4.9, 18.6768, 73.8925) ON CONFLICT DO NOTHING;
INSERT INTO admins (user_id, access_lvl) VALUES ('44444444-4444-4444-4444-444444444444', 5) ON CONFLICT DO NOTHING;

INSERT INTO addresses (addr_id, user_id, label, full_address, lat, lng, pincode) VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', 'MITAOE Campus Hostel', 'MIT Academy of Engineering, Dehu Phata, Alandi, Pune', 18.6761, 73.8921, '412105'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaab', '11111111-1111-1111-1111-111111111111', 'Alandi Home', 'Alandi-Moshi Road, Alandi, Pune', 18.6770, 73.8950, '412105')
ON CONFLICT DO NOTHING;

INSERT INTO restaurants (rest_id, owner_id, name, cuisine, city_id, address_text, lat, lng, geo_point, avg_rating, prep_time_mins, is_open, fssai_verified) VALUES
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '22222222-2222-2222-2222-222222222222', 'Sahyadri Spice & Thali House', 'Maharashtrian, North Indian', 'PUNE', 'Alandi-Moshi Road, Alandi, Pune', 18.6775, 73.8938, ST_SetSRID(ST_MakePoint(73.8938, 18.6775), 4326), 4.7, 20, TRUE, TRUE),
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', '22222222-2222-2222-2222-222222222222', 'Deccan Crust Woodfired Pizzas', 'Italian, Fast Food', 'PUNE', 'Chikhali-Moshi Highway, Pune', 18.6690, 73.8480, ST_SetSRID(ST_MakePoint(73.8480, 18.6690), 4326), 4.5, 25, TRUE, TRUE),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbd', '22222222-2222-2222-2222-222222222222', 'North Indian Kitchen', 'North Indian', 'PUNE', 'Alandi-Moshi Road, Alandi, Pune', 18.6800, 73.8870, ST_SetSRID(ST_MakePoint(73.8870, 18.6800), 4326), 4.6, 28, TRUE, FALSE),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbe', '22222222-2222-2222-2222-222222222222', 'Kerala Spice House', 'South Indian, Seafood', 'PUNE', 'Dehu Phata, Alandi, Pune', 18.6730, 73.9000, ST_SetSRID(ST_MakePoint(73.9000, 18.6730), 4326), 4.5, 24, TRUE, TRUE)
ON CONFLICT DO NOTHING;

INSERT INTO coupons (code, discount_pct, max_discount, valid_until) VALUES
  ('MITAOE20', 20.0, 100.00, '2027-12-31'),
  ('FIRST50', 50.0, 120.00, '2027-12-31'),
  ('ALANDI10', 10.0, 80.00, '2027-12-31'),
  ('PUNE25', 25.0, 150.00, '2027-12-31')
ON CONFLICT DO NOTHING;
