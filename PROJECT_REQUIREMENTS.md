# 个体销售者客户管理系统(CRM) - 项目需求文档

## 📋 项目概述

### 项目定位
为个体销售者打造的全功能客户关系管理系统，支持客户管理、交易追踪、订单管理、商品管理、配送邮寄、财务统计等核心业务功能。

### 技术栈
- **前端**: Next.js 15 + Shadow UI + TypeScript + TailwindCSS v4
- **后端**: Supabase (PostgreSQL + 实时API + 认证)
- **缓存**: Redis (会话、临时数据、统计缓存)
- **部署**: Vercel (Web应用) + Expo (移动应用)
- **存储**: Supabase Storage (图片、文件)
- **实时功能**: Supabase Realtime

### 项目目标
- 🎯 提供完整的销售业务管理解决方案
- 💼 支持复杂的交易和订单管理流程  
- 📱 提供Web和移动端一致的用户体验
- 🔄 实时数据同步和状态更新
- 📊 智能的业务数据分析和统计

---

## 🎯 核心业务需求分析

### 1. 总览模块 (Dashboard)

#### 1.1 数据统计展示
**核心指标**:
- 客户总数(总计/本月新增/活跃客户)
- 交易统计(总交易数/进行中/已完结/失败)
- 订单统计(总订单数/待配送/已完成)
- 财务数据(总收入/本月收入/利润/定金/尾款)
- 商品统计(商品总数/热销商品/库存预警)

**补充需求**:
- 📊 可视化图表展示(趋势图、饼图、柱状图)
- 🔄 自定义时间范围筛选(今日/本周/本月/本季度/本年/自定义)
- 📈 同比/环比增长率显示
- ⚠️ 业务预警提醒(逾期订单、库存不足、未付款提醒)
- 🎯 个性化看板(可拖拽的卡片布局)

#### 1.2 热销商品分析
**功能要求**:
- 商品销量排行榜(可按时间段筛选)
- 点击商品查看详细销售历史
- 显示商品利润率和趋势分析
- 客户购买偏好分析

#### 1.3 任务管理中心
**配送任务管理**:
- 待配送任务列表(优先级排序)
- 配送路线优化建议
- 配送状态实时跟踪
- 配送完成确认(拍照+GPS定位+时间戳+备注)
- 配送异常处理(延期/取消/重新安排)

**邮寄任务管理**:
- 待邮寄任务列表
- 快递公司选择和比价
- 运单号录入和跟踪
- 邮寄状态实时查询
- 邮寄完成确认(运单照片+备注)

### 2. 客户管理模块

#### 2.1 客户信息管理
**基础信息**:
- 姓名(必填) + 昵称
- 联系方式(邮箱/电话，至少一个必填)
- 多个联系地址(默认地址标记)
- 客户头像上传
- 备注信息(不限字数)
- 创建时间和最后更新时间

**扩展信息**:
- 生日和重要纪念日
- 职业和公司信息
- 兴趣爱好标签
- 客户来源渠道
- 推荐人信息
- 社交媒体账号链接

#### 2.2 客户分类和标签系统
**系统预设标签**:
- 🆕 新客户 (注册7天内)
- 👑 VIP客户 (消费金额/频次达标)
- ⚠️ 危险客户 (有纠纷历史)
- 💰 高价值客户 (消费能力强)
- 🔄 回头客 (多次购买)
- 😴 沉睡客户 (长期未消费)

**自定义标签**:
- 支持自定义标签创建
- 标签颜色和图标设置
- 标签优先级排序

#### 2.3 客户风险控制
**重复客户检测**:
- 邮箱/电话号码唯一性校验
- 相似姓名智能提醒
- 地址相似度分析
- 历史交易关联分析

**危险客户管理**:
- 危险客户标记原因记录(必填)
- 危险等级设置(低/中/高)
- 自动风险提醒机制
- 危险客户行为记录

#### 2.4 客户列表和搜索
**列表功能**:
- 多字段排序(姓名/创建时间/最后交易时间/消费金额)
- 高级筛选(标签/地区/消费范围/交易状态)
- 分页加载和无限滚动
- 批量操作(导出/删除/标签管理)

**搜索功能**:
- 全文搜索(姓名/电话/邮箱/地址/备注)
- 模糊匹配和智能提示
- 搜索历史记录
- 保存常用搜索条件

