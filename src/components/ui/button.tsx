"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export function Button({
  className,
  variant = "default",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "default" | "ghost" }) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium transition",
        variant === "default" && "bg-primary text-primaryForeground hover:opacity-90 disabled:opacity-40",
        variant === "ghost" && "bg-transparent hover:bg-muted/60",
        className
      )}
      {...props}
    />
  );
}
