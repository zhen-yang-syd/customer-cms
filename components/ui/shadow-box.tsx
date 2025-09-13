'use client';

import * as React from "react";
import { cn } from "@/lib/utils";

interface ShadowBoxProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

const ShadowBox = React.forwardRef<HTMLDivElement, ShadowBoxProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn("shadow-box rounded-lg", className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);
ShadowBox.displayName = "ShadowBox";

export { ShadowBox, type ShadowBoxProps };
