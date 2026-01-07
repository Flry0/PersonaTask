import { Calendar, Gift, BookOpen, Bell } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Event {
  id: string;
  title: string;
  date: string;
  type: 'birthday' | 'exam' | 'reminder' | 'event';
}

interface UpcomingEventsProps {
  events: Event[];
}

const eventIcons = {
  birthday: Gift,
  exam: BookOpen,
  reminder: Bell,
  event: Calendar,
};

const eventColors = {
  birthday: 'text-pink-400 bg-pink-400/10',
  exam: 'text-neon-purple bg-accent-purple/10',
  reminder: 'text-neon-cyan bg-accent-cyan/10',
  event: 'text-yellow-400 bg-yellow-400/10',
};

export default function UpcomingEvents({ events }: UpcomingEventsProps) {
  return (
    <div className="glass-card p-6">
      <h3 className="font-orbitron text-lg font-semibold mb-6 flex items-center gap-2">
        <Calendar className="w-5 h-5 text-neon-purple" />
        Yaklaşan Etkinlikler
      </h3>
      
      <div className="space-y-3">
        {events.map((event, index) => {
          const Icon = eventIcons[event.type];
          const colors = eventColors[event.type];
          
          return (
            <div
              key={event.id}
              className="flex items-center gap-4 p-3 rounded-xl hover:bg-muted/30 transition-all duration-300 group"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className={cn(
                "w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-300",
                colors,
                "group-hover:scale-110"
              )}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-foreground">{event.title}</p>
                <p className="text-sm text-muted-foreground">{event.date}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
