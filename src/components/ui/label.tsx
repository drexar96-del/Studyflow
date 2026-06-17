"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export function Label({
  className,
  hint,
  children,
  ...props
}: React.LabelHTMLAttributes<HTMLLabelElement> & { hint?: string }) {
  return (
    <div className="space-y-1">
      <label className={cn("block text-sm font-medium text-foreground", className)} {...props}>
        {children}
      </label>
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}
