--liquibase formatted sql

--changeset marketplace:001-tables
-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(255) PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255),
  display_name VARCHAR(255),
  role VARCHAR(50) DEFAULT 'customer',
  photo_url TEXT,
  phone VARCHAR(50),
  shops JSONB DEFAULT '[]'::jsonb,
  addresses JSONB DEFAULT '[]'::jsonb,
  bank_details JSONB DEFAULT '{}'::jsonb,
  farm_subscription JSONB DEFAULT '{}'::jsonb,
  permissions JSONB DEFAULT NULL,
  email_verified BOOLEAN DEFAULT false,
  phone_verified BOOLEAN DEFAULT false,
  verification_state JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Categories Table
CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) UNIQUE NOT NULL,
  image TEXT NOT NULL
);

-- 3. Products Table
CREATE TABLE IF NOT EXISTS products (
  id VARCHAR(255) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  price NUMERIC(10, 2) NOT NULL,
  mrp NUMERIC(10, 2),
  unit VARCHAR(50) DEFAULT 'kg',
  stock_quantity INTEGER DEFAULT 100,
  initial_stock INTEGER DEFAULT 100,
  category VARCHAR(255) NOT NULL,
  sub_category VARCHAR(255) DEFAULT '',
  image TEXT,
  vendor VARCHAR(255) DEFAULT 'Local Vendor',
  vendor_id VARCHAR(255),
  vendor_phone VARCHAR(50),
  shop_location VARCHAR(255),
  rating NUMERIC(3, 2) DEFAULT 5.0,
  is_deliverable BOOLEAN DEFAULT true,
  fulfillment_type VARCHAR(50) DEFAULT 'deliverable',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Carts Table
CREATE TABLE IF NOT EXISTS carts (
  user_id VARCHAR(255) PRIMARY KEY,
  items JSONB DEFAULT '[]'::jsonb,
  address TEXT DEFAULT '',
  delivery_coords JSONB DEFAULT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Orders Table
CREATE TABLE IF NOT EXISTS orders (
  order_id VARCHAR(255) PRIMARY KEY,
  customer_id VARCHAR(255) NOT NULL,
  customer_name VARCHAR(255),
  customer_email VARCHAR(255),
  customer_phone VARCHAR(50),
  vendor_phone VARCHAR(50),
  items JSONB DEFAULT '[]'::jsonb,
  total NUMERIC(10, 2) NOT NULL,
  address TEXT,
  payment_method VARCHAR(100) DEFAULT 'Cash on Delivery',
  payment_status VARCHAR(50) DEFAULT 'pending',
  payment_details JSONB DEFAULT '{}'::jsonb,
  status VARCHAR(50) DEFAULT 'pending',
  delivery_status VARCHAR(50),
  delivery_boy_id VARCHAR(255),
  delivery_boy_name VARCHAR(255),
  delivery_boy_phone VARCHAR(50),
  delivery_boy_location JSONB DEFAULT '{}'::jsonb,
  vendor_coords JSONB DEFAULT NULL,
  delivery_coords JSONB DEFAULT NULL,
  rider_earning NUMERIC(10, 2) DEFAULT NULL,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. Notifications Table
CREATE TABLE IF NOT EXISTS notifications (
  id VARCHAR(255) PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(50) DEFAULT 'info',
  read BOOLEAN DEFAULT false,
  link VARCHAR(255) DEFAULT '/profile',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. Farms Table
CREATE TABLE IF NOT EXISTS farms (
  id VARCHAR(255) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  farm_name VARCHAR(255),
  location TEXT NOT NULL,
  owner_id VARCHAR(255),
  vendor_id VARCHAR(255),
  vendor_name VARCHAR(255),
  vendor_email VARCHAR(255),
  image TEXT,
  description TEXT,
  cost_per_person NUMERIC(10, 2) DEFAULT 0,
  price_per_person NUMERIC(10, 2) DEFAULT 0,
  cost_type VARCHAR(50) DEFAULT 'free',
  accommodation_price NUMERIC(10, 2) DEFAULT 0,
  accommodations JSONB DEFAULT '[]'::jsonb,
  crops JSONB DEFAULT '[]'::jsonb,
  fruits JSONB DEFAULT '[]'::jsonb,
  livestock JSONB DEFAULT '[]'::jsonb,
  kids_activities JSONB DEFAULT '[]'::jsonb,
  farm_products JSONB DEFAULT '[]'::jsonb,
  stay_list JSONB DEFAULT '[]'::jsonb,
  activities JSONB DEFAULT '[]'::jsonb,
  crop_photos JSONB DEFAULT '[]'::jsonb,
  livestock_photos JSONB DEFAULT '[]'::jsonb,
  kids_photos JSONB DEFAULT '[]'::jsonb,
  accommodation_photos JSONB DEFAULT '[]'::jsonb,
  gallery JSONB DEFAULT '[]'::jsonb,
  social_links JSONB DEFAULT '{}'::jsonb,
  visit_days VARCHAR(255) DEFAULT 'Weekends Only',
  visit_timings VARCHAR(255) DEFAULT 'Morning 9AM – 6PM',
  rating NUMERIC(3, 2) DEFAULT 4.8,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. Farm Bookings Table
CREATE TABLE IF NOT EXISTS farm_bookings (
  id VARCHAR(255) PRIMARY KEY,
  farm_id VARCHAR(255) NOT NULL,
  user_id VARCHAR(255) NOT NULL,
  user_name VARCHAR(255),
  user_email VARCHAR(255),
  user_phone VARCHAR(50),
  visit_date VARCHAR(100),
  guests INTEGER DEFAULT 1,
  total_price NUMERIC(10, 2) DEFAULT 0,
  status VARCHAR(50) DEFAULT 'confirmed',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 9. Farm Reviews Table
CREATE TABLE IF NOT EXISTS farm_reviews (
  id VARCHAR(255) PRIMARY KEY,
  farm_id VARCHAR(255) NOT NULL,
  user_id VARCHAR(255) NOT NULL,
  user_name VARCHAR(255),
  rating NUMERIC(3, 2) DEFAULT 5.0,
  comment TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 10. Home Content Table
CREATE TABLE IF NOT EXISTS home_content (
  id VARCHAR(50) PRIMARY KEY DEFAULT 'default',
  content JSONB DEFAULT '{}'::jsonb,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 11. Shops Table
CREATE TABLE IF NOT EXISTS shops (
  id VARCHAR(255) PRIMARY KEY,
  vendor_id VARCHAR(255),
  shop_name VARCHAR(255) NOT NULL,
  location TEXT,
  gst_number VARCHAR(100),
  image TEXT,
  banner TEXT,
  bank_details JSONB DEFAULT '{}'::jsonb,
  social_links JSONB DEFAULT '{}'::jsonb,
  lat DOUBLE PRECISION,
  lng DOUBLE PRECISION,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 12. Farm Subscriptions Table (Vendor Agritourism Listing Plans: 1 Mo, 3 Mos, 6 Mos)
CREATE TABLE IF NOT EXISTS farm_subscriptions (
  id VARCHAR(255) PRIMARY KEY,
  vendor_id VARCHAR(255) NOT NULL,
  vendor_email VARCHAR(255),
  vendor_name VARCHAR(255),
  plan_id VARCHAR(50) NOT NULL,
  plan_name VARCHAR(100) NOT NULL,
  duration_months INTEGER NOT NULL,
  days INTEGER NOT NULL,
  amount NUMERIC(10, 2) NOT NULL,
  start_date TIMESTAMP WITH TIME ZONE NOT NULL,
  end_date TIMESTAMP WITH TIME ZONE NOT NULL,
  status VARCHAR(50) DEFAULT 'active',
  payment_method VARCHAR(100) DEFAULT 'Direct Bank / Paystack',
  payment_reference VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 13. Vendor Payouts & Commission Ledger Table
CREATE TABLE IF NOT EXISTS vendor_payouts (
  id VARCHAR(255) PRIMARY KEY,
  order_id VARCHAR(255),
  vendor_id VARCHAR(255) NOT NULL,
  vendor_name VARCHAR(255),
  vendor_email VARCHAR(255),
  order_amount NUMERIC(10, 2) NOT NULL,
  commission_rate NUMERIC(5, 2) DEFAULT 10.00,
  commission_amount NUMERIC(10, 2) NOT NULL,
  payout_amount NUMERIC(10, 2) NOT NULL,
  payment_method VARCHAR(100) DEFAULT 'Paystack',
  bank_details JSONB DEFAULT '{}'::jsonb,
  payout_status VARCHAR(50) DEFAULT 'pending',
  payout_reference VARCHAR(255),
  disbursed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 14. Platform Settings Table
CREATE TABLE IF NOT EXISTS platform_settings (
  key VARCHAR(100) PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

--changeset marketplace:001-columns
--comment Columns added to the tables over time, and some the earlier API used but never created.
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS farm_subscription JSONB DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS permissions JSONB,
  ADD COLUMN IF NOT EXISTS email_verified BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS phone_verified BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS verification_state JSONB DEFAULT '{}'::jsonb;

ALTER TABLE shops
  ADD COLUMN IF NOT EXISTS lat DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS lng DOUBLE PRECISION;

ALTER TABLE carts
  ADD COLUMN IF NOT EXISTS delivery_coords JSONB;

ALTER TABLE farms
  ADD COLUMN IF NOT EXISTS is_published BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS farm_name VARCHAR(255),
  ADD COLUMN IF NOT EXISTS vendor_id VARCHAR(255),
  ADD COLUMN IF NOT EXISTS vendor_name VARCHAR(255),
  ADD COLUMN IF NOT EXISTS vendor_email VARCHAR(255),
  ADD COLUMN IF NOT EXISTS cost_per_person NUMERIC(10, 2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS cost_type VARCHAR(50) DEFAULT 'free',
  ADD COLUMN IF NOT EXISTS accommodation_price NUMERIC(10, 2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS accommodations JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS crops JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS fruits JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS livestock JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS kids_activities JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS farm_products JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS stay_list JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS social_links JSONB DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS visit_days VARCHAR(255) DEFAULT 'Weekends Only',
  ADD COLUMN IF NOT EXISTS visit_timings VARCHAR(255) DEFAULT 'Morning 9AM – 6PM',
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  ADD COLUMN IF NOT EXISTS amenities JSONB DEFAULT '[]'::jsonb;

ALTER TABLE products
  ADD COLUMN IF NOT EXISTS stock_quantity INTEGER DEFAULT 100,
  ADD COLUMN IF NOT EXISTS initial_stock INTEGER DEFAULT 100,
  ADD COLUMN IF NOT EXISTS description TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS vendor_email VARCHAR(255),
  ADD COLUMN IF NOT EXISTS details JSONB DEFAULT '{}'::jsonb;

ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS vendor_coords JSONB,
  ADD COLUMN IF NOT EXISTS delivery_coords JSONB,
  ADD COLUMN IF NOT EXISTS rider_earning NUMERIC(10, 2),
  ADD COLUMN IF NOT EXISTS platform_commission NUMERIC(10, 2),
  ADD COLUMN IF NOT EXISTS vendor_payout_amount NUMERIC(10, 2),
  ADD COLUMN IF NOT EXISTS payout_status VARCHAR(50);

ALTER TABLE farm_bookings
  ADD COLUMN IF NOT EXISTS farm_name VARCHAR(255),
  ADD COLUMN IF NOT EXISTS vendor_id VARCHAR(255),
  ADD COLUMN IF NOT EXISTS vendor_name VARCHAR(255),
  ADD COLUMN IF NOT EXISTS customer_id VARCHAR(255),
  ADD COLUMN IF NOT EXISTS customer_name VARCHAR(255),
  ADD COLUMN IF NOT EXISTS customer_email VARCHAR(255),
  ADD COLUMN IF NOT EXISTS date VARCHAR(100),
  ADD COLUMN IF NOT EXISTS visitors_count INTEGER DEFAULT 1,
  ADD COLUMN IF NOT EXISTS total_amount NUMERIC(10, 2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS include_stay BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS payment_method VARCHAR(100),
  ADD COLUMN IF NOT EXISTS payment_status VARCHAR(50) DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS payment_details JSONB DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS accommodation_title VARCHAR(255),
  ADD COLUMN IF NOT EXISTS rooms_booked INTEGER DEFAULT 0;

--changeset marketplace:001-indexes
CREATE INDEX IF NOT EXISTS idx_users_email_lower ON users (LOWER(email));
CREATE INDEX IF NOT EXISTS idx_products_vendor ON products (vendor_id);
CREATE INDEX IF NOT EXISTS idx_shops_vendor ON shops (vendor_id);
CREATE INDEX IF NOT EXISTS idx_shops_name_lower ON shops (LOWER(shop_name));
CREATE INDEX IF NOT EXISTS idx_orders_customer ON orders (customer_id, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_orders_payment_reference ON orders ((payment_details->>'reference'));
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_farm_bookings_farm ON farm_bookings (farm_id);
CREATE INDEX IF NOT EXISTS idx_farm_bookings_payment_reference ON farm_bookings ((payment_details->>'reference'));
CREATE INDEX IF NOT EXISTS idx_farm_reviews_farm ON farm_reviews (farm_id);
CREATE INDEX IF NOT EXISTS idx_farm_subscriptions_vendor ON farm_subscriptions (vendor_id);
CREATE INDEX IF NOT EXISTS idx_vendor_payouts_order ON vendor_payouts (order_id, vendor_id);
CREATE INDEX IF NOT EXISTS idx_vendor_payouts_vendor ON vendor_payouts (vendor_id);

--changeset marketplace:001-settings
INSERT INTO platform_settings (key, value)
VALUES ('commission', '{"defaultRate": 10, "model": "percentage", "description": "Platform service & maintenance fee"}')
ON CONFLICT (key) DO NOTHING;
