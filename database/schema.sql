-- Customer CRM Database Schema
-- Generated on: 2024-01-15
-- Compatible with: PostgreSQL 15+

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis" SCHEMA extensions;

-- 1. 用户相关表

-- 用户表
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    avatar_url TEXT,
    role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('user', 'admin', 'manager')),
    is_active BOOLEAN DEFAULT true,
    email_verified BOOLEAN DEFAULT false,
    last_login_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 用户会话表
CREATE TABLE user_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    session_token VARCHAR(255) UNIQUE NOT NULL,
    device_info JSONB,
    ip_address INET,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. 客户管理表

-- 客户表
CREATE TABLE customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    nickname VARCHAR(50),
    email VARCHAR(255),
    phone VARCHAR(20),
    avatar_url TEXT,
    birthday DATE,
    occupation VARCHAR(100),
    company VARCHAR(100),
    source VARCHAR(50), -- 客户来源
    referrer_id UUID REFERENCES customers(id),
    notes TEXT,
    risk_level VARCHAR(20) DEFAULT 'low' CHECK (risk_level IN ('low', 'medium', 'high')),
    risk_reason TEXT,
    total_spent DECIMAL(12,2) DEFAULT 0,
    total_transactions INTEGER DEFAULT 0,
    last_transaction_at TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    CONSTRAINT customers_contact_check CHECK (email IS NOT NULL OR phone IS NOT NULL)
);

-- 客户地址表
CREATE TABLE customer_addresses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID REFERENCES customers(id) ON DELETE CASCADE NOT NULL,
    address_line_1 TEXT NOT NULL,
    address_line_2 TEXT,
    city VARCHAR(50) NOT NULL,
    state VARCHAR(50),
    country VARCHAR(50) NOT NULL,
    postal_code VARCHAR(20),
    is_default BOOLEAN DEFAULT false,
    address_type VARCHAR(20) DEFAULT 'home' CHECK (address_type IN ('home', 'work', 'other')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 客户标签表
CREATE TABLE customer_tags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(50) UNIQUE NOT NULL,
    color VARCHAR(7) DEFAULT '#3B82F6',
    icon VARCHAR(50),
    description TEXT,
    is_system BOOLEAN DEFAULT false,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 客户标签关联表
CREATE TABLE customer_tag_relations (
    customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
    tag_id UUID REFERENCES customer_tags(id) ON DELETE CASCADE,
    assigned_by UUID REFERENCES users(id),
    assigned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    PRIMARY KEY (customer_id, tag_id)
);

-- 客户联系方式历史表
CREATE TABLE customer_contact_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID REFERENCES customers(id) ON DELETE CASCADE NOT NULL,
    contact_type VARCHAR(20) NOT NULL CHECK (contact_type IN ('email', 'phone')),
    contact_value VARCHAR(255) NOT NULL,
    is_active BOOLEAN DEFAULT true,
    added_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    removed_at TIMESTAMP WITH TIME ZONE
);

-- 3. 商品管理表

-- 商品分类表
CREATE TABLE product_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parent_id UUID REFERENCES product_categories(id),
    name VARCHAR(100) NOT NULL,
    description TEXT,
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 商品表
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
    category_id UUID REFERENCES product_categories(id),
    name VARCHAR(200) NOT NULL,
    brand VARCHAR(100),
    sku VARCHAR(100),
    barcode VARCHAR(50),
    description TEXT,
    specifications JSONB,
    cost_price DECIMAL(10,2),
    retail_price DECIMAL(10,2),
    current_stock INTEGER DEFAULT 0,
    min_stock_level INTEGER DEFAULT 0,
    max_stock_level INTEGER,
    unit VARCHAR(20) DEFAULT 'pcs',
    weight DECIMAL(8,3),
    dimensions JSONB,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 商品媒体表
