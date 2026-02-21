import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface CardProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  children: React.ReactNode;
  className?: string;
  footer?: React.ReactNode;
}

export function Card({ title, description, icon: Icon, children, className, footer }: CardProps) {
  return (
    <div className={cn(
      "bg-white rounded-2xl shadow-sm border border-secondary/50 overflow-hidden",
      className
    )}>
      <div className="p-6">
        <div className="flex items-center gap-4 mb-4">
          {Icon && (
            <div className="p-3 bg-accent/30 rounded-xl">
              <Icon className="w-6 h-6 text-accent-foreground" />
            </div>
          )}
          <div>
            <h3 className="text-xl font-semibold text-foreground">{title}</h3>
            {description && <p className="text-sm text-muted-foreground">{description}</p>}
          </div>
        </div>
        <div className="mt-2 text-foreground/80">
          {children}
        </div>
      </div>
      {footer && (
        <div className="px-6 py-4 bg-background-soft border-t border-secondary/20">
          {footer}
        </div>
      )}
    </div>
  );
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
  icon?: LucideIcon;
}

export function Button({ 
  variant = 'primary', 
  size = 'md', 
  children, 
  icon: Icon, 
  className,
  ...props 
}: ButtonProps) {
  const variants = {
    primary: "bg-primary text-primary-foreground hover:brightness-95 shadow-sm",
    secondary: "bg-secondary text-secondary-foreground hover:brightness-95",
    outline: "border-2 border-primary/20 bg-transparent text-primary hover:bg-primary/5",
    ghost: "bg-transparent text-muted-foreground hover:bg-muted/50",
    danger: "bg-red-50 text-red-600 hover:bg-red-100 border border-red-100",
  };

  const sizes = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-6 py-3",
    lg: "px-8 py-4 text-lg font-medium",
  };

  return (
    <button 
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:pointer-events-none",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {Icon && <Icon className="w-5 h-5" />}
      {children}
    </button>
  );
}
