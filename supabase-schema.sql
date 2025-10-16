-- Supabase Database Schema for Clever Clothing
-- Run this SQL in your Supabase SQL editor to create all necessary tables

-- Enable Row Level Security (RLS)
-- This will be configured later for each table

-- Products Table
CREATE TABLE products (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    category VARCHAR(100) DEFAULT 'shirts',
    image_url TEXT,
    stock_quantity INTEGER DEFAULT 0,
    status VARCHAR(50) DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Customers Table
CREATE TABLE customers (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    address TEXT NOT NULL,
    barangay VARCHAR(100),
    gender VARCHAR(10),
    age INTEGER,
    alt_contact VARCHAR(20),
    gov_id_url TEXT,
    selfie_url TEXT,
    verification_status VARCHAR(20) DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Orders Table
CREATE TABLE orders (
    id BIGSERIAL PRIMARY KEY,
    customer_id BIGINT REFERENCES customers(id),
    order_number VARCHAR(50) UNIQUE NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    delivery_method VARCHAR(50) NOT NULL,
    delivery_address TEXT,
    delivery_fee DECIMAL(10,2) DEFAULT 0,
    payment_method VARCHAR(50) NOT NULL,
    payment_type VARCHAR(50),
    status VARCHAR(50) DEFAULT 'pending',
    notes TEXT,
    estimated_delivery DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Order Items Table
CREATE TABLE order_items (
    id BIGSERIAL PRIMARY KEY,
    order_id BIGINT REFERENCES orders(id) ON DELETE CASCADE,
    product_id BIGINT REFERENCES products(id),
    quantity INTEGER NOT NULL,
    size VARCHAR(10) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    subtotal DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Admins Table
CREATE TABLE admins (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL, -- In production, this should be hashed
    role VARCHAR(50) NOT NULL DEFAULT 'reseller', -- 'head_admin' or 'reseller'
    status VARCHAR(20) DEFAULT 'active',
    last_login TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Inventory Table
CREATE TABLE inventory (
    id BIGSERIAL PRIMARY KEY,
    product_id BIGINT REFERENCES products(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL DEFAULT 0,
    min_quantity INTEGER DEFAULT 5,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(product_id)
);

-- Invoices Table
CREATE TABLE invoices (
    id BIGSERIAL PRIMARY KEY,
    order_id BIGINT REFERENCES orders(id),
    invoice_number VARCHAR(50) UNIQUE NOT NULL,
    type VARCHAR(20) NOT NULL, -- 'pre' or 'real'
    amount DECIMAL(10,2) NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Requests Table (for stock requests and report requests)
CREATE TABLE requests (
    id BIGSERIAL PRIMARY KEY,
    type VARCHAR(50) NOT NULL, -- 'stock_request' or 'report_request'
    requester_id BIGINT REFERENCES admins(id),
    product_id BIGINT REFERENCES products(id), -- for stock requests
    target_admin_id BIGINT REFERENCES admins(id), -- for report requests
    quantity INTEGER, -- for stock requests
    reason TEXT,
    report_type VARCHAR(50), -- for report requests
    date_from DATE, -- for report requests
    date_to DATE, -- for report requests
    status VARCHAR(20) DEFAULT 'pending',
    response TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Reports Table
CREATE TABLE reports (
    id BIGSERIAL PRIMARY KEY,
    request_id BIGINT REFERENCES requests(id),
    type VARCHAR(50) NOT NULL,
    data JSONB NOT NULL, -- Store report data as JSON
    generated_by BIGINT REFERENCES admins(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Settings Table
CREATE TABLE settings (
    id BIGSERIAL PRIMARY KEY,
    key VARCHAR(100) UNIQUE NOT NULL,
    value TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default products (migrating from the hardcoded data)
INSERT INTO products (name, description, price, category, image_url, stock_quantity) VALUES
('Be Clever Enough', 'Premium quality shirt with clever design', 550.00, 'shirts', 'be clever.jpg', 10),
('Sie/Te T-shirt', 'Premium quality oversized shirt design', 350.00, 'shirts', 'sie.jpg', 15),
('What IT?', 'Modern design with bold statement', 350.00, 'shirts', 'what if.png', 12),
('Clever Premium', 'Premium quality clever design shirt', 550.00, 'shirts', 'clever.jpg', 8);

-- Insert default inventory records
INSERT INTO inventory (product_id, quantity, min_quantity) VALUES
(1, 10, 5),
(2, 15, 5),
(3, 12, 5),
(4, 8, 5);

-- Insert default admin
INSERT INTO admins (username, password, role) VALUES
('admin', 'admin123', 'head_admin'); -- In production, hash this password

-- Insert default settings
INSERT INTO settings (key, value, description) VALUES
('store_name', 'Clever Clothing', 'Store name'),
('store_address', 'Tarlac City, Central Luzon, Philippines', 'Store address'),
('store_phone', '+63 123 456 7893', 'Store contact phone'),
('store_email', 'cleverclothing@gmail.com', 'Store contact email'),
('delivery_fee', '50', 'Standard delivery fee'),
('reseller_commission', '15', 'Reseller commission percentage'),
('auto_approval', 'false', 'Auto approve orders');

-- Create indexes for better performance
CREATE INDEX idx_orders_customer_id ON orders(customer_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_order_items_product_id ON order_items(product_id);
CREATE INDEX idx_inventory_product_id ON inventory(product_id);
CREATE INDEX idx_requests_type ON requests(type);
CREATE INDEX idx_requests_status ON requests(status);
CREATE INDEX idx_customers_email ON customers(email);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_customers_updated_at BEFORE UPDATE ON customers FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON orders FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_admins_updated_at BEFORE UPDATE ON admins FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_inventory_updated_at BEFORE UPDATE ON inventory FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_invoices_updated_at BEFORE UPDATE ON invoices FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_requests_updated_at BEFORE UPDATE ON requests FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_settings_updated_at BEFORE UPDATE ON settings FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

-- Storage buckets (Run these in the Storage section of Supabase dashboard)
-- CREATE BUCKET 'product-images' WITH (public = true);
-- CREATE BUCKET 'customer-documents' WITH (public = false);
-- CREATE BUCKET 'invoices' WITH (public = false);
-- CREATE BUCKET 'reports' WITH (public = false);

-- Row Level Security Policies (Basic setup - customize as needed)
-- Note: These are basic policies. In production, you should customize them based on your specific security requirements.

-- Products: Public read access, authenticated write access
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read access for products" ON products FOR SELECT USING (true);
CREATE POLICY "Admin write access for products" ON products FOR ALL USING (auth.role() = 'authenticated');

-- Customers: Users can only access their own data
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can insert their own customer data" ON customers FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins can read all customers" ON customers FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Admins can update customers" ON customers FOR UPDATE USING (auth.role() = 'authenticated');

-- Orders: Users can create, admins can manage
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can create orders" ON orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins can manage orders" ON orders FOR ALL USING (auth.role() = 'authenticated');

-- Order Items: Related to orders access
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can create order items" ON order_items FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins can manage order items" ON order_items FOR ALL USING (auth.role() = 'authenticated');

-- Admins: Admin only access
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins only access" ON admins FOR ALL USING (auth.role() = 'authenticated');

-- Enable other tables with admin-only access
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin only inventory access" ON inventory FOR ALL USING (auth.role() = 'authenticated');

ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin only invoice access" ON invoices FOR ALL USING (auth.role() = 'authenticated');

ALTER TABLE requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin only requests access" ON requests FOR ALL USING (auth.role() = 'authenticated');

ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin only reports access" ON reports FOR ALL USING (auth.role() = 'authenticated');

ALTER TABLE settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin only settings access" ON settings FOR ALL USING (auth.role() = 'authenticated');

-- Functions for common operations
CREATE OR REPLACE FUNCTION get_order_total(order_id BIGINT)
RETURNS DECIMAL AS $$
BEGIN
    RETURN (
        SELECT COALESCE(SUM(subtotal), 0)
        FROM order_items
        WHERE order_items.order_id = $1
    );
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION update_product_stock(product_id BIGINT, quantity_change INTEGER)
RETURNS VOID AS $$
BEGIN
    UPDATE inventory
    SET quantity = quantity + quantity_change,
        updated_at = NOW()
    WHERE inventory.product_id = $1;
END;
$$ LANGUAGE plpgsql;