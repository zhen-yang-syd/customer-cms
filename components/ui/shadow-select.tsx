'use client';

import * as React from "react";
import { cn } from "@/lib/utils";

interface ShadowSelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  options: { value: string; label: string }[];
  placeholder?: string;
  shadowVariant?: 'default' | 'error';
  size?: 'sm' | 'md' | 'lg';
}

const ShadowSelect = React.forwardRef<HTMLSelectElement, ShadowSelectProps>(
  ({ className, options, placeholder, shadowVariant = 'default', size = 'md', ...props }, ref) => {
    // 根据尺寸决定基础类名
    const getBaseClass = () => {
      if (size === 'sm') return 'shadow-select-sm'
      if (size === 'lg') return 'shadow-select-lg'
      return 'shadow-select'
    }

    const shadowStyles = {
      default: "",
      error: "!shadow-red-200 !border-red-300"
    };

    return (
      <select
        ref={ref}
        className={cn(
          getBaseClass(),
          shadowStyles[shadowVariant],
          className
        )}
        {...props}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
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

export { ShadowSelect, type ShadowSelectProps };
