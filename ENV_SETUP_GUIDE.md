# 环境变量配置指南

## 🔧 必需的环境变量

创建 `.env.local` 文件并添加以下配置：

### 1. Supabase 配置（核心必需）
```env
# Supabase 项目配置
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
```

**获取方式**：
1. 访问 [supabase.com](https://supabase.com) 创建项目
2. 在项目设置 → API 中获取：
   - `URL`: Project URL
   - `anon key`: Project API keys → anon/public
   - `service_role key`: Project API keys → service_role (⚠️ 保密)

### 2. Redis 配置（可选，用于缓存）
```env
# Redis 配置（本地开发可选）
REDIS_URL=redis://localhost:6379
REDIS_PASSWORD=
```

**本地开发**：
- 可不配置，系统会优雅降级
- 生产环境建议使用 Upstash 或 Redis Cloud

### 3. 应用配置
```env
# 应用基础配置
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXTAUTH_SECRET=your-random-secret-key-change-in-production
NODE_ENV=development
```

### 4. 文件上传配置（可选）
```env
# 文件上传限制
NEXT_PUBLIC_MAX_FILE_SIZE=5242880
NEXT_PUBLIC_ALLOWED_FILE_TYPES=image/jpeg,image/png,image/gif,image/webp
```

### 5. 邮件配置（未来功能，可选）
```env
# 邮件服务配置（暂未使用）
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
FROM_EMAIL=
```

---

## 🚀 最小启动配置

**最少只需要配置这3个变量就能启动系统**：

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

其他变量都有合理的默认值。

---

## 📋 配置验证清单

### 开发环境验证：
- [ ] `.env.local` 文件已创建
- [ ] Supabase URL 格式正确
- [ ] Supabase keys 已正确配置
- [ ] 本地服务器正常启动
- [ ] API健康检查通过：`/api/health`

### 生产环境验证：
- [ ] 所有环境变量在 Vercel 中配置
- [ ] NEXTAUTH_SECRET 使用强随机密钥
- [ ] Supabase RLS 策略已配置
- [ ] Redis 连接测试通过
- [ ] 文件上传限制合理设置

---

## ⚙️ Vercel 部署配置

在 Vercel 项目设置中添加环境变量：

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app
NEXTAUTH_SECRET=your-production-secret
REDIS_URL=redis://your-redis-provider.com:6379
REDIS_PASSWORD=your-redis-password
```

---

## 🔒 安全注意事项

### 公开变量（NEXT_PUBLIC_*）
- ✅ 可以在客户端代码中使用
- ✅ 会暴露在浏览器中
- ⚠️ 不要放敏感信息

### 私有变量
- 🔒 只在服务器端使用
- 🔒 不会暴露给客户端
- ⚠️ SERVICE_ROLE_KEY 具有管理员权限，务必保密

### 推荐做法
- 开发环境：`.env.local`（不提交到 Git）
- 生产环境：Vercel 环境变量设置
- 密钥生成：使用 `openssl rand -base64 32` 生成随机密钥
