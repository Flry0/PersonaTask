import { cn } from '@/lib/utils';
import { CheckCircle2, Circle, Clock } from 'lucide-react';

interface ScheduleItem {
  id: string;
  time: string;
  title: string;
  status: 'completed' | 'current' | 'upcoming';
  subject?: string;
}

interface ScheduleTimelineProps {
  items: ScheduleItem[];
}

export default function ScheduleTimeline({ items }: ScheduleTimelineProps) {
  return (
    <div className="glass-card p-6">
      <h3 className="font-orbitron text-lg font-semibold mb-6 flex items-center gap-2">
        <Clock className="w-5 h-5 text-neon-cyan" />
        Bugünün Programı
      </h3>
      
      <div className="space-y-1">
        {items.map((item, index) => (
          <div
            key={item.id}
            className={cn(
              "relative flex items-center gap-4 p-4 rounded-xl transition-all duration-300",
              item.status === 'current' && "bg-gradient-aurora-soft border border-accent-purple/30",
              item.status === 'upcoming' && "hover:bg-muted/50",
              item.status === 'completed' && "opacity-60"
            )}
            style={{ animationDelay: `${index * 50}ms` }}
          >
            {/* Timeline connector */}
            {index < items.length - 1 && (
              <div className="absolute left-[29px] top-[52px] w-0.5 h-[calc(100%-20px)] bg-border" />
            )}
            
            {/* Status icon */}
            <div className={cn(
              "relative z-10 w-6 h-6 rounded-full flex items-center justify-center",
              item.status === 'completed' && "bg-green-500/20",
              item.status === 'current' && "bg-primary/20 animate-pulse",
              item.status === 'upcoming' && "bg-muted"
            )}>
              {item.status === 'completed' ? (
                <CheckCircle2 className="w-4 h-4 text-green-400" />
              ) : item.status === 'current' ? (
                <div className="w-3 h-3 rounded-full bg-gradient-aurora" />
              ) : (
                <Circle className="w-4 h-4 text-muted-foreground" />
              )}
            </div>

            {/* Time */}
            <span className={cn(
              "w-16 text-sm font-medium font-orbitron",
              item.status === 'current' ? "text-neon-cyan" : "text-muted-foreground"
            )}>
              {item.time}
            </span>

            {/* Title */}
            <span className={cn(
              "flex-1 font-medium",
              item.status === 'completed' && "line-through text-muted-foreground",
              item.status === 'current' && "text-foreground"
            )}>
              {item.title}
            </span>

            {/* Subject badge */}
            {item.subject && (
              <span className={cn(
                "text-xs px-2 py-1 rounded-full",
                item.status === 'current' 
                  ? "bg-accent-purple/20 text-accent-purple" 
                  : "bg-muted text-muted-foreground"
              )}>
                {item.subject}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