#### 2.5 客户详情页面
**信息展示**:
- 客户基本信息卡片
- 交易历史时间轴
- 购买商品统计分析
- 客户价值评估(RFM模型)
- 沟通记录和备注历史

**操作功能**:
- 编辑客户信息
- 创建新交易
- 添加沟通记录
- 设置提醒事项
- 发送消息通知

### 3. 交易管理模块

#### 3.1 交易生命周期管理
**交易状态**:
- 🔄 进行中 (默认状态)
- ✅ 已完结 (所有订单完成并收款)
- ❌ 失败 (交易取消，需记录原因)
- 🔒 暂停 (临时暂停，可恢复)

**状态流转规则**:
- 状态变更需要操作确认
- 每次状态变更记录时间戳和操作人
- 失败状态需要选择或输入失败原因
- 状态变更自动通知相关人员

#### 3.2 订单管理
**订单状态管理**:
- 📝 草稿 (正在编辑)
- 🔄 进行中 (已确认)
- 🚚 配送中 (部分或全部商品在配送)
- 📦 邮寄中 (部分或全部商品在邮寄)
- ✅ 已完结 (订单完成)
- ❌ 失败 (订单取消)

**订单详情管理**:
- 商品列表(数量/价格/折扣/小计)
- 订单总额计算(含税/运费)
- 订单备注和特殊要求
- 订单创建和修改历史
- 订单附件(图片/文档)

#### 3.3 商品管理
**商品添加方式**:
- 从商品库选择添加
- 快速文本输入创建临时商品
- 扫码添加(移动端)
- 批量导入商品

**商品定价**:
- 基础价格设置
- 客户专属价格
- 数量阶梯价格
- 折扣设置(百分比/固定金额)
- 成本价记录(用于利润计算)

#### 3.4 财务管理
**定金管理**:
- 定金金额设置(固定金额/百分比)
- 定金支付时间记录
- 定金支付方式记录
- 定金退还流程和记录
- 定金转换为正式付款

**付款管理**:
- 多种支付方式(现金/转账/支付宝/微信/PayPal等)
- 分期付款支持
- 付款凭证上传
- 付款时间和金额记录
- 自动对账和差额处理

#### 3.5 操作历史记录
**详细操作日志**:
- 交易创建时间和创建人
- 订单添加/修改记录
- 商品数量和价格变更
- 状态流转历史
- 付款和退款记录
- 配送和邮寄操作记录
- 用户备注和沟通记录

**时间轴显示**:
- 按时间顺序显示所有操作
- 操作类型图标化显示
- 支持按操作类型筛选
- 导出操作历史报告

### 4. 配送和邮寄管理

#### 4.1 配送任务管理
**任务创建**:
- 从交易中选择商品创建配送任务
- 配送地址选择(客户默认地址/临时地址)
- 配送时间预约(时间段选择)
- 配送人员分配
- 配送优先级设置

**配送执行**:
- 配送路线规划和导航
- 实时位置跟踪
- 配送进度更新
- 配送完成确认(GPS位置+时间戳+照片+客户签字)
- 配送异常处理

**配送状态**:
- 📝 待配送 (已创建任务)
- 🚚 配送中 (正在配送)
- ✅ 已完成 (配送成功)
- ❌ 配送失败 (需重新安排)
- 🔄 重新配送 (失败后重新配送)

#### 4.2 邮寄任务管理
**任务创建**:
- 从交易中选择商品创建邮寄任务
- 快递公司选择和比价
- 邮寄地址确认
- 包装要求和保险选择
- 运费计算和承担方确认

**邮寄跟踪**:
- 运单号录入和验证
- 物流状态实时查询
- 异常情况通知
- 签收确认和记录
- 运单照片和凭证保存

### 5. 商品管理模块

#### 5.1 商品信息管理
**基础信息**:
- 商品名称(必填)
- 品牌信息
- 商品分类(多级分类支持)
- 商品描述和详情
- 商品规格参数(颜色/尺寸/型号等)
- 商品条码/SKU
- 创建和更新时间

**价格管理**:
- 成本价格(进货价)
- 建议零售价
- 客户群体定价(VIP价/普通价等)
- 促销价格和时间段
- 价格历史记录

**媒体资源**:
- 商品主图和详情图(多图上传)
- 商品视频介绍
- 商品3D展示(可选)
- 社交媒体链接(Instagram/Facebook/TikTok等)
- 商品相关文档(说明书/证书等)

