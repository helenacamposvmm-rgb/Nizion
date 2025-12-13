import * as React from "react"
import { motion } from "framer-motion"
import { cn } from "../../lib/utils"
import { LucideIcon } from "lucide-react"
import { useLocation } from "react-router-dom"; // Import useLocation

interface DockProps {
  className?: string
  items: {
    icon: LucideIcon
    label: string
    onClick?: () => void;
    path: string; // Adiciona path para estado ativo
  }[]
}

interface DockIconButtonProps {
  icon: LucideIcon
  label: string
  onClick?: () => void
  className?: string;
  path: string; // Adiciona path
}

const DockIconButton = React.forwardRef<HTMLButtonElement, DockIconButtonProps>(
  ({ icon: Icon, label, onClick, className, path }, ref) => {
    const location = useLocation();
    const isActive = location.pathname === path;

    return (
      <motion.button
        ref={ref}
        whileHover={{ scale: 1.1, y: -2 }}
        whileTap={{ scale: 0.95 }}
        onClick={onClick}
        className={cn(
          "relative group p-3 rounded-lg flex-shrink-0",
          "hover:bg-secondary transition-colors",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2", // Feedback de foco
          isActive && "bg-primary/20 dark:bg-primary/30 border border-primary/40", // Feedback de estado ativo
          className
        )}
        role="button" // Adiciona role para acessibilidade
        aria-label={label} // Adiciona aria-label para acessibilidade
      >
        <Icon className="w-5 h-5 text-foreground" />
        {/* Tooltip label (hidden on touch usually, but kept for logic) */}
        <span className={cn(
          "absolute -top-10 left-1/2 -translate-x-1/2",
          "px-2 py-1 rounded text-xs",
          "bg-popover text-popover-foreground border shadow-sm",
          "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100", // Visível no hover e no foco
          "transition-opacity whitespace-nowrap pointer-events-none hidden sm:block"
        )}>
          {label}
        </span>
      </motion.button>
    )
  }
)
DockIconButton.displayName = "DockIconButton"

const Dock = React.forwardRef<HTMLDivElement, DockProps>(
  ({ items, className }, ref) => {
    return (
      <div ref={ref} className={cn("w-full flex items-center justify-center", className)}>
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className={cn(
            "flex items-center gap-1 p-2 rounded-2xl",
            "backdrop-blur-xl border shadow-2xl",
            "bg-background/80 border-white/10 dark:border-white/5",
            "overflow-x-auto no-scrollbar max-w-full"
          )}
        >
          {items.map((item) => (
            <DockIconButton key={item.label} {...item} />
          ))}
        </motion.div>
      </div>
    )
  }
)
Dock.displayName = "Dock"

export { Dock }