CREATE TABLE product_media (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES products(id) ON DELETE CASCADE NOT NULL,
    media_type VARCHAR(20) NOT NULL CHECK (media_type IN ('image', 'video', 'document')),
    media_url TEXT NOT NULL,
    thumbnail_url TEXT,
    alt_text VARCHAR(200),
    sort_order INTEGER DEFAULT 0,
    is_primary BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 商品社交媒体链接表
CREATE TABLE product_social_links (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES products(id) ON DELETE CASCADE NOT NULL,
    platform VARCHAR(50) NOT NULL CHECK (platform IN ('facebook', 'instagram', 'tiktok', 'twitter', 'youtube')),
    url TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 库存变动记录表
CREATE TABLE stock_movements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES products(id) ON DELETE CASCADE NOT NULL,
    movement_type VARCHAR(20) NOT NULL CHECK (movement_type IN ('in', 'out', 'adjustment', 'damaged')),
    quantity INTEGER NOT NULL,
    reference_type VARCHAR(20) CHECK (reference_type IN ('order', 'purchase', 'adjustment')),
    reference_id UUID,
    notes TEXT,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. 交易订单表

-- 交易表
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
    customer_id UUID REFERENCES customers(id) ON DELETE CASCADE NOT NULL,
    transaction_number VARCHAR(50) UNIQUE NOT NULL,
    status VARCHAR(20) DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'failed', 'paused')),
    total_amount DECIMAL(12,2) DEFAULT 0,
    total_discount DECIMAL(12,2) DEFAULT 0,
    total_deposit DECIMAL(12,2) DEFAULT 0,
    total_paid DECIMAL(12,2) DEFAULT 0,
    currency VARCHAR(3) DEFAULT 'USD',
    notes TEXT,
    failure_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE
);

-- 订单表
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_id UUID REFERENCES transactions(id) ON DELETE CASCADE NOT NULL,
    order_number VARCHAR(50) UNIQUE NOT NULL,
    status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'confirmed', 'in_delivery', 'shipped', 'completed', 'failed')),
    subtotal DECIMAL(12,2) DEFAULT 0,
    discount_amount DECIMAL(12,2) DEFAULT 0,
    tax_amount DECIMAL(12,2) DEFAULT 0,
    shipping_fee DECIMAL(12,2) DEFAULT 0,
    total_amount DECIMAL(12,2) DEFAULT 0,
    notes TEXT,
    special_requirements TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 订单商品表
CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES orders(id) ON DELETE CASCADE NOT NULL,
    product_id UUID REFERENCES products(id) ON DELETE SET NULL,
    product_name VARCHAR(200) NOT NULL,
    product_sku VARCHAR(100),
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price DECIMAL(10,2) NOT NULL,
    discount_type VARCHAR(20) DEFAULT 'none' CHECK (discount_type IN ('none', 'percentage', 'fixed')),
    discount_value DECIMAL(10,2) DEFAULT 0,
    final_price DECIMAL(10,2) NOT NULL,
    line_total DECIMAL(12,2) NOT NULL,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 订单附件表
CREATE TABLE order_attachments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES orders(id) ON DELETE CASCADE NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_url TEXT NOT NULL,
    file_type VARCHAR(50),
    file_size INTEGER,
    uploaded_by UUID REFERENCES users(id),
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. 支付管理表

-- 支付记录表
CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_id UUID REFERENCES transactions(id) ON DELETE CASCADE NOT NULL,
    order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
    payment_type VARCHAR(20) NOT NULL CHECK (payment_type IN ('deposit', 'partial', 'full', 'refund')),
    payment_method VARCHAR(50) NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    reference_number VARCHAR(100),
    payment_proof_url TEXT,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
    notes TEXT,
    processed_by UUID REFERENCES users(id),
    processed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 退款记录表
CREATE TABLE refunds (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    original_payment_id UUID REFERENCES payments(id) ON DELETE CASCADE NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    reason TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'processed', 'failed')),
    processed_by UUID REFERENCES users(id),
    processed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. 物流管理表

-- 配送任务表
CREATE TABLE delivery_tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_id UUID REFERENCES transactions(id) ON DELETE CASCADE NOT NULL,
    delivery_number VARCHAR(50) UNIQUE NOT NULL,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'in_transit', 'completed', 'failed', 'rescheduled')),
    delivery_type VARCHAR(20) DEFAULT 'standard' CHECK (delivery_type IN ('standard', 'express', 'scheduled')),
    scheduled_date DATE,
    scheduled_time_start TIME,
    scheduled_time_end TIME,
    delivery_address JSONB NOT NULL,
    recipient_name VARCHAR(100) NOT NULL,
    recipient_phone VARCHAR(20),
    delivery_instructions TEXT,
    priority_level INTEGER DEFAULT 0 CHECK (priority_level >= 0 AND priority_level <= 10),
    assigned_to UUID REFERENCES users(id),
    estimated_duration INTEGER,
    actual_start_time TIMESTAMP WITH TIME ZONE,
    actual_end_time TIMESTAMP WITH TIME ZONE,
    completion_photos JSONB,
    completion_notes TEXT,
    gps_location POINT,
    failure_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 配送商品关联表