#### 5.2 库存管理
**库存跟踪**:
- 实时库存数量
- 库存预警设置(最低库存阈值)
- 库存变动记录(进货/销售/损耗/盘点)
- 批次管理(生产日期/有效期)
- 库存盘点功能

**补货管理**:
- 自动补货提醒
- 供应商信息管理
- 采购订单创建
- 采购成本跟踪
- 到货确认和入库

#### 5.3 销售分析
**销售统计**:
- 商品销售数量和金额统计
- 销售趋势分析(日/周/月/年)
- 客户购买偏好分析
- 商品利润率计算
- 库存周转率分析

**交易历史查询**:
- 按商品查看所有交易记录
- 显示购买客户和交易详情
- 价格和折扣历史记录
- 退货和换货记录
- 客户评价和反馈

### 6. 系统功能补充

#### 6.1 用户认证和权限
**认证系统**:
- 邮箱/手机号注册登录
- 双因素认证(2FA)
- 社交账号登录(Google/Apple)
- 密码强度要求和定期更换
- 登录日志和异常检测

**权限管理**:
- 角色定义(管理员/销售员/客服等)
- 功能权限细粒度控制
- 数据访问权限管理
- 操作审计日志
- 权限变更通知

#### 6.2 数据备份和恢复
**自动备份**:
- 数据库定时备份
- 文件存储备份
- 增量备份策略
- 异地备份存储
- 备份完整性验证

**数据恢复**:
- 一键数据恢复
- 指定时间点恢复
- 选择性数据恢复
- 数据恢复测试
- 恢复操作审计

#### 6.3 通知和提醒系统
**系统通知**:
- 站内消息通知
- 邮件通知
- 短信通知(重要事项)
- 推送通知(移动端)
- 微信/钉钉集成通知

**业务提醒**:
- 订单状态变更提醒
- 付款到期提醒
- 库存预警通知
- 客户生日提醒
- 定期业务报告

#### 6.4 数据导入导出
**数据导入**:
- Excel/CSV批量导入客户
- 商品信息批量导入
- 历史交易数据迁移
- 数据格式验证和清洗
- 导入进度和结果反馈

**数据导出**:
- 自定义报表导出
- 客户信息导出
- 交易数据导出
- 财务报表导出
- 支持多种格式(Excel/PDF/CSV)

#### 6.5 移动端特性
**移动端优化**:
- 响应式设计适配
- 离线模式支持
- 数据同步机制
- 移动端专属功能
- 性能优化

**移动端专属功能**:
- 扫码添加商品
- 语音备注记录
- 拍照功能集成
- GPS定位服务
- 推送通知

---

## 🗺️ 路由页面设计

### 页面结构树
```
/ (首页/总览)
├── /dashboard (总览仪表板)
├── /customers (客户管理)
│   ├── /customers/list (客户列表)
│   ├── /customers/add (添加客户)
│   ├── /customers/[id] (客户详情)
│   ├── /customers/[id]/edit (编辑客户)
│   └── /customers/[id]/transactions (客户交易历史)
├── /transactions (交易管理)
│   ├── /transactions/list (交易列表)
│   ├── /transactions/add (创建交易)
│   ├── /transactions/[id] (交易详情)
│   ├── /transactions/[id]/edit (编辑交易)
│   └── /transactions/[id]/orders/[orderId] (订单详情)
├── /products (商品管理)
│   ├── /products/list (商品列表)
│   ├── /products/add (添加商品)
│   ├── /products/[id] (商品详情)
│   ├── /products/[id]/edit (编辑商品)
│   └── /products/[id]/sales-history (销售历史)
├── /logistics (物流管理)
│   ├── /logistics/delivery (配送管理)
│   ├── /logistics/shipping (邮寄管理)
│   ├── /logistics/delivery/[id] (配送任务详情)
│   └── /logistics/shipping/[id] (邮寄任务详情)
├── /reports (报表分析)
│   ├── /reports/sales (销售报表)
│   ├── /reports/customers (客户分析)
│   ├── /reports/products (商品分析)
│   └── /reports/financial (财务报表)
├── /settings (系统设置)
│   ├── /settings/profile (个人资料)
│   ├── /settings/business (业务设置)
│   ├── /settings/notifications (通知设置)
│   └── /settings/integrations (集成设置)
└── /auth (认证页面)
    ├── /auth/login (登录)
    ├── /auth/register (注册)
    ├── /auth/forgot-password (找回密码)
    └── /auth/verify (邮箱验证)
```

