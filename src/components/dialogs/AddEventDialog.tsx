import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CalendarEvent } from '@/hooks/useEvents';

interface AddEventDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (event: Omit<CalendarEvent, 'id'>) => void;
  defaultDate?: string;
}

const eventTypes = [
  { value: 'exam', label: 'Sınav' },
  { value: 'birthday', label: 'Doğum Günü' },
  { value: 'reminder', label: 'Hatırlatıcı' },
  { value: 'event', label: 'Etkinlik' },
];

export default function AddEventDialog({ open, onOpenChange, onAdd, defaultDate }: AddEventDialogProps) {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(defaultDate || '');
  const [type, setType] = useState<CalendarEvent['type']>('event');

  // Sync date when defaultDate changes and dialog opens
  useEffect(() => {
    if (open && defaultDate) {
      setDate(defaultDate);
    }
  }, [open, defaultDate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !date) return;

    onAdd({
      title,
      date,
      type,
    });

    // Reset form
    setTitle('');
    setDate('');
    setType('event');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-card border-accent-purple/30 sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle className="font-orbitron text-xl text-gradient-aurora">Etkinlik Ekle</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Başlık *</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Etkinlik başlığı"
              className="bg-muted/50 border-border focus:border-accent-purple"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="date">Tarih *</Label>
            <Input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="bg-muted/50 border-border focus:border-accent-purple"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="type">Tür</Label>
            <select
              id="type"
              value={type}
              onChange={(e) => setType(e.target.value as CalendarEvent['type'])}
              className="w-full h-10 px-3 rounded-lg bg-muted/50 border border-border focus:border-accent-purple text-foreground"
            >
              {eventTypes.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>

          <DialogFooter className="gap-2">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              İptal
            </Button>
            <Button type="submit" variant="neon">
              Ekle
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
