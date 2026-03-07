import { cn } from '@/lib/utils';
import { CheckCircle2, Circle, Clock, ListTodo } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ScheduleItem {
  id: string;
  time: string;
  title: string;
  status: 'completed' | 'current' | 'upcoming';
  subject?: string;
}

interface ScheduleTimelineProps {
  items: ScheduleItem[];
  onToggleTask?: (taskId: string) => void;
}

export default function ScheduleTimeline({ items, onToggleTask }: ScheduleTimelineProps) {
  return (
    <div className="glass-card p-6">
      <h3 className="font-orbitron text-lg font-semibold mb-6 flex items-center gap-2">
        <Clock className="w-5 h-5 text-neon-cyan" />
        Bugünün Programı
      </h3>
      
      <div className="space-y-1">
        {items.length > 0 ? (
          items.map((item, index) => {
            const isTask = item.id.startsWith('task-');
            return (
              <div
                key={item.id}
                className={cn(
                  "relative flex items-center gap-3 md:gap-4 p-3 md:p-4 rounded-xl transition-all duration-300",
                  item.status === 'current' && "bg-gradient-aurora-soft border border-accent-purple/30",
                  item.status === 'upcoming' && "hover:bg-muted/50",
                  item.status === 'completed' && "opacity-60"
                )}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                {/* Timeline connector */}
                {index < items.length - 1 && (
                  <div className="absolute left-[25px] md:left-[29px] top-[52px] w-0.5 h-[calc(100%-20px)] bg-border" />
                )}
                
                {/* Status icon */}
                <div className={cn(
                  "relative z-10 w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0",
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
                  "w-12 md:w-16 text-xs md:text-sm font-medium font-orbitron flex-shrink-0",
                  item.status === 'current' ? "text-neon-cyan" : "text-muted-foreground"
                )}>
                  {item.time}
                </span>

                {/* Title */}
                <span className={cn(
                  "flex-1 font-medium text-sm md:text-base min-w-0 truncate",
                  item.status === 'completed' && "line-through text-muted-foreground",
                  item.status === 'current' && "text-foreground"
                )}>
                  {item.title}
                </span>

                {/* Task badge + Complete button */}
                <div className="flex items-center gap-1 md:gap-2 flex-shrink-0">
                  {isTask && (
                    <span className={cn(
                      "text-[10px] md:text-xs px-1.5 md:px-2 py-0.5 md:py-1 rounded-full flex items-center gap-1",
                      item.status === 'current' 
                        ? "bg-secondary/20 text-secondary" 
                        : "bg-secondary/10 text-muted-foreground"
                    )}>
                      <ListTodo className="w-3 h-3" />
                      <span className="hidden md:inline">Görev</span>
                    </span>
                  )}
                  {item.subject && !isTask && (
                    <span className={cn(
                      "text-[10px] md:text-xs px-1.5 md:px-2 py-0.5 md:py-1 rounded-full",
                      item.status === 'current' 
                        ? "bg-accent-purple/20 text-accent-purple" 
                        : "bg-muted text-muted-foreground"
                    )}>
                      {item.subject}
                    </span>
                  )}
                  {/* Complete button for tasks */}
                  {isTask && item.status !== 'completed' && onToggleTask && (
                    <Button
                      size="sm"
                      variant="neon"
                      className="h-7 text-[10px] md:text-xs px-2 md:px-3"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleTask(item.id.replace('task-', ''));
                      }}
                    >
                      <CheckCircle2 className="w-3 h-3 md:mr-1" />
                      <span className="hidden md:inline">Tamamla</span>
                    </Button>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <p className="text-center text-muted-foreground text-sm italic py-6">
            Bugün için planlanmış görev veya program yok.
          </p>
        )}
      </div>
    </div>
  );
}