### 页面详细设计

#### 1. 总览页面 (`/dashboard`)
**页面组件**:
- 统计卡片网格(响应式布局)
- 收入趋势图表
- 热销商品排行榜
- 待处理任务列表
- 最近交易活动
- 业务预警通知面板

**交互功能**:
- 时间范围选择器
- 图表交互(hover显示详情)
- 快速操作按钮
- 拖拽排序卡片
- 实时数据更新

#### 2. 客户列表页面 (`/customers/list`)
**页面布局**:
- 搜索和筛选工具栏
- 客户列表表格(虚拟滚动)
- 分页导航
- 批量操作工具
- 快速添加按钮

**表格列定义**:
- 客户头像和姓名
- 联系方式(电话/邮箱)
- 客户标签
- 最后交易时间
- 累计消费金额
- 操作按钮

#### 3. 客户详情页面 (`/customers/[id]`)
**页面结构**:
- 客户信息卡片(头部)
- 标签页导航(基本信息/交易历史/统计分析)
- 操作按钮组(编辑/创建交易/发送消息)
- 相关活动时间轴
- 快捷操作面板

#### 4. 交易管理页面 (`/transactions/list`)
**页面功能**:
- 交易状态筛选标签
- 交易列表(卡片或表格视图)
- 高级搜索面板
- 批量状态更新
- 导出功能

**交易卡片设计**:
- 交易基本信息(客户/金额/状态)
- 订单数量和进度条
- 操作按钮
- 状态标识
- 快速查看弹窗

#### 5. 交易详情页面 (`/transactions/[id]`)
**页面布局**:
- 交易概览卡片
- 订单列表组件
- 操作历史时间轴
- 财务信息面板
- 配送/邮寄任务列表

### 移动端适配
**响应式断点**:
- 手机端: < 768px
- 平板端: 768px - 1024px  
- 桌面端: > 1024px

**移动端特殊设计**:
- 底部导航栏
- 手势操作支持
- 卡片式布局
- 侧滑菜单
- 浮动操作按钮

---

## 🗄️ 数据库结构设计

### 表结构设计

#### 1. 用户相关表

```sql
-- 用户表
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    avatar_url TEXT,
    role VARCHAR(20) DEFAULT 'user',
    is_active BOOLEAN DEFAULT true,
    email_verified BOOLEAN DEFAULT false,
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
```

#### 2. 客户管理表

```sql
-- 客户表
CREATE TABLE customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    full_name VARCHAR(100) NOT NULL,
    nickname VARCHAR(50),
    email VARCHAR(255),
    phone VARCHAR(20),
    avatar_url TEXT,
    birthday DATE,
    occupation VARCHAR(100),
    company VARCHAR(100),
    source VARCHAR(50), -- 客户来源
    referrer_id UUID REFERENCES customers(id), -- 推荐人
    notes TEXT,
    risk_level VARCHAR(20) DEFAULT 'low', -- low, medium, high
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
    customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
    address_line_1 TEXT NOT NULL,
    address_line_2 TEXT,
    city VARCHAR(50) NOT NULL,
    state VARCHAR(50),
    country VARCHAR(50) NOT NULL,
    postal_code VARCHAR(20),
    is_default BOOLEAN DEFAULT false,
    address_type VARCHAR(20) DEFAULT 'home', -- home, work, other
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 客户标签表
CREATE TABLE customer_tags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(50) UNIQUE NOT NULL,
    color VARCHAR(7) DEFAULT '#3B82F6', -- hex color
    icon VARCHAR(50),
    description TEXT,
    is_system BOOLEAN DEFAULT false, -- 系统预设标签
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
    customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
    contact_type VARCHAR(20) NOT NULL, -- email, phone
    contact_value VARCHAR(255) NOT NULL,
    is_active BOOLEAN DEFAULT true,
    added_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    removed_at TIMESTAMP WITH TIME ZONE
);
```

#### 3. 商品管理表

