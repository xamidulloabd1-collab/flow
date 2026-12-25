import { cn } from "@/lib/utils/cn";
import type { ButtonHTMLAttributes } from "react";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "ghost" | "danger" | "outline";
  size?: "sm" | "md" | "lg";
}

export function Button({ variant = "primary", size = "md", className, ...rest }: Props) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-lg font-medium transition-all disabled:opacity-50 disabled:pointer-events-none focus:outline-none focus:ring-2 focus:ring-violet/50",
        size === "sm" && "px-3 py-1.5 text-xs",
        size === "md" && "px-4 py-2 text-sm",
        size === "lg" && "px-5 py-2.5 text-base",
        variant === "primary" && "bg-violet text-white hover:bg-violet/90",
        variant === "ghost" && "bg-transparent text-warmwhite hover:bg-graphite/60",
        variant === "outline" && "border border-graphite text-warmwhite hover:bg-graphite/40",
        variant === "danger" && "bg-signal text-white hover:bg-signal/90",
        className
      )}
      {...rest}
    />
  );
}
