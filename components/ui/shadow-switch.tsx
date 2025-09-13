'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';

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