```sql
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
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    category_id UUID REFERENCES product_categories(id),
    name VARCHAR(200) NOT NULL,
    brand VARCHAR(100),
    sku VARCHAR(100),
    barcode VARCHAR(50),
    description TEXT,
    specifications JSONB, -- 规格参数 JSON
    cost_price DECIMAL(10,2),
    retail_price DECIMAL(10,2),
    current_stock INTEGER DEFAULT 0,
    min_stock_level INTEGER DEFAULT 0,
    max_stock_level INTEGER,
    unit VARCHAR(20) DEFAULT 'pcs', -- 计量单位
    weight DECIMAL(8,3), -- 重量(kg)
    dimensions JSONB, -- 尺寸信息 {length, width, height}
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 商品媒体表
CREATE TABLE product_media (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,
    media_type VARCHAR(20) NOT NULL, -- image, video, document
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
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,
    platform VARCHAR(50) NOT NULL, -- facebook, instagram, tiktok
    url TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 库存变动记录表
CREATE TABLE stock_movements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,
    movement_type VARCHAR(20) NOT NULL, -- in, out, adjustment, damaged
    quantity INTEGER NOT NULL,
    reference_type VARCHAR(20), -- order, purchase, adjustment
    reference_id UUID,
    notes TEXT,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### 4. 交易订单表

```sql
-- 交易表
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
    transaction_number VARCHAR(50) UNIQUE NOT NULL,
    status VARCHAR(20) DEFAULT 'in_progress', -- in_progress, completed, failed, paused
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
    transaction_id UUID REFERENCES transactions(id) ON DELETE CASCADE,
    order_number VARCHAR(50) UNIQUE NOT NULL,
    status VARCHAR(20) DEFAULT 'draft', -- draft, confirmed, in_delivery, shipped, completed, failed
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
    order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id) ON DELETE SET NULL,
    product_name VARCHAR(200) NOT NULL, -- 冗余存储，防止商品删除后丢失信息
    product_sku VARCHAR(100),
    quantity INTEGER NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    discount_type VARCHAR(20) DEFAULT 'none', -- none, percentage, fixed
    discount_value DECIMAL(10,2) DEFAULT 0,
    final_price DECIMAL(10,2) NOT NULL,
    line_total DECIMAL(12,2) NOT NULL,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 订单附件表
CREATE TABLE order_attachments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    file_url TEXT NOT NULL,
    file_type VARCHAR(50),
    file_size INTEGER,
    uploaded_by UUID REFERENCES users(id),
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### 5. 支付管理表

```sql
-- 支付记录表
CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_id UUID REFERENCES transactions(id) ON DELETE CASCADE,
    order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
    payment_type VARCHAR(20) NOT NULL, -- deposit, partial, full, refund
    payment_method VARCHAR(50) NOT NULL, -- cash, bank_transfer, paypal, stripe, etc
    amount DECIMAL(12,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    reference_number VARCHAR(100), -- 支付凭证号
    payment_proof_url TEXT, -- 支付凭证图片
    status VARCHAR(20) DEFAULT 'pending', -- pending, completed, failed, refunded
    notes TEXT,
    processed_by UUID REFERENCES users(id),
    processed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 退款记录表
CREATE TABLE refunds (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    original_payment_id UUID REFERENCES payments(id) ON DELETE CASCADE,
    amount DECIMAL(12,2) NOT NULL,
    reason TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'pending', -- pending, processed, failed
    processed_by UUID REFERENCES users(id),
    processed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### 6. 物流管理表

```sql
-- 配送任务表
CREATE TABLE delivery_tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_id UUID REFERENCES transactions(id) ON DELETE CASCADE,
    delivery_number VARCHAR(50) UNIQUE NOT NULL,
    status VARCHAR(20) DEFAULT 'pending', -- pending, in_transit, completed, failed, rescheduled
    delivery_type VARCHAR(20) DEFAULT 'standard', -- standard, express, scheduled
    scheduled_date DATE,
    scheduled_time_start TIME,
    scheduled_time_end TIME,
    delivery_address JSONB NOT NULL, -- 完整地址信息
    recipient_name VARCHAR(100) NOT NULL,
    recipient_phone VARCHAR(20),
    delivery_instructions TEXT,
    priority_level INTEGER DEFAULT 0, -- 优先级 0-10
    assigned_to UUID REFERENCES users(id),
    estimated_duration INTEGER, -- 预计配送时长(分钟)
    actual_start_time TIMESTAMP WITH TIME ZONE,
    actual_end_time TIMESTAMP WITH TIME ZONE,
    completion_photos JSONB, -- 完成照片URLs
    completion_notes TEXT,
    gps_location POINT, -- GPS坐标
    failure_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 配送商品关联表