CREATE TABLE delivery_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    delivery_task_id UUID REFERENCES delivery_tasks(id) ON DELETE CASCADE NOT NULL,
    order_item_id UUID REFERENCES order_items(id) ON DELETE CASCADE NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'delivered', 'failed')),
    notes TEXT
);

-- 邮寄任务表
CREATE TABLE shipping_tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_id UUID REFERENCES transactions(id) ON DELETE CASCADE NOT NULL,
    shipping_number VARCHAR(50) UNIQUE NOT NULL,
    carrier VARCHAR(50) NOT NULL,
    tracking_number VARCHAR(100),
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'shipped', 'in_transit', 'delivered', 'failed')),
    shipping_method VARCHAR(50),
    shipping_address JSONB NOT NULL,
    recipient_name VARCHAR(100) NOT NULL,
    recipient_phone VARCHAR(20),
    package_weight DECIMAL(8,3),
    package_dimensions JSONB,
    insurance_amount DECIMAL(10,2),
    shipping_cost DECIMAL(10,2),
    estimated_delivery_date DATE,
    actual_delivery_date TIMESTAMP WITH TIME ZONE,
    tracking_url TEXT,
    shipping_label_url TEXT,
    completion_photos JSONB,
    completion_notes TEXT,
    failure_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 邮寄商品关联表
CREATE TABLE shipping_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shipping_task_id UUID REFERENCES shipping_tasks(id) ON DELETE CASCADE NOT NULL,
    order_item_id UUID REFERENCES order_items(id) ON DELETE CASCADE NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'shipped', 'delivered', 'failed')),
    notes TEXT
);

-- 物流跟踪记录表
CREATE TABLE logistics_tracking (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_type VARCHAR(20) NOT NULL CHECK (task_type IN ('delivery', 'shipping')),
    task_id UUID NOT NULL,
    status VARCHAR(50) NOT NULL,
    location VARCHAR(200),
    description TEXT,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. 系统日志表

-- 操作日志表
CREATE TABLE activity_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID NOT NULL,
    action VARCHAR(50) NOT NULL,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 系统通知表
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
    type VARCHAR(50) NOT NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    data JSONB,
    is_read BOOLEAN DEFAULT false,
    read_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 业务提醒表
CREATE TABLE business_reminders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
    reminder_type VARCHAR(50) NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    target_entity_type VARCHAR(50),
    target_entity_id UUID,
    scheduled_at TIMESTAMP WITH TIME ZONE NOT NULL,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'completed', 'cancelled')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 8. 创建索引

-- 性能关键索引
CREATE INDEX idx_customers_user_id ON customers(user_id);
CREATE INDEX idx_customers_email ON customers(email) WHERE email IS NOT NULL;
CREATE INDEX idx_customers_phone ON customers(phone) WHERE phone IS NOT NULL;
CREATE INDEX idx_customers_last_transaction ON customers(last_transaction_at DESC);
CREATE INDEX idx_customers_total_spent ON customers(total_spent DESC);

CREATE INDEX idx_transactions_customer_id ON transactions(customer_id);
CREATE INDEX idx_transactions_status ON transactions(status);
CREATE INDEX idx_transactions_created_at ON transactions(created_at DESC);
CREATE INDEX idx_transactions_number ON transactions(transaction_number);

