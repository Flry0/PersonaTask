import { useState } from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface OnboardingDialogProps {
  onComplete: (name: string) => void;
}

export default function OnboardingDialog({ onComplete }: OnboardingDialogProps) {
  const [name, setName] = useState('');
  const [step, setStep] = useState(0); // 0: splash, 1: name input

  const handleSubmit = () => {
    if (name.trim()) {
      onComplete(name.trim());
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-background flex items-center justify-center overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/20 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-accent-pink/15 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      {step === 0 ? (
        /* Splash Screen */
        <div className="relative z-10 text-center animate-fade-in px-6">
          <div className="relative inline-block mb-8">
            <div className="w-24 h-24 md:w-32 md:h-32 rounded-3xl bg-gradient-aurora flex items-center justify-center shadow-2xl mx-auto" style={{ boxShadow: '0 0 60px hsl(var(--primary) / 0.4)' }}>
              <Sparkles className="w-12 h-12 md:w-16 md:h-16 text-white" />
            </div>
            <div className="absolute inset-0 rounded-3xl bg-gradient-aurora opacity-40 blur-2xl -z-10" />
          </div>
          
          <h1 className="text-4xl md:text-6xl font-orbitron font-bold mb-4 text-gradient-aurora">
            PersonaTask
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground mb-12 max-w-md mx-auto">
            Kişisel yaşam yönetim sistemine hoş geldin
          </p>
          
          <button
            onClick={() => setStep(1)}
            className={cn(
              "group relative px-8 py-4 rounded-2xl font-orbitron font-bold text-lg",
              "bg-gradient-aurora text-white shadow-lg",
              "hover:shadow-[0_0_30px_hsl(var(--primary)/0.5)] transition-all duration-500",
              "animate-scale-in"
            )}
            style={{ animationDelay: '500ms' }}
          >
            <span className="flex items-center gap-3">
              Başlayalım
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </span>
          </button>
        </div>
      ) : (
        /* Name Input Screen */
        <div className="relative z-10 text-center animate-fade-in px-6 w-full max-w-md">
          <div className="relative inline-block mb-6">
            <div className="w-16 h-16 rounded-2xl bg-gradient-aurora flex items-center justify-center shadow-xl mx-auto" style={{ boxShadow: '0 0 40px hsl(var(--primary) / 0.3)' }}>
              <Sparkles className="w-8 h-8 text-white" />
            </div>
          </div>

          <h2 className="text-2xl md:text-3xl font-orbitron font-bold mb-2 text-foreground">
            Seni tanıyalım
          </h2>
          <p className="text-muted-foreground mb-8">
            Adın ne? Sana özel bir deneyim hazırlayalım ✨
          </p>

          <div className="space-y-4">
            <div className="relative">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                placeholder="Adını yaz..."
                autoFocus
                className={cn(
                  "w-full px-6 py-4 rounded-2xl text-lg font-medium text-center",
                  "bg-muted/30 border-2 border-border/50",
                  "focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/20",
                  "transition-all duration-300 placeholder:text-muted-foreground/40"
                )}
              />
              <div className="absolute inset-0 rounded-2xl bg-gradient-aurora opacity-0 focus-within:opacity-5 -z-10 blur-xl transition-opacity" />
            </div>

            <button
              onClick={handleSubmit}
              disabled={!name.trim()}
              className={cn(
                "w-full px-8 py-4 rounded-2xl font-orbitron font-bold text-lg",
                "transition-all duration-500",
                name.trim()
                  ? "bg-gradient-aurora text-white shadow-lg hover:shadow-[0_0_30px_hsl(var(--primary)/0.5)]"
                  : "bg-muted/30 text-muted-foreground cursor-not-allowed"
              )}
            >
              <span className="flex items-center justify-center gap-3">
                Devam Et
                <ArrowRight className="w-5 h-5" />
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
