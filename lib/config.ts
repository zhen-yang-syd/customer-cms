// 应用配置文件
export const config = {
  // Supabase配置
  supabase: {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://your-project.supabase.co',
    anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'your-anon-key',
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || 'your-service-role-key',
  },
  
  // Redis配置
  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379',
    password: process.env.REDIS_PASSWORD || '',
  },
  
  // 应用配置
  app: {
    url: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
    name: 'Customer CRM',
    description: '个体销售者客户关系管理系统',
  },
  
  // 上传配置
  upload: {
    maxFileSize: parseInt(process.env.NEXT_PUBLIC_MAX_FILE_SIZE || '5242880'), // 5MB
    allowedTypes: (process.env.NEXT_PUBLIC_ALLOWED_FILE_TYPES || 'image/jpeg,image/png,image/gif,image/webp').split(','),
  },
  
  // 分页配置
  pagination: {
    defaultPageSize: 10,
    maxPageSize: 100,
  },
  
  // 业务规则
  business: {
    maxTransactionsPerCustomer: 1000,
    maxOrdersPerTransaction: 50,
    maxItemsPerOrder: 100,
    defaultCurrency: 'USD',
  },
  
  // 安全配置
  security: {
    jwtSecret: process.env.NEXTAUTH_SECRET || 'change-this-in-production',
    sessionTimeout: 24 * 60 * 60 * 1000, // 24小时
    maxLoginAttempts: 5,
    lockoutDuration: 15 * 60 * 1000, // 15分钟
  },
} as const;

export type Config = typeof config;
