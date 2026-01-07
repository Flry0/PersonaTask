import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  variant?: 'purple' | 'cyan' | 'pink';
  className?: string;
}

export default function StatsCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  variant = 'purple',
  className
}: StatsCardProps) {
  const colorClasses = {
    purple: {
      icon: 'text-primary',
      glow: 'shadow-[0_0_20px_hsl(var(--primary)/0.3)]',
      bg: 'bg-primary/10',
    },
    cyan: {
      icon: 'text-secondary',
      glow: 'shadow-[0_0_20px_hsl(var(--secondary)/0.3)]',
      bg: 'bg-secondary/10',
    },
    pink: {
      icon: 'text-accent-pink',
      glow: 'shadow-[0_0_20px_hsl(var(--accent-pink)/0.3)]',
      bg: 'bg-accent-pink/10',
    },
  };

  const colors = colorClasses[variant];

  return (
    <div className={cn("glass-card-glow p-6 group", className)}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground uppercase tracking-wider mb-1">
            {title}
          </p>
          <p className="text-3xl font-orbitron font-bold text-foreground">
            {value}
          </p>
          {subtitle && (
            <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>
          )}
          {trend && (
            <div className={cn(
              "flex items-center gap-1 mt-2 text-sm",
              trend.isPositive ? "text-green-400" : "text-red-400"
            )}>
              <span>{trend.isPositive ? '↑' : '↓'}</span>
              <span>{Math.abs(trend.value)}%</span>
              <span className="text-muted-foreground">bu hafta</span>
            </div>
          )}
        </div>
        <div className={cn(
          "w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300",
          colors.bg,
          "group-hover:" + colors.glow
        )}>
          <Icon className={cn("w-6 h-6", colors.icon)} />
        </div>
      </div>
    </div>
  );
}
