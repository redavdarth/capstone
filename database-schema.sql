-- Clever Clothing Database Schema for Supabase
-- This file contains all the database tables, relationships, and initial data

-- Enable Row Level Security
ALTER DATABASE postgres SET "app.jwt_secret" TO 'your-jwt-secret';

-- Create enum types
CREATE TYPE user_role AS ENUM ('head_admin', 'reseller');
CREATE TYPE order_status AS ENUM ('pending', 'processing', 'completed', 'cancelled');
CREATE TYPE verification_status AS ENUM ('verified', 'unverified', 'rejected');
CREATE TYPE delivery_method AS ENUM ('pickup', 'delivery');
CREATE TYPE payment_method AS ENUM ('gcash', 'maya', 'gotyme', 'cash');
CREATE TYPE invoice_type AS ENUM ('pre', 'real');
CREATE TYPE request_status AS ENUM ('pending', 'approved', 'rejected', 'completed');

-- Products table
CREATE TABLE products (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL CHECK (price >= 0),
    category VARCHAR(100) NOT NULL DEFAULT 'shirts',
    stock INTEGER DEFAULT 0 CHECK (stock >= 0),
    image_url TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Customers table
CREATE TABLE customers (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    auth_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20) NOT NULL,
    address TEXT NOT NULL,
    barangay VARCHAR(100),
    gender VARCHAR(20),
    age INTEGER CHECK (age > 0 AND age < 150),
    gov_id_url TEXT,
    selfie_verification_url TEXT,
    verification_status verification_status DEFAULT 'unverified',
    alt_contact_number VARCHAR(20),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Members table (Admin users)
CREATE TABLE members (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    auth_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    username VARCHAR(100) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    role user_role NOT NULL DEFAULT 'reseller',
    is_active BOOLEAN DEFAULT true,
    last_login TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Orders table
CREATE TABLE orders (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    order_number VARCHAR(50) UNIQUE NOT NULL,
    customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
    total_amount DECIMAL(10,2) NOT NULL CHECK (total_amount >= 0),
    delivery_method delivery_method NOT NULL,
    delivery_fee DECIMAL(10,2) DEFAULT 0 CHECK (delivery_fee >= 0),
    payment_method payment_method NOT NULL,
    payment_type VARCHAR(50),
    status order_status DEFAULT 'pending',
    customer_data JSONB NOT NULL, -- Store customer form data
    delivery_data JSONB NOT NULL, -- Store delivery information
    estimated_delivery_date DATE,
    notes TEXT,
    assigned_to UUID REFERENCES members(id), -- For reseller assignment
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Order items table
CREATE TABLE order_items (
    id BIGSERIAL PRIMARY KEY,
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    size VARCHAR(10) NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL CHECK (unit_price >= 0),
    total_price DECIMAL(10,2) NOT NULL CHECK (total_price >= 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Invoices table
CREATE TABLE invoices (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    invoice_number VARCHAR(50) UNIQUE NOT NULL,
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE RESTRICT,
    type invoice_type NOT NULL,
    customer_name VARCHAR(255) NOT NULL,
    customer_email VARCHAR(255) NOT NULL,
    customer_phone VARCHAR(20) NOT NULL,
    customer_address TEXT NOT NULL,
    items JSONB NOT NULL, -- Store invoice items
    amount DECIMAL(10,2) NOT NULL CHECK (amount >= 0),
    status VARCHAR(50) DEFAULT 'generated',
    is_verified BOOLEAN DEFAULT false,
    generated_by UUID REFERENCES members(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Stock requests table
CREATE TABLE stock_requests (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    request_number VARCHAR(50) UNIQUE NOT NULL,
    product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    reason TEXT,
    requested_by UUID NOT NULL REFERENCES members(id) ON DELETE RESTRICT,
    status request_status DEFAULT 'pending',
    approved_by UUID REFERENCES members(id),
    rejection_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Report requests table
CREATE TABLE report_requests (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    request_number VARCHAR(50) UNIQUE NOT NULL,
    reseller_id UUID NOT NULL REFERENCES members(id) ON DELETE RESTRICT,
    report_type VARCHAR(100) NOT NULL,
    date_from DATE NOT NULL,
    date_to DATE NOT NULL,
    notes TEXT,
    requested_by UUID NOT NULL REFERENCES members(id) ON DELETE RESTRICT,
    status request_status DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Reports table
CREATE TABLE reports (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    request_id UUID REFERENCES report_requests(id) ON DELETE SET NULL,
    report_number VARCHAR(50) UNIQUE NOT NULL,
    type VARCHAR(100) NOT NULL,
    date_from DATE NOT NULL,
    date_to DATE NOT NULL,
    data JSONB NOT NULL, -- Store report data
    notes TEXT,
    generated_by UUID NOT NULL REFERENCES members(id) ON DELETE RESTRICT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Notifications table
CREATE TABLE notifications (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    target_role user_role,
    specific_user UUID REFERENCES members(id) ON DELETE CASCADE,
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Settings table
CREATE TABLE settings (
    id BIGSERIAL PRIMARY KEY,
    key VARCHAR(100) UNIQUE NOT NULL,
    value JSONB NOT NULL,
    description TEXT,
    updated_by UUID REFERENCES members(id),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_products_active ON products(is_active) WHERE is_active = true;
CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_customers_email ON customers(email);
CREATE INDEX idx_customers_verification ON customers(verification_status);
CREATE INDEX idx_orders_customer ON orders(customer_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created ON orders(created_at DESC);
CREATE INDEX idx_order_items_order ON order_items(order_id);
CREATE INDEX idx_order_items_product ON order_items(product_id);
CREATE INDEX idx_invoices_order ON invoices(order_id);
CREATE INDEX idx_invoices_type ON invoices(type);
CREATE INDEX idx_stock_requests_product ON stock_requests(product_id);
CREATE INDEX idx_stock_requests_requester ON stock_requests(requested_by);
CREATE INDEX idx_notifications_target ON notifications(target_role, specific_user) WHERE is_read = false;

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Add updated_at triggers
CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_customers_updated_at BEFORE UPDATE ON customers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_members_updated_at BEFORE UPDATE ON members FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON orders FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_invoices_updated_at BEFORE UPDATE ON invoices FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_stock_requests_updated_at BEFORE UPDATE ON stock_requests FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security (RLS) Policies

-- Enable RLS on all tables
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE members ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE report_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

-- Helper function to get user role
CREATE OR REPLACE FUNCTION get_user_role(user_id UUID)
RETURNS user_role AS $$
BEGIN
    RETURN (SELECT role FROM members WHERE auth_id = user_id);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Products policies - Public read access, admin write access
CREATE POLICY "Products are viewable by everyone" ON products
    FOR SELECT USING (is_active = true);

CREATE POLICY "Only admins can manage products" ON products
    FOR ALL USING (get_user_role(auth.uid()) = 'head_admin');

-- Customers policies - Users can read/update their own data
CREATE POLICY "Users can view their own customer data" ON customers
    FOR SELECT USING (auth_id = auth.uid());

CREATE POLICY "Users can update their own customer data" ON customers
    FOR UPDATE USING (auth_id = auth.uid());

CREATE POLICY "Admins can view all customers" ON customers
    FOR SELECT USING (get_user_role(auth.uid()) = 'head_admin');

CREATE POLICY "Anyone can create customer record" ON customers
    FOR INSERT WITH CHECK (true);

-- Members policies - Only head admins can manage members
CREATE POLICY "Members can view their own profile" ON members
    FOR SELECT USING (auth_id = auth.uid());

CREATE POLICY "Head admins can manage all members" ON members
    FOR ALL USING (get_user_role(auth.uid()) = 'head_admin');

-- Orders policies
CREATE POLICY "Users can view their own orders" ON orders
    FOR SELECT USING (customer_id IN (SELECT id FROM customers WHERE auth_id = auth.uid()));

CREATE POLICY "Users can create orders" ON orders
    FOR INSERT WITH CHECK (customer_id IN (SELECT id FROM customers WHERE auth_id = auth.uid()));

CREATE POLICY "Admins can view all orders" ON orders
    FOR ALL USING (get_user_role(auth.uid()) IN ('head_admin', 'reseller'));

-- Order items policies
CREATE POLICY "Order items inherit order permissions" ON order_items
    FOR SELECT USING (
        order_id IN (
            SELECT id FROM orders 
            WHERE customer_id IN (SELECT id FROM customers WHERE auth_id = auth.uid())
            OR get_user_role(auth.uid()) IN ('head_admin', 'reseller')
        )
    );

CREATE POLICY "Users can create order items for their orders" ON order_items
    FOR INSERT WITH CHECK (
        order_id IN (
            SELECT id FROM orders 
            WHERE customer_id IN (SELECT id FROM customers WHERE auth_id = auth.uid())
        )
    );

-- Invoices policies - Only admins can manage invoices
CREATE POLICY "Users can view invoices for their orders" ON invoices
    FOR SELECT USING (
        order_id IN (
            SELECT id FROM orders 
            WHERE customer_id IN (SELECT id FROM customers WHERE auth_id = auth.uid())
        )
        OR get_user_role(auth.uid()) IN ('head_admin', 'reseller')
    );

CREATE POLICY "Only admins can create invoices" ON invoices
    FOR INSERT WITH CHECK (get_user_role(auth.uid()) IN ('head_admin', 'reseller'));

-- Stock requests policies
CREATE POLICY "Resellers can view their own stock requests" ON stock_requests
    FOR SELECT USING (
        requested_by IN (SELECT id FROM members WHERE auth_id = auth.uid())
        OR get_user_role(auth.uid()) = 'head_admin'
    );

CREATE POLICY "Resellers can create stock requests" ON stock_requests
    FOR INSERT WITH CHECK (
        requested_by IN (SELECT id FROM members WHERE auth_id = auth.uid())
        AND get_user_role(auth.uid()) = 'reseller'
    );

CREATE POLICY "Head admins can manage stock requests" ON stock_requests
    FOR UPDATE USING (get_user_role(auth.uid()) = 'head_admin');

-- Notifications policies
CREATE POLICY "Users can view their notifications" ON notifications
    FOR SELECT USING (
        specific_user IN (SELECT id FROM members WHERE auth_id = auth.uid())
        OR (target_role = get_user_role(auth.uid()) AND specific_user IS NULL)
    );

CREATE POLICY "Users can mark their notifications as read" ON notifications
    FOR UPDATE USING (
        specific_user IN (SELECT id FROM members WHERE auth_id = auth.uid())
        OR (target_role = get_user_role(auth.uid()) AND specific_user IS NULL)
    );

-- Settings policies - Only head admins can manage settings
CREATE POLICY "Everyone can view settings" ON settings FOR SELECT USING (true);
CREATE POLICY "Only head admins can manage settings" ON settings
    FOR ALL USING (get_user_role(auth.uid()) = 'head_admin');

-- Insert default data

-- Default products
INSERT INTO products (name, description, price, category, stock, image_url) VALUES
('Be Clever Enough', 'Premium quality shirt with clever design', 550.00, 'shirts', 25, 'https://placehold.co/300x400?text=Be+Clever+Enough+Premium+T-Shirt+Design'),
('Sie/Te T-shirt', 'Premium quality oversized shirt design', 350.00, 'shirts', 30, 'https://placehold.co/300x400?text=Sie+Te+Oversized+T-Shirt+Modern+Design'),
('What IT?', 'Modern design with bold statement', 350.00, 'shirts', 20, 'https://placehold.co/300x400?text=What+IT+Bold+Statement+T-Shirt'),
('Clever Premium', 'Premium quality clever design shirt', 550.00, 'shirts', 15, 'https://placehold.co/300x400?text=Clever+Premium+Quality+Design+Shirt');

-- Default settings
INSERT INTO settings (key, value, description) VALUES
('store_name', '"Clever Clothing"', 'Store name'),
('store_address', '"Tarlac City, Central Luzon, Philippines"', 'Store address'),
('store_phone', '"+63 123 456 7893"', 'Store phone number'),
('store_email', '"cleverclothing@gmail.com"', 'Store email'),
('delivery_fee', '50', 'Default delivery fee'),
('reseller_commission', '15', 'Reseller commission percentage'),
('auto_approval', 'false', 'Auto approve orders');

-- Create function to generate order numbers
CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS TEXT AS $$
BEGIN
    RETURN 'CC' || EXTRACT(EPOCH FROM NOW())::BIGINT;
END;
$$ LANGUAGE plpgsql;

-- Create function to generate request numbers
CREATE OR REPLACE FUNCTION generate_request_number(prefix TEXT)
RETURNS TEXT AS $$
BEGIN
    RETURN prefix || '_' || EXTRACT(EPOCH FROM NOW())::BIGINT;
END;
$$ LANGUAGE plpgsql;

-- Add triggers to auto-generate numbers
CREATE OR REPLACE FUNCTION set_order_number()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.order_number IS NULL THEN
        NEW.order_number := generate_order_number();
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_order_number_trigger
    BEFORE INSERT ON orders
    FOR EACH ROW
    EXECUTE FUNCTION set_order_number();

-- Storage setup (to be configured in Supabase dashboard)
-- Buckets needed:
-- - verification-photos: For customer ID and selfie uploads
-- - product-images: For product photos
-- - invoice-documents: For generated invoices
-- - report-files: For generated reports

-- Note: Storage policies and buckets should be created through Supabase dashboard or storage API