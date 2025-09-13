'use client';

import * as React from "react";
import { cn } from "@/lib/utils";

interface ShadowButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  shadowVariant?: 'default' | 'success' | 'warning' | 'danger';
  size?: 'sm' | 'lg' | 'default' | 'icon';
}

const ShadowButton = React.forwardRef<HTMLButtonElement, ShadowButtonProps>(
  ({ className, shadowVariant = 'default', size = 'default', children, ...props }, ref) => {
    // 根据尺寸决定基础类名
    const getBaseClass = () => {
      if (size === 'sm') return 'shadow-button-sm'
      if (size === 'lg') return 'shadow-button-lg'
      return 'shadow-button'
    }

    const shadowStyles = {
      default: "",
      success: "bg-green-50 hover:bg-green-100 text-green-800",
      warning: "bg-amber-50 hover:bg-amber-100 text-amber-800", 
      danger: "bg-red-50 hover:bg-red-100 text-red-800"
    };

    return (
      <button
        ref={ref}
        className={cn(
          getBaseClass(),
          shadowStyles[shadowVariant],
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);
ShadowButton.displayName = "ShadowButton";

export { ShadowButton, type ShadowButtonProps };