CREATE TABLE delivery_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    delivery_task_id UUID REFERENCES delivery_tasks(id) ON DELETE CASCADE,
    order_item_id UUID REFERENCES order_items(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL,
    status VARCHAR(20) DEFAULT 'pending', -- pending, delivered, failed
    notes TEXT
);

-- 邮寄任务表
CREATE TABLE shipping_tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_id UUID REFERENCES transactions(id) ON DELETE CASCADE,
    shipping_number VARCHAR(50) UNIQUE NOT NULL,
    carrier VARCHAR(50) NOT NULL, -- 快递公司
    tracking_number VARCHAR(100), -- 运单号
    status VARCHAR(20) DEFAULT 'pending', -- pending, shipped, in_transit, delivered, failed
    shipping_method VARCHAR(50), -- 邮寄方式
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
    shipping_task_id UUID REFERENCES shipping_tasks(id) ON DELETE CASCADE,
    order_item_id UUID REFERENCES order_items(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',
    notes TEXT
);

-- 物流跟踪记录表
CREATE TABLE logistics_tracking (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_type VARCHAR(20) NOT NULL, -- delivery, shipping
    task_id UUID NOT NULL,
    status VARCHAR(50) NOT NULL,
    location VARCHAR(200),
    description TEXT,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### 7. 系统日志表

```sql
-- 操作日志表
CREATE TABLE activity_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    entity_type VARCHAR(50) NOT NULL, -- transaction, order, customer, product
    entity_id UUID NOT NULL,
    action VARCHAR(50) NOT NULL, -- create, update, delete, status_change
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 系统通知表
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL, -- order_update, payment_received, stock_alert
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    data JSONB, -- 相关数据
    is_read BOOLEAN DEFAULT false,
    read_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 业务提醒表
CREATE TABLE business_reminders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    reminder_type VARCHAR(50) NOT NULL, -- birthday, payment_due, stock_alert
    title VARCHAR(200) NOT NULL,
    description TEXT,
    target_entity_type VARCHAR(50), -- customer, transaction, product
    target_entity_id UUID,
    scheduled_at TIMESTAMP WITH TIME ZONE NOT NULL,
    status VARCHAR(20) DEFAULT 'pending', -- pending, sent, completed, cancelled
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 索引优化

```sql
-- 性能关键索引
CREATE INDEX idx_customers_user_id ON customers(user_id);
CREATE INDEX idx_customers_email ON customers(email);
CREATE INDEX idx_customers_phone ON customers(phone);
CREATE INDEX idx_customers_last_transaction ON customers(last_transaction_at);

CREATE INDEX idx_transactions_customer_id ON transactions(customer_id);
CREATE INDEX idx_transactions_status ON transactions(status);
CREATE INDEX idx_transactions_created_at ON transactions(created_at);

CREATE INDEX idx_orders_transaction_id ON orders(transaction_id);
CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_order_items_product_id ON order_items(product_id);

CREATE INDEX idx_products_user_id ON products(user_id);
CREATE INDEX idx_products_name_gin ON products USING gin(to_tsvector('english', name));
CREATE INDEX idx_products_sku ON products(sku);

CREATE INDEX idx_delivery_tasks_status ON delivery_tasks(status);
CREATE INDEX idx_delivery_tasks_scheduled ON delivery_tasks(scheduled_date);
CREATE INDEX idx_shipping_tasks_tracking ON shipping_tasks(tracking_number);

CREATE INDEX idx_activity_logs_entity ON activity_logs(entity_type, entity_id);
CREATE INDEX idx_activity_logs_user_created ON activity_logs(user_id, created_at);

-- 复合索引
CREATE INDEX idx_customers_user_active ON customers(user_id, is_active);
CREATE INDEX idx_transactions_user_status ON transactions(user_id, status);
CREATE INDEX idx_products_user_active ON products(user_id, is_active);
```

### 数据约束和触发器

```sql
-- 客户默认地址唯一约束
CREATE UNIQUE INDEX idx_customer_default_address 
ON customer_addresses(customer_id) 
WHERE is_default = true;

-- 商品主图唯一约束  
CREATE UNIQUE INDEX idx_product_primary_media
ON product_media(product_id) 
WHERE is_primary = true AND media_type = 'image';

-- 更新客户最后交易时间的触发器
CREATE OR REPLACE FUNCTION update_customer_last_transaction()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE customers 
    SET 
        last_transaction_at = NEW.created_at,
        total_transactions = total_transactions + 1
    WHERE id = NEW.customer_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_customer_last_transaction
    AFTER INSERT ON transactions
    FOR EACH ROW
    EXECUTE FUNCTION update_customer_last_transaction();

-- 更新交易总金额的触发器
CREATE OR REPLACE FUNCTION update_transaction_totals()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE transactions 
    SET 
        total_amount = (
            SELECT COALESCE(SUM(total_amount), 0) 
            FROM orders 
            WHERE transaction_id = NEW.transaction_id
        ),
        updated_at = NOW()
    WHERE id = NEW.transaction_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_transaction_totals
    AFTER INSERT OR UPDATE OR DELETE ON orders
    FOR EACH ROW
    EXECUTE FUNCTION update_transaction_totals();
```

---

## 🚀 实施计划

### 阶段一：项目基础搭建 (1-2周)

#### 1.1 环境配置和项目初始化
**任务清单**:
- [x] Next.js 15项目脚手架搭建
- [x] Shadow UI组件库集成
- [ ] Supabase项目创建和配置
- [ ] Redis实例配置
- [ ] Vercel部署环境配置
- [ ] 代码规范和ESLint配置
- [ ] Git工作流配置

**验证标准**:
- ✅ 本地开发环境正常启动
- ✅ Supabase连接测试通过
- ✅ Redis连接测试通过
- ✅ 基础页面路由正常访问
- ✅ 代码提交和部署流程验证

#### 1.2 数据库设计和迁移
**任务清单**:
- [ ] 数据库表结构创建
- [ ] 初始化数据脚本编写
- [ ] 数据库索引优化
- [ ] 触发器和约束设置
- [ ] 数据备份策略配置

**验证标准**:
- ✅ 所有数据表创建成功
- ✅ 外键约束正常工作
- ✅ 索引性能测试通过
- ✅ 初始数据导入成功
- ✅ 备份恢复流程验证

#### 1.3 认证授权系统
**任务清单**:
- [ ] Supabase Auth集成
- [ ] 用户注册登录流程
- [ ] 角色权限管理
- [ ] 会话管理和安全设置
- [ ] 双因素认证(可选)

**验证标准**:
- ✅ 用户注册流程完整
- ✅ 登录状态持久化
- ✅ 权限控制正确生效
- ✅ 安全测试通过
- ✅ 异常情况处理正常

### 阶段二：核心功能开发 (3-4周)

#### 2.1 客户管理模块
**第1周任务**:
- [ ] 客户列表页面开发
- [ ] 客户添加/编辑功能
- [ ] 客户搜索和筛选
- [ ] 客户标签系统
- [ ] 客户详情页面

**验证标准**:
- ✅ 客户CRUD操作正常
- ✅ 搜索筛选功能准确
- ✅ 标签分类正确显示
- ✅ 数据验证和错误处理
- ✅ 页面响应式适配

**第2周任务**:
- [ ] 客户风险控制系统
- [ ] 客户地址管理
- [ ] 客户联系方式历史
- [ ] 客户统计分析
- [ ] 批量操作功能

#### 2.2 商品管理模块
**第2周任务**:
- [ ] 商品列表和分类
- [ ] 商品添加/编辑功能
- [ ] 商品媒体管理
- [ ] 库存管理系统
- [ ] 商品搜索功能

**验证标准**:
- ✅ 商品信息完整录入
- ✅ 图片上传正常
- ✅ 库存变动记录准确
- ✅ 搜索结果精确
- ✅ 批量导入功能正常

#### 2.3 交易订单模块
**第3-4周任务**:
- [ ] 交易创建流程
- [ ] 订单管理系统
- [ ] 商品选择和定价
- [ ] 状态流转管理
- [ ] 操作历史记录

**验证标准**:
- ✅ 交易流程完整无误
- ✅ 订单计算准确
- ✅ 状态变更正确记录
- ✅ 数据一致性保证
- ✅ 并发操作安全

### 阶段三：业务流程优化 (2-3周)

#### 3.1 支付管理系统
**第1周任务**:
- [ ] 支付方式管理
- [ ] 定金和尾款处理
- [ ] 支付凭证上传
- [ ] 退款处理流程
- [ ] 财务统计报表

#### 3.2 物流管理系统
**第2周任务**:
- [ ] 配送任务管理
- [ ] 邮寄任务管理
- [ ] 物流状态跟踪
- [ ] GPS定位集成
- [ ] 完成确认流程

#### 3.3 统计分析系统
**第3周任务**:
- [ ] 总览仪表板
- [ ] 销售数据统计
- [ ] 客户行为分析
- [ ] 商品销售分析
- [ ] 财务报表生成

### 阶段四：系统完善和优化 (2周)

#### 4.1 通知提醒系统
**任务清单**:
- [ ] 站内消息通知
- [ ] 邮件通知集成
- [ ] 业务提醒设置
- [ ] 推送通知(移动端)
- [ ] 通知偏好管理

#### 4.2 数据导入导出
**任务清单**:
- [ ] Excel/CSV导入功能
- [ ] 数据格式验证
- [ ] 批量数据处理
- [ ] 报表导出功能
- [ ] 数据同步机制

#### 4.3 移动端优化
**任务清单**:
- [ ] 响应式设计完善
- [ ] 移动端专属功能
- [ ] 离线模式支持
- [ ] 性能优化
- [ ] 用户体验优化

### 阶段五：测试部署上线 (1-2周)

#### 5.1 综合测试
**测试清单**:
- [ ] 功能测试(所有用例)
- [ ] 性能测试(负载/压力)
- [ ] 安全测试(渗透测试)
- [ ] 兼容性测试(浏览器/设备)
- [ ] 用户验收测试

#### 5.2 部署上线
**部署清单**:
- [ ] 生产环境配置
- [ ] 数据库迁移部署
- [ ] 静态资源CDN配置
- [ ] 监控告警配置
- [ ] 备份恢复验证

### 阶段六：移动端开发 (3-4周)

#### 6.1 React Native应用开发
**任务清单**:
- [ ] 项目初始化和配置
- [ ] 核心页面开发
- [ ] API集成和数据同步
- [ ] 离线模式实现
- [ ] 推送通知集成

#### 6.2 移动端专属功能
**功能清单**:
- [ ] 扫码功能
- [ ] 拍照和图片处理
- [ ] GPS定位服务
- [ ] 语音备注
- [ ] 生物识别认证

### 验收标准

#### 功能完整性验证
- ✅ 所有核心功能模块正常工作
- ✅ 用户操作流程完整无缺
- ✅ 数据一致性和完整性保证
- ✅ 异常情况正确处理
- ✅ 性能指标达到要求

#### 质量标准验证
- ✅ 代码质量达到Level 2标准(生产就绪)
- ✅ 单元测试覆盖率>80%
- ✅ E2E测试覆盖核心用例
- ✅ 安全性检查通过
- ✅ 无障碍性要求满足

#### 用户体验验证
- ✅ 界面设计符合UX标准
- ✅ 操作流程直观易用
- ✅ 响应速度满足要求
- ✅ 错误提示友好明确
- ✅ 帮助文档完整

---

## ⚡ 技术实施要点

### 性能优化策略
1. **数据库优化**: 合理索引设计、查询优化、连接池配置
2. **缓存策略**: Redis缓存热点数据、页面级缓存、API响应缓存
3. **前端优化**: 代码分割、懒加载、虚拟滚动、图片压缩
4. **CDN配置**: 静态资源分发、图片优化、全球加速

### 安全性保障
1. **认证授权**: JWT令牌、角色权限控制、API访问限制
2. **数据安全**: 数据加密、SQL注入防护、XSS防护
3. **传输安全**: HTTPS强制、API接口加密、敏感数据脱敏
4. **审计日志**: 操作记录、异常监控、安全事件告警

### 可扩展性设计
1. **架构设计**: 模块化开发、微服务架构、API版本管理
2. **数据库设计**: 分表分库策略、读写分离、数据归档
3. **服务扩展**: 负载均衡、自动扩缩容、容器化部署
4. **第三方集成**: 开放API、Webhook支持、插件系统

### 监控告警
1. **应用监控**: 性能指标、错误率、用户行为分析
2. **系统监控**: 服务器资源、数据库性能、网络状况
3. **业务监控**: 交易成功率、用户活跃度、收入统计
4. **告警机制**: 实时告警、邮件通知、短信提醒

---

**项目承诺**: 严格按照Universal Always Works™标准执行每个开发阶段，确保每个功能模块都经过完整测试验证，达到生产级可用性标准。每个里程碑完成后提供详细的验证报告和演示，确保项目质量和进度双重保障。
