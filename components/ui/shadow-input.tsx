'use client';

import * as React from "react";
// Input 组件暂时不使用
import { cn } from "@/lib/utils";

interface ShadowInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  shadowVariant?: 'default' | 'error';
  size?: 'sm' | 'md' | 'lg';
}

const ShadowInput = React.forwardRef<HTMLInputElement, ShadowInputProps>(
  ({ className, shadowVariant = 'default', size = 'md', ...props }, ref) => {
    // 根据尺寸决定基础类名
    const getBaseClass = () => {
      if (size === 'sm') return 'shadow-input-sm'
      if (size === 'lg') return 'shadow-input-lg'
      return 'shadow-input'
    }

    const shadowStyles = {
      default: "",
      error: "!shadow-red-200 !border-red-300"
    };

    return (
      <input
        ref={ref}
        className={cn(
          getBaseClass(),
          shadowStyles[shadowVariant],
          className
        )}
        {...props}
      />
    );
  }
);
ShadowInput.displayName = "ShadowInput";

const ShadowTextarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  shadowVariant?: 'default' | 'error';
  size?: 'sm' | 'md' | 'lg';
}>(
  ({ className, shadowVariant = 'default', size = 'md', ...props }, ref) => {
    // 根据尺寸决定基础类名
    const getBaseClass = () => {
      if (size === 'sm') return 'shadow-textarea-sm'
      if (size === 'lg') return 'shadow-textarea-lg'
      return 'shadow-textarea'
    }

    const shadowStyles = {
      default: "",
      error: "!shadow-red-200 !border-red-300"
    };

    return (
      <textarea
        ref={ref}
        className={cn(
          getBaseClass(),
          shadowStyles[shadowVariant],
          className
        )}
        {...props}
      />
    );
  }
);
ShadowTextarea.displayName = "ShadowTextarea";

export { ShadowInput, ShadowTextarea, type ShadowInputProps };