CREATE INDEX idx_orders_transaction_id ON orders(transaction_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_order_items_product_id ON order_items(product_id) WHERE product_id IS NOT NULL;

CREATE INDEX idx_products_user_id ON products(user_id);
CREATE INDEX idx_products_name_gin ON products USING gin(to_tsvector('english', name));
CREATE INDEX idx_products_sku ON products(sku) WHERE sku IS NOT NULL;
CREATE INDEX idx_products_active ON products(is_active) WHERE is_active = true;

CREATE INDEX idx_delivery_tasks_status ON delivery_tasks(status);
CREATE INDEX idx_delivery_tasks_scheduled ON delivery_tasks(scheduled_date);
CREATE INDEX idx_delivery_tasks_assigned ON delivery_tasks(assigned_to) WHERE assigned_to IS NOT NULL;

CREATE INDEX idx_shipping_tasks_tracking ON shipping_tasks(tracking_number) WHERE tracking_number IS NOT NULL;
CREATE INDEX idx_shipping_tasks_carrier ON shipping_tasks(carrier);

CREATE INDEX idx_activity_logs_entity ON activity_logs(entity_type, entity_id);
CREATE INDEX idx_activity_logs_user_created ON activity_logs(user_id, created_at DESC);
CREATE INDEX idx_notifications_user_unread ON notifications(user_id, is_read) WHERE is_read = false;

-- 复合索引
CREATE INDEX idx_customers_user_active ON customers(user_id, is_active);
CREATE INDEX idx_transactions_user_status ON transactions(user_id, status);
CREATE INDEX idx_products_user_active ON products(user_id, is_active);
CREATE INDEX idx_customer_addresses_customer_default ON customer_addresses(customer_id, is_default);

-- 9. 约束和触发器

-- 客户默认地址唯一约束
CREATE UNIQUE INDEX idx_customer_default_address 
ON customer_addresses(customer_id) 
WHERE is_default = true;

-- 商品主图唯一约束
CREATE UNIQUE INDEX idx_product_primary_media
ON product_media(product_id) 
WHERE is_primary = true AND media_type = 'image';

-- 更新时间戳触发器函数
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 应用更新时间戳触发器
CREATE TRIGGER trigger_update_customers_updated_at
    BEFORE UPDATE ON customers
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_update_products_updated_at
    BEFORE UPDATE ON products
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_update_transactions_updated_at
    BEFORE UPDATE ON transactions
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_update_orders_updated_at
    BEFORE UPDATE ON orders
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_update_delivery_tasks_updated_at
    BEFORE UPDATE ON delivery_tasks
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_update_shipping_tasks_updated_at
    BEFORE UPDATE ON shipping_tasks
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- 更新客户统计信息的触发器
CREATE OR REPLACE FUNCTION update_customer_stats()
RETURNS TRIGGER AS $$
BEGIN
    -- 更新客户的交易总数和最后交易时间
    UPDATE customers 
    SET 
        total_transactions = (
            SELECT COUNT(*) 
            FROM transactions 
            WHERE customer_id = NEW.customer_id AND status != 'failed'
        ),
        last_transaction_at = NEW.created_at
    WHERE id = NEW.customer_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_customer_stats
    AFTER INSERT ON transactions
    FOR EACH ROW
    EXECUTE FUNCTION update_customer_stats();

-- 更新交易总金额的触发器
CREATE OR REPLACE FUNCTION update_transaction_totals()
RETURNS TRIGGER AS $$
DECLARE
    transaction_id_to_update UUID;
BEGIN
    -- 获取需要更新的交易ID
    IF TG_OP = 'DELETE' THEN
        transaction_id_to_update = OLD.transaction_id;
    ELSE
        transaction_id_to_update = NEW.transaction_id;
    END IF;
    
    -- 更新交易总金额
    UPDATE transactions 
    SET 
        total_amount = (
            SELECT COALESCE(SUM(total_amount), 0) 
            FROM orders 
            WHERE transaction_id = transaction_id_to_update
        ),
        updated_at = NOW()
    WHERE id = transaction_id_to_update;
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_transaction_totals
    AFTER INSERT OR UPDATE OR DELETE ON orders
    FOR EACH ROW
    EXECUTE FUNCTION update_transaction_totals();

-- 更新订单总金额的触发器
CREATE OR REPLACE FUNCTION update_order_totals()
RETURNS TRIGGER AS $$
DECLARE
    order_id_to_update UUID;
BEGIN
    -- 获取需要更新的订单ID
    IF TG_OP = 'DELETE' THEN
        order_id_to_update = OLD.order_id;
    ELSE
        order_id_to_update = NEW.order_id;
    END IF;
    
    -- 更新订单总金额
    UPDATE orders 
    SET 
        subtotal = (
            SELECT COALESCE(SUM(line_total), 0) 
            FROM order_items 
            WHERE order_id = order_id_to_update
        ),
        total_amount = subtotal + discount_amount + tax_amount + shipping_fee,
        updated_at = NOW()
    WHERE id = order_id_to_update;
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_order_totals
    AFTER INSERT OR UPDATE OR DELETE ON order_items
    FOR EACH ROW
    EXECUTE FUNCTION update_order_totals();

-- 库存变动触发器
CREATE OR REPLACE FUNCTION update_product_stock()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE products 
    SET 
        current_stock = current_stock + NEW.quantity,
        updated_at = NOW()
    WHERE id = NEW.product_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_product_stock
    AFTER INSERT ON stock_movements
    FOR EACH ROW
    EXECUTE FUNCTION update_product_stock();

-- 10. 初始数据插入

-- 插入系统预设的客户标签
INSERT INTO customer_tags (name, color, icon, description, is_system) VALUES
('新客户', '#10B981', 'user-plus', '注册7天内的新客户', true),
('VIP客户', '#F59E0B', 'crown', '高价值客户', true),
('危险客户', '#EF4444', 'alert-triangle', '有风险的客户', true),
('回头客', '#6366F1', 'repeat', '多次购买的客户', true),
('沉睡客户', '#6B7280', 'sleep', '长期未消费的客户', true);

-- 插入默认商品分类
INSERT INTO product_categories (name, description, sort_order, is_active) VALUES
('电子产品', '手机、电脑、数码产品等', 1, true),
('服装配饰', '衣服、鞋子、包包等', 2, true),
('家居用品', '家具、装饰、日用品等', 3, true),
('美妆护肤', '化妆品、护肤品等', 4, true),
('食品饮料', '食物、饮品等', 5, true),
('其他', '其他未分类商品', 99, true);

-- 创建用于生成编号的序列
CREATE SEQUENCE IF NOT EXISTS transaction_number_seq START 1;
CREATE SEQUENCE IF NOT EXISTS order_number_seq START 1;
CREATE SEQUENCE IF NOT EXISTS delivery_number_seq START 1;
CREATE SEQUENCE IF NOT EXISTS shipping_number_seq START 1;

-- 11. 视图创建（用于复杂查询优化）

-- 客户统计视图
CREATE VIEW customer_stats_view AS
SELECT 
    c.id,
    c.full_name,
    c.email,
    c.phone,
    c.total_spent,
    c.total_transactions,
    c.last_transaction_at,
    COUNT(DISTINCT t.id) as transaction_count,
    COALESCE(SUM(t.total_amount), 0) as calculated_total_spent,
    COUNT(DISTINCT CASE WHEN t.status = 'in_progress' THEN t.id END) as active_transactions,
    COUNT(DISTINCT CASE WHEN t.created_at >= CURRENT_DATE - INTERVAL '30 days' THEN t.id END) as recent_transactions
FROM customers c
LEFT JOIN transactions t ON c.id = t.customer_id
WHERE c.is_active = true
GROUP BY c.id, c.full_name, c.email, c.phone, c.total_spent, c.total_transactions, c.last_transaction_at;

-- 商品销售统计视图
CREATE VIEW product_sales_stats AS
SELECT 
    p.id as product_id,
    p.name as product_name,
    p.current_stock,
    COUNT(oi.id) as times_sold,
    SUM(oi.quantity) as total_quantity_sold,
    SUM(oi.line_total) as total_revenue,
    AVG(oi.final_price) as average_price,
    MAX(o.created_at) as last_sold_at
FROM products p
LEFT JOIN order_items oi ON p.id = oi.product_id
LEFT JOIN orders o ON oi.order_id = o.id
LEFT JOIN transactions t ON o.transaction_id = t.id
WHERE t.status != 'failed' OR t.status IS NULL
GROUP BY p.id, p.name, p.current_stock;

-- 月度销售统计视图
CREATE VIEW monthly_sales_stats AS
SELECT 
    DATE_TRUNC('month', t.created_at) as month,
    t.user_id,
    COUNT(DISTINCT t.id) as transaction_count,
    COUNT(DISTINCT t.customer_id) as unique_customers,
    COUNT(DISTINCT o.id) as order_count,
    SUM(t.total_amount) as total_revenue,
    SUM(t.total_paid) as total_collected,
    AVG(t.total_amount) as average_transaction_value
FROM transactions t
LEFT JOIN orders o ON t.id = o.transaction_id
WHERE t.status != 'failed'
GROUP BY DATE_TRUNC('month', t.created_at), t.user_id
ORDER BY month DESC;

-- 创建完成提示
SELECT 'Database schema created successfully!' as status;
