# Shadow UI 设计系统规范文档

基于 Next.js 15 + TailwindCSS v4 + shadcn/ui 的现代化 Shadow UI 设计系统，采用新拟态风格的完整实现指南。

## 📋 目录

- [技术栈与环境](#技术栈与环境)
- [设计原则](#设计原则)
- [颜色系统](#颜色系统)
- [核心样式实现](#核心样式实现)
- [组件规范](#组件规范)
- [实现指南](#实现指南)
- [使用示例](#使用示例)

## 🚀 技术栈与环境

### 核心技术栈
```json
{
  "framework": "Next.js 15.5.2",
  "react": "19.1.0",
  "styling": "TailwindCSS v4",
  "ui-library": "shadcn/ui",
  "icons": "lucide-react",
  "animation": "framer-motion 12.23.12",
  "utils": {
    "cn": "tailwind-merge + clsx",
    "variants": "class-variance-authority"
  }
}
```

### shadcn/ui 配置
```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "rsc": true,
  "tsx": true,
  "tailwind": {
    "config": "tailwind.config.ts",
    "css": "app/globals.css",
    "baseColor": "slate",
    "cssVariables": true,
    "prefix": ""
  },
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui",
    "lib": "@/lib",
    "hooks": "@/hooks"
  },
  "iconLibrary": "lucide"
}
```

### 依赖包要求
```bash
npm install @radix-ui/react-slot @radix-ui/react-label @radix-ui/react-select @radix-ui/react-switch @radix-ui/react-toast
npm install class-variance-authority clsx tailwind-merge lucide-react
```

## 🎨 设计原则

### 1. 新拟态设计 (Neumorphism)
- 使用柔和的阴影和高光营造立体感
- 背景渐变与阴影相结合
- 强调交互反馈的视觉变化

### 2. 视觉层次
- 通过阴影深度表达层级关系
- 渐变背景增强质感
- 交互状态明确可见

### 3. 响应式设计
- 支持 sm/md/lg 三种尺寸变体
- 移动端友好的触摸交互
- 自适应布局

### 4. 无障碍性
- 保持足够的对比度
- 支持键盘导航
- 语义化HTML结构

## 🌈 颜色系统

### OKLCH 颜色方案
使用现代的 OKLCH 颜色空间，提供更精确的颜色控制：

```css
:root {
  /* 基础颜色 */
  --background: oklch(1 0 0);           /* 纯白背景 */
  --foreground: oklch(0.145 0 0);       /* 深灰文本 */
  
  /* 卡片与弹出层 */
  --card: oklch(1 0 0);                 /* 卡片背景 */
  --card-foreground: oklch(0.145 0 0);  /* 卡片文本 */
  --popover: oklch(1 0 0);              /* 弹出层背景 */
  --popover-foreground: oklch(0.145 0 0); /* 弹出层文本 */
  
  /* 主色调 */
  --primary: oklch(0.205 0 0);          /* 深灰主色 */
  --primary-foreground: oklch(0.985 0 0); /* 主色文本 */
  
  /* 辅助色调 */
  --secondary: oklch(0.97 0 0);         /* 浅灰辅助 */
  --secondary-foreground: oklch(0.205 0 0); /* 辅助色文本 */
  
  /* 状态色调 */
  --muted: oklch(0.97 0 0);             /* 静音色 */
  --muted-foreground: oklch(0.556 0 0); /* 静音文本 */
  --destructive: oklch(0.577 0.245 27.325); /* 危险色 */
  
  /* 边框与输入框 */
  --border: oklch(0.922 0 0);           /* 边框色 */
  --input: oklch(0.922 0 0);            /* 输入框边框 */
  --ring: oklch(0.708 0 0);             /* 焦点环 */
  
  /* 图表色彩 */
  --chart-1: oklch(0.646 0.222 41.116); /* 橙黄色 */
  --chart-2: oklch(0.6 0.118 184.704);   /* 青色 */
  --chart-3: oklch(0.398 0.07 227.392);  /* 深蓝色 */
  --chart-4: oklch(0.828 0.189 84.429);  /* 浅绿色 */
  --chart-5: oklch(0.769 0.188 70.08);   /* 黄绿色 */
  
  /* Shadow UI 专用令牌 */
  --form-input-background-gradient: linear-gradient(0deg, #fff, #f3f5f8);
  --form-input-shadow: 2px 2px 5px 0 rgba(55, 99, 170, 0.11), -2px -2px 5px 0 #fff;
  --styled-button-shadow-active: inset 1px 1px 5px 0 rgba(55, 99, 170, 0.11), -1px -1px 5px 0 #fff;
  --styled-button-background-gradient: linear-gradient(180deg, rgba(169, 163, 194, 0.2) 0%, rgba(169, 163, 194, 0.048) 100%);
}
```

### 深色模式支持
```css
.dark {
  --background: oklch(0.145 0 0);
  --foreground: oklch(0.985 0 0);
  --card: oklch(0.205 0 0);
  --card-foreground: oklch(0.985 0 0);
  --primary: oklch(0.922 0 0);
  --primary-foreground: oklch(0.205 0 0);
  --secondary: oklch(0.269 0 0);
  --secondary-foreground: oklch(0.985 0 0);
  --muted: oklch(0.269 0 0);
  --muted-foreground: oklch(0.708 0 0);
  --accent: oklch(0.269 0 0);
  --accent-foreground: oklch(0.985 0 0);
  --destructive: oklch(0.704 0.191 22.216);
  --border: oklch(1 0 0 / 10%);
  --input: oklch(1 0 0 / 15%);
  --ring: oklch(0.556 0 0);
}
```

### 字体系统
```css
body {
  font-family: var(--font-geist-sans), ui-sans-serif, system-ui, -apple-system,
    "Hiragino Kaku Gothic ProN", "Hiragino Sans", "Noto Sans JP",
    "Yu Gothic", "YuGothic", Meiryo, "Segoe UI", Roboto, "Helvetica Neue",
    Helvetica, Arial, "PingFang SC", "Microsoft YaHei", sans-serif;
}
```

### 圆角系统
```css
:root {
  --radius: 0.625rem; /* 10px - 默认圆角 */
  --radius-sm: calc(var(--radius) - 4px); /* 6px */
  --radius-md: calc(var(--radius) - 2px); /* 8px */
  --radius-lg: var(--radius);             /* 10px */
  --radius-xl: calc(var(--radius) + 4px); /* 14px */
}
```

## 🏗️ 核心样式实现

### 基础 Shadow 原语
```css
/* Shadow Box - 容器样式 */
.shadow-box {
  outline: none;
  background: var(--form-input-background-gradient);
  box-shadow: var(--form-input-shadow);
  border: 1px solid var(--border);
  transition: all 0.2s ease;
}

/* Shadow Button - 按钮样式 */
.shadow-button {
  color: black;
  outline: none;
  background-image: var(--shadow-button-background-gradient);
  box-shadow: var(--shadow-button-shadow);
  --shadow-button-background-gradient: linear-gradient(0deg, #fff, #f3f5f8);
  --shadow-button-shadow: 2px 2px 5px 0 #3763aa1c, -1px -1px 0px 0 #fff;
  cursor: pointer;
  transition: all 0.2s ease;
  border: none;
}

.shadow-button:active {
  box-shadow: var(--styled-button-shadow-active);
}

.shadow-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
```

### 输入框样式
```css
.shadow-input,
.shadow-textarea,
.shadow-select {
  color: black;
  outline: none;
  background-image: var(--shadow-button-background-gradient);
  box-shadow: var(--shadow-button-shadow);
  --shadow-button-background-gradient: linear-gradient(0deg, #fff, #f3f5f8);
  --shadow-button-shadow: 2px 2px 5px 0 #3763aa1c, -1px -1px 0px 0 #fff;
  transition: all 0.2s ease;
  border: none;
  position: relative;
}

.shadow-input:focus,
.shadow-input:active,
.shadow-textarea:focus,
.shadow-textarea:active {
  box-shadow: var(--styled-button-shadow-active);
  outline: none;
}
```

### 选择框特殊样式
```css
.shadow-select {
  appearance: none !important;
  -webkit-appearance: none !important;
  background-image: var(--shadow-button-background-gradient), 
                    url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="%23666" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>') !important;
  background-repeat: no-repeat, no-repeat !important;
  background-position: 0 0, right 12px center !important;
  background-size: auto, 16px !important;
  padding-right: 40px !important;
}

.shadow-select:active {
  box-shadow: var(--styled-button-shadow-active);
}
```

### 尺寸变体系统

#### 默认尺寸 (md)
```css
.shadow-button,
.shadow-input,
.shadow-textarea {
  font-size: 1rem;        /* 16px */
  padding: 0.75rem 1rem;  /* 12px 16px */
  line-height: 1.5;
}

.shadow-select {
  font-size: 1rem;
  padding: 0.75rem 1rem;
  padding-right: 40px !important;
  line-height: 1.5;
}
```

#### 小尺寸 (sm)
```css
.shadow-button-sm,
.shadow-input-sm,
.shadow-textarea-sm {
  font-size: 0.875rem !important;    /* 14px */
  padding: 0.5rem 0.75rem !important; /* 8px 12px */
  line-height: 1.25 !important;
}

.shadow-select-sm {
  font-size: 0.875rem !important;
  padding: 0.5rem 0.75rem !important;
  padding-right: 32px !important;
  background-size: auto, 14px !important;
  background-position: 0 0, right 8px center !important;
}
```

#### 大尺寸 (lg)
```css
.shadow-button-lg,
.shadow-input-lg,
.shadow-textarea-lg {
  font-size: 1.125rem !important;     /* 18px */
  padding: 1rem 1.25rem !important;   /* 16px 20px */
  line-height: 1.5 !important;
}

.shadow-select-lg {
  font-size: 1.125rem !important;
  padding: 1rem 1.25rem !important;
  padding-right: 48px !important;
  background-size: auto, 18px !important;
  background-position: 0 0, right 16px center !important;
}
```

### Switch 开关组件
```css
.shadow-switch {
  position: relative;
  display: inline-block;
  width: 48px;
  height: 24px;
  border: none;
  outline: none;
  cursor: pointer;
  transition: all 0.3s ease;
  border-radius: 12px;
  background-image: var(--shadow-button-background-gradient);
  box-shadow: var(--shadow-button-shadow);
  --shadow-button-background-gradient: linear-gradient(0deg, #e2e8f0, #f8fafc);
  --shadow-button-shadow: 2px 2px 5px 0 #3763aa1c, -1px -1px 0px 0 #fff;
  appearance: none;
}

.shadow-switch:checked {
  background-image: linear-gradient(0deg, #22c55e, #16a34a);
  box-shadow: inset 2px 2px 5px 0 #15803d33, -1px -1px 0px 0 #fff;
}

.shadow-switch::before {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background-image: linear-gradient(145deg, #fff, #f3f5f8);
  box-shadow: 1px 1px 3px 0 rgba(0,0,0,0.2), -0.5px -0.5px 1px 0 rgba(255,255,255,0.8);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  transform: translateX(0);
}

.shadow-switch:checked::before {
  transform: translateX(24px);
  background-image: linear-gradient(145deg, #fff, #f0fff4);
}

/* Switch 小尺寸变体 */
.shadow-switch-sm {
  width: 36px;
  height: 18px;
  border-radius: 9px;
  --shadow-button-shadow: 1.5px 1.5px 4px 0 #3763aa1c, -0.5px -0.5px 0px 0 #fff;
}

.shadow-switch-sm::before {
  width: 14px;
  height: 14px;
}

.shadow-switch-sm:checked::before {
  transform: translateX(18px);
}

/* Switch 大尺寸变体 */
.shadow-switch-lg {
  width: 64px;
  height: 32px;
  border-radius: 16px;
  --shadow-button-shadow: 3px 3px 6px 0 #3763aa1c, -1.5px -1.5px 0px 0 #fff;
}

.shadow-switch-lg::before {
  width: 28px;
  height: 28px;
}

.shadow-switch-lg:checked::before {
  transform: translateX(32px);
}
```

### Toast 通知组件
```css
.shadow-toast {
  position: relative;
  padding: 16px 20px;
  border-radius: 12px;
  border: none;
  background-image: linear-gradient(135deg, #fff, #f8fafc);
  box-shadow: 4px 4px 12px 0 #3763aa20, -2px -2px 4px 0 #fff;
  color: #1f2937;
  font-size: 14px;
  line-height: 1.5;
  min-width: 320px;
  max-width: 480px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

/* Toast 状态变体 */
.shadow-toast.success {
  background-image: linear-gradient(135deg, #f0fff4, #dcfce7);
  border-left: 4px solid #22c55e;
}

.shadow-toast.error {
  background-image: linear-gradient(135deg, #fef2f2, #fecaca);
  border-left: 4px solid #ef4444;
}

.shadow-toast.warning {
  background-image: linear-gradient(135deg, #fffbeb, #fed7aa);
  border-left: 4px solid #f59e0b;
}

.shadow-toast.info {
  background-image: linear-gradient(135deg, #eff6ff, #dbeafe);
  border-left: 4px solid #3b82f6;
}

/* Toast 动画 */
.shadow-toast[data-state="open"] {
  animation: toast-slide-in 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.shadow-toast[data-state="closed"] {
  animation: toast-slide-out 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

@keyframes toast-slide-in {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

@keyframes toast-slide-out {
  from {
    transform: translateX(0);
    opacity: 1;
  }
  to {
    transform: translateX(100%);
    opacity: 0;
  }
}
```

### 表格样式
```css
.shadow-table-container {
  padding: 20px;
  border-radius: 12px;
  background-image: linear-gradient(135deg, #fff, #f8fafc);
  box-shadow: 4px 4px 16px 0 #3763aa18, -2px -2px 6px 0 #fff;
  transition: all 0.3s ease;
}

.shadow-table-container:hover {
  box-shadow: 6px 6px 20px 0 #3763aa20, -3px -3px 8px 0 #fff;
}

.shadow-table {
  width: 100%;
  background: transparent;
  border-collapse: separate;
  border-spacing: 0;
}

.shadow-table-header {
  background-image: linear-gradient(135deg, #f8fafc, #f1f5f9);
  border-radius: 8px 8px 0 0;
  box-shadow: inset 0 1px 3px 0 rgba(0, 0, 0, 0.1);
}

.shadow-table-header th {
  padding: 12px 16px;
  text-align: left;
  font-weight: 600;
  font-size: 14px;
  color: #374151;
  border-bottom: 1px solid #e5e7eb;
}

.shadow-table-row {
  transition: all 0.2s ease;
  border-bottom: 1px solid #f3f4f6;
}

.shadow-table-row:hover {
  background-image: linear-gradient(135deg, rgba(59, 130, 246, 0.05), rgba(99, 102, 241, 0.05));
  box-shadow: inset 0 1px 3px 0 rgba(59, 130, 246, 0.1);
}

.shadow-table-cell {
  padding: 12px 16px;
  font-size: 14px;
  color: #374151;
  vertical-align: middle;
}

/* 表格尺寸变体 */
.shadow-table-sm .shadow-table-header th,
.shadow-table-sm .shadow-table-cell {
  padding: 8px 12px;
  font-size: 12px;
}

.shadow-table-lg .shadow-table-header th,
.shadow-table-lg .shadow-table-cell {
  padding: 16px 20px;
  font-size: 16px;
}
```

### 图表容器样式
```css
.shadow-chart {
  padding: 20px;
  border-radius: 12px;
  background-image: linear-gradient(135deg, #fff, #f8fafc);
  box-shadow: 4px 4px 16px 0 #3763aa18, -2px -2px 6px 0 #fff;
  position: relative;
  overflow: hidden;
  transition: all 0.3s ease;
}

.shadow-chart:hover {
  box-shadow: 6px 6px 20px 0 #3763aa20, -3px -3px 8px 0 #fff;
  transform: translateY(-2px);
}

.shadow-chart .chart-title {
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 16px;
  text-align: center;
}
```

## 📦 组件规范

### 1. ShadowButton 组件

#### TypeScript 接口
```tsx
interface ShadowButtonProps extends ButtonProps {
  shadowVariant?: 'default' | 'success' | 'warning' | 'danger';
}
```

#### 实现代码
```tsx
'use client';

import * as React from "react";
import { Button, type ButtonProps } from "./button";
import { cn } from "@/lib/utils";

const ShadowButton = React.forwardRef<HTMLButtonElement, ShadowButtonProps>(
  ({ className, shadowVariant = 'default', ...props }, ref) => {
    const shadowStyles = {
      default: "shadow-button",
      success: "shadow-button bg-green-50 hover:bg-green-100 text-green-800",
      warning: "shadow-button bg-amber-50 hover:bg-amber-100 text-amber-800", 
      danger: "shadow-button bg-red-50 hover:bg-red-100 text-red-800"
    };

    return (
      <Button
        ref={ref}
        className={cn(shadowStyles[shadowVariant], "border-none", className)}
        {...props}
      />
    );
  }
);
ShadowButton.displayName = "ShadowButton";

export { ShadowButton };
```

#### 使用示例
```tsx
<ShadowButton>默认按钮</ShadowButton>
<ShadowButton shadowVariant="success" size="sm">成功按钮</ShadowButton>
<ShadowButton shadowVariant="danger" size="lg" disabled>禁用按钮</ShadowButton>
```

### 2. ShadowInput 组件

#### TypeScript 接口
```tsx
interface ShadowInputProps extends InputProps {
  shadowVariant?: 'default' | 'error';
}
```

#### 实现代码
```tsx
const ShadowInput = React.forwardRef<HTMLInputElement, ShadowInputProps>(
  ({ className, shadowVariant = 'default', ...props }, ref) => {
    const shadowStyles = {
      default: "shadow-input",
      error: "shadow-input !shadow-red-200 !border-red-300"
    };

    return (
      <Input
        ref={ref}
        className={cn(shadowStyles[shadowVariant], "border-none", className)}
        {...props}
      />
    );
  }
);
ShadowInput.displayName = "ShadowInput";

export { ShadowInput };
```

### 3. ShadowSelect 组件

#### 实现代码
```tsx
interface ShadowSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  options: { value: string; label: string }[];
  placeholder?: string;
}

const ShadowSelect = React.forwardRef<HTMLSelectElement, ShadowSelectProps>(
  ({ className, options, placeholder, ...props }, ref) => {
    return (
      <select
        ref={ref}
        className={cn("shadow-select", className)}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    );
  }
);
ShadowSelect.displayName = "ShadowSelect";

export { ShadowSelect };
```

### 4. ShadowSwitch 组件

#### TypeScript 接口
```tsx
interface ShadowSwitchProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  className?: string;
  id?: string;
}
```

#### 实现代码
```tsx
'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';

export function ShadowSwitch({
  checked: controlledChecked,
  defaultChecked = false,
  onChange,
  disabled = false,
  size = 'md',
  label,
  className,
  id,
}: ShadowSwitchProps) {
  const [internalChecked, setInternalChecked] = useState(defaultChecked);
  
  const isChecked = controlledChecked !== undefined ? controlledChecked : internalChecked;
  
  const handleToggle = () => {
    if (disabled) return;
    
    const newChecked = !isChecked;
    if (controlledChecked === undefined) {
      setInternalChecked(newChecked);
    }
    onChange?.(newChecked);
  };

  const sizeClasses = {
    sm: 'shadow-switch-sm',
    md: 'shadow-switch',
    lg: 'shadow-switch-lg'
  };

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {label && (
        <label
          htmlFor={id}
          className={cn(
            "text-sm font-medium cursor-pointer select-none",
            disabled && "opacity-50 cursor-not-allowed"
          )}
        >
          {label}
        </label>
      )}
      <input
        id={id}
        type="checkbox"
        checked={isChecked}
        onChange={handleToggle}
        disabled={disabled}
        className={cn(sizeClasses[size], "appearance-none")}
      />
    </div>
  );
}
```

### 5. ShadowTable 组件

#### TypeScript 接口
```tsx
export interface Column<T> {
  key: keyof T;
  header: string;
  sortable?: boolean;
  render?: (value: T[keyof T], row: T) => React.ReactNode;
  className?: string;
}

interface ShadowTableProps<T> {
  title?: string;
  subtitle?: string;
  data: T[];
  columns: Column<T>[];
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  onRowClick?: (row: T) => void;
  getRowStatus?: (row: T) => 'success' | 'error' | 'warning' | null;
}
```

#### 实现代码
```tsx
'use client';

import { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';

type SortDirection = 'asc' | 'desc' | null;

export function ShadowTable<T>({
  title,
  subtitle,
  data,
  columns,
  size = 'md',
  className,
  onRowClick,
  getRowStatus
}: ShadowTableProps<T>) {
  const [sortConfig, setSortConfig] = useState<{
    key: keyof T | null;
    direction: SortDirection;
  }>({ key: null, direction: null });

  const handleSort = (key: keyof T) => {
    let direction: SortDirection = 'asc';
    
    if (sortConfig.key === key) {
      if (sortConfig.direction === 'asc') {
        direction = 'desc';
      } else if (sortConfig.direction === 'desc') {
        direction = null;
      }
    }
    
    setSortConfig({ key: direction ? key : null, direction });
  };

  const sortedData = [...data].sort((a, b) => {
    if (!sortConfig.key || !sortConfig.direction) return 0;

    const aValue = a[sortConfig.key];
    const bValue = b[sortConfig.key];

    if (aValue === bValue) return 0;

    const isAsc = sortConfig.direction === 'asc';
    
    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return isAsc ? aValue - bValue : bValue - aValue;
    }
    
    const aString = String(aValue).toLowerCase();
    const bString = String(bValue).toLowerCase();
    
    if (aString < bString) return isAsc ? -1 : 1;
    if (aString > bString) return isAsc ? 1 : -1;
    
    return 0;
  });

  const sizeClasses = {
    sm: 'shadow-table-sm',
    md: '',
    lg: 'shadow-table-lg'
  };

  return (
    <div className={cn('shadow-table-container', className)}>
      {title && (
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
          {subtitle && (
            <p className="text-sm text-gray-600 mt-1">{subtitle}</p>
          )}
        </div>
      )}
      
      <div className="overflow-x-auto">
        <Table className={cn('shadow-table', sizeClasses[size])}>
          <TableHeader className="shadow-table-header">
            <TableRow>
              {columns.map((column) => (
                <TableHead
                  key={String(column.key)}
                  className={cn(
                    'shadow-table-header-cell',
                    column.sortable && 'cursor-pointer hover:bg-gray-50',
                    column.className
                  )}
                  onClick={column.sortable ? () => handleSort(column.key) : undefined}
                >
                  {column.header}
                  {column.sortable && sortConfig.key === column.key && (
                    <span className="ml-1">
                      {sortConfig.direction === 'asc' ? '↑' : '↓'}
                    </span>
                  )}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody className="shadow-table-body">
            {sortedData.map((row, index) => {
              const rowStatus = getRowStatus?.(row);
              return (
                <TableRow
                  key={index}
                  className={cn(
                    'shadow-table-row',
                    rowStatus && rowStatus,
                    onRowClick && 'cursor-pointer'
                  )}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                >
                  {columns.map((column) => (
                    <TableCell
                      key={String(column.key)}
                      className={cn('shadow-table-cell', column.className)}
                    >
                      {column.render 
                        ? column.render(row[column.key], row)
                        : String(row[column.key] || '')
                      }
                    </TableCell>
                  ))}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
```

## 🛠️ 实现指南

### 1. 项目初始化

#### 安装依赖
```bash
# 核心框架
npm install next@15.5.2 react@19.1.0 react-dom@19.1.0

# UI 相关
npm install @radix-ui/react-slot @radix-ui/react-label @radix-ui/react-select
npm install @radix-ui/react-switch @radix-ui/react-toast
npm install class-variance-authority clsx tailwind-merge lucide-react

# 开发依赖
npm install -D tailwindcss@^4 @tailwindcss/postcss typescript @types/react @types/node
```

#### shadcn/ui 初始化
```bash
npx shadcn-ui@latest init
```

选择配置：
- Style: New York
- Base color: Slate
- CSS variables: Yes

### 2. 文件结构设置

```
project/
├── components/
│   ├── ui/
│   │   ├── button.tsx              # shadcn Button
│   │   ├── input.tsx               # shadcn Input
│   │   ├── select.tsx              # shadcn Select
│   │   ├── shadow-variants.tsx     # Shadow 变体组件
│   │   ├── shadow-table.tsx        # Shadow Table 组件
│   │   └── ...
│   ├── shadow-switch.tsx           # Shadow Switch 组件
│   └── shadow-examples.tsx         # 使用示例
├── lib/
│   └── utils.ts                    # cn 工具函数
├── app/
│   ├── globals.css                 # 全局样式
│   └── layout.tsx                  # 根布局
└── components.json                 # shadcn 配置
```

### 3. 全局样式配置 (app/globals.css)

完整的 CSS 配置需要包含：

```css
@import "tailwindcss";

@custom-variant dark (&:is(.dark *));

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --font-sans: var(--font-geist-sans);
  --font-mono: var(--font-geist-mono);
  /* 所有其他颜色令牌 */
}

:root {
  --radius: 0.625rem;
  /* 所有颜色变量 */
  /* Shadow UI 专用令牌 */
}

.dark {
  /* 深色模式变量 */
}

@layer base {
  * {
    @apply border-border outline-ring/50;
  }
  body {
    @apply bg-background text-foreground;
  }
}

/* 所有 Shadow 样式类定义 */
.shadow-box { /* ... */ }
.shadow-button { /* ... */ }
.shadow-input { /* ... */ }
/* 等等... */
```

### 4. 工具函数 (lib/utils.ts)

```tsx
import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

### 5. 组件实现步骤

#### 步骤 1: 创建基础 shadcn 组件
```bash
npx shadcn-ui@latest add button input select switch toast table
```

#### 步骤 2: 创建 Shadow 变体组件
按照规范文档中的接口和实现代码创建各组件。

#### 步骤 3: 样式测试与调优
创建示例页面测试所有组件的各种状态和尺寸。

## 📖 使用示例

### 完整表单示例
```tsx
import { ShadowButton, ShadowInput, ShadowSelect, ShadowBox } from '@/components/ui/shadow-variants';
import { ShadowSwitch } from '@/components/shadow-switch';

function ContactForm() {
  return (
    <ShadowBox className="max-w-md mx-auto p-6 space-y-4">
      <h2 className="text-xl font-semibold mb-4">联系表单</h2>
      
      <div>
        <label className="block text-sm font-medium mb-2">姓名</label>
        <ShadowInput placeholder="请输入姓名" />
      </div>
      
      <div>
        <label className="block text-sm font-medium mb-2">邮箱</label>
        <ShadowInput type="email" placeholder="请输入邮箱" />
      </div>
      
      <div>
        <label className="block text-sm font-medium mb-2">类型</label>
        <ShadowSelect 
          options={[
            { value: 'general', label: '一般咨询' },
            { value: 'support', label: '技术支持' },
            { value: 'sales', label: '销售咨询' }
          ]}
          placeholder="请选择类型"
        />
      </div>
      
      <ShadowSwitch 
        label="接收邮件通知" 
        defaultChecked={true}
      />
      
      <div className="flex gap-3 pt-4">
        <ShadowButton className="flex-1">提交</ShadowButton>
        <ShadowButton shadowVariant="warning">重置</ShadowButton>
      </div>
    </ShadowBox>
  );
}
```

### 数据表格示例
```tsx
import { ShadowTable, type Column } from '@/components/ui/shadow-table';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  status: 'active' | 'inactive';
}

const columns: Column<User>[] = [
  {
    key: 'name',
    header: '姓名',
    sortable: true,
  },
  {
    key: 'email',
    header: '邮箱',
    sortable: true,
  },
  {
    key: 'role',
    header: '角色',
  },
  {
    key: 'status',
    header: '状态',
    render: (value) => (
      <span className={`px-2 py-1 rounded text-xs ${
        value === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'
      }`}>
        {value === 'active' ? '活跃' : '非活跃'}
      </span>
    )
  }
];

function UserTable() {
  const users: User[] = [
    { id: 1, name: '张三', email: 'zhang@example.com', role: '管理员', status: 'active' },
    { id: 2, name: '李四', email: 'li@example.com', role: '用户', status: 'inactive' },
  ];

  return (
    <ShadowTable
      title="用户管理"
      subtitle="系统用户列表"
      data={users}
      columns={columns}
      onRowClick={(user) => console.log('点击用户:', user)}
      getRowStatus={(user) => user.status === 'active' ? 'success' : null}
    />
  );
}
```

### 仪表板布局示例
```tsx
import { ShadowBox } from '@/components/ui/shadow-variants';
import { ShadowTable } from '@/components/ui/shadow-table';

function Dashboard() {
  return (
    <div className="p-6 space-y-6">
      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { title: '总用户', value: '1,234', change: '+12%' },
          { title: '活跃用户', value: '856', change: '+5%' },
          { title: '收入', value: '¥45,678', change: '+23%' },
          { title: '订单', value: '2,345', change: '-3%' }
        ].map((stat, i) => (
          <ShadowBox key={i} className="p-6 text-center">
            <h3 className="text-sm text-gray-600 mb-2">{stat.title}</h3>
            <p className="text-2xl font-bold mb-1">{stat.value}</p>
            <p className={`text-sm ${stat.change.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
              {stat.change}
            </p>
          </ShadowBox>
        ))}
      </div>

      {/* 数据表格 */}
      <ShadowTable
        title="最近订单"
        data={/* 订单数据 */}
        columns={/* 列定义 */}
      />
    </div>
  );
}
```

## 🎯 设计令牌总结

### 阴影系统
- `--form-input-shadow`: 表单元素基础阴影
- `--shadow-button-shadow`: 按钮默认阴影
- `--styled-button-shadow-active`: 激活状态阴影

### 背景渐变
- `--form-input-background-gradient`: 表单元素背景渐变
- `--shadow-button-background-gradient`: 按钮背景渐变
- `--styled-button-background-gradient`: 按钮激活背景渐变

### 尺寸规范
- **sm**: 14px 字体, 8px×12px 内边距
- **md**: 16px 字体, 12px×16px 内边距  
- **lg**: 18px 字体, 16px×20px 内边距

### 状态颜色
- **Success**: 绿色系 (#22c55e, #16a34a)
- **Warning**: 黄色系 (#f59e0b, #d97706)
- **Error**: 红色系 (#ef4444, #dc2626)
- **Info**: 蓝色系 (#3b82f6, #2563eb)

---

## 📝 注意事项

1. **浏览器兼容性**: 确保 OKLCH 颜色在目标浏览器中的支持情况
2. **性能优化**: 大量使用阴影和渐变时注意性能影响  
3. **无障碍性**: 保持足够的颜色对比度
4. **响应式**: 在不同屏幕尺寸下测试组件表现
5. **主题切换**: 确保深色模式下的视觉效果

这个设计系统文档提供了完整的实现标准，AI可以根据这些规范生成完全一致的 Shadow UI 组件。
