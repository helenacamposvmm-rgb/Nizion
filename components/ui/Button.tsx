import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "../../lib/utils";
import { Loader2 } from "lucide-react";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  size?: "default" | "sm" | "lg" | "icon";
  isLoading?: boolean;
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", isLoading, asChild = false, children, ...props }, ref) => {
    
    const Comp = asChild ? Slot : "button";

    const baseStyles = "inline-flex items-center justify-center whitespace-nowrap text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50";
    
    const sizeClasses = cn(
      size === "default" && "h-10 px-6 py-2",
      size === "sm" && "h-8 px-4 text-xs",
      size === "lg" && "h-12 px-8 text-base",
      size === "icon" && "h-10 w-10 p-2"
    );

    // Nizion IA Styles
    const variants = {
      default: cn(
        // Metallic White/Grey Gradient
        "bg-[linear-gradient(135deg,#f7f7f7,#cfcfcf)] text-[#111111]",
        "border border-[#f0f0f0]",
        "shadow-[0_8px_20px_rgba(0,0,0,0.35)]",
        "rounded-full",
        // Hover
        "hover:bg-[linear-gradient(135deg,#ffffff,#d9d9d9)]",
        "hover:shadow-[0_10px_26px_rgba(0,0,0,0.45)]",
        "hover:-translate-y-[1px]",
        // Active
        "active:translate-y-0 active:shadow-[0_4px_10px_rgba(0,0,0,0.3)]"
      ),
      secondary: cn(
        "bg-[#111111] text-[#f5f5f5]",
        "border border-[#c0c0c0]",
        "rounded-full",
        "hover:border-[#e0e0e0]",
        "hover:-translate-y-[1px]",
        "active:translate-y-0"
      ),
      outline: cn(
        "bg-transparent text-[#f5f5f5]",
        "border border-[#c0c0c0]",
        "rounded-full",
        "hover:border-[#e0e0e0] hover:bg-white/5",
        "hover:-translate-y-[1px]",
        "active:translate-y-0"
      ),
      ghost: "text-foreground hover:bg-accent hover:text-accent-foreground rounded-full",
      link: "text-primary underline-offset-4 hover:underline rounded-md",
      destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90 rounded-full shadow-lg",
    };

    return (
      <Comp
        ref={ref}
        disabled={isLoading || props.disabled}
        className={cn(
          baseStyles,
          variants[variant],
          sizeClasses,
          className
        )}
        {...props}
      >
        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {children}
      </Comp>
    );
  }
);
Button.displayName = "Button";

export { Button };