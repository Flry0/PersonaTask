import { Clock, CheckCircle2, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface CurrentTaskCardProps {
  time: string;
  title: string;
  description?: string;
  subject?: string;
  onComplete: () => void;
  onPostpone?: () => void;
  showPostpone?: boolean;
  icon?: React.ElementType;
}

export default function CurrentTaskCard({
  time,
  title,
  description,
  subject,
  onComplete,
  onPostpone,
  showPostpone = true,
  icon: Icon = Clock
}: CurrentTaskCardProps) {
  return (
    <div className="relative group">
      {/* Background glow effect */}
      <div className="absolute inset-0 bg-gradient-aurora opacity-20 blur-3xl rounded-3xl -z-10 group-hover:opacity-30 transition-opacity duration-500" />

      <div className="border-neon-glow rounded-2xl p-8 bg-card/80 backdrop-blur-xl animate-pulse-glow">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-aurora flex items-center justify-center">
              <Icon className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground uppercase tracking-wider">Şu An</p>
              <p className="text-2xl font-orbitron font-bold text-gradient-aurora">{time}</p>
            </div>
          </div>
          {subject && (
            <span className="px-3 py-1 rounded-full text-xs font-medium border border-primary/30 bg-primary/10 text-primary">
              {subject}
            </span>
          )}
        </div>

        {/* Task Content */}
        <div className="mb-8">
          <h2 className="text-3xl font-orbitron font-bold text-foreground mb-3">
            {title}
          </h2>
          {description && (
            <p className="text-lg text-muted-foreground">
              {description}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-4">
          <Button variant="neon" size="xl" onClick={onComplete} className="flex-1">
            <CheckCircle2 className="w-5 h-5" />
            Tamamlandı
          </Button>
          {showPostpone && onPostpone && (
            <Button variant="glass" size="xl" onClick={onPostpone}>
              <ArrowRight className="w-5 h-5" />
              Ertele
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
