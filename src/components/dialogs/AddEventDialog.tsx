import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MentionInput } from '@/components/ui/MentionInput';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CalendarEvent } from '@/hooks/useEvents';

interface AddEventDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (event: Omit<CalendarEvent, 'id'>) => void;
  onUpdate?: (id: string, event: Partial<CalendarEvent>) => void;
  eventToEdit?: CalendarEvent | null;
  defaultDate?: string;
}

const eventTypes = [
  { value: 'exam', label: 'Sınav' },
  { value: 'birthday', label: 'Doğum Günü' },
  { value: 'reminder', label: 'Hatırlatıcı' },
  { value: 'event', label: 'Etkinlik' },
];

export default function AddEventDialog({ open, onOpenChange, onAdd, onUpdate, eventToEdit, defaultDate }: AddEventDialogProps) {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(defaultDate || '');
  const [type, setType] = useState<CalendarEvent['type']>('event');

  // Sync when eventToEdit changes or dialog opens
  useEffect(() => {
    if (open) {
      if (eventToEdit) {
        setTitle(eventToEdit.title);
        setDate(eventToEdit.date);
        setType(eventToEdit.type);
      } else if (defaultDate) {
        setTitle('');
        setDate(defaultDate);
        setType('event');
      } else {
        setTitle('');
        setDate('');
        setType('event');
      }
    }
  }, [open, eventToEdit, defaultDate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !date) return;

    if (eventToEdit && onUpdate) {
      onUpdate(eventToEdit.id, {
        title,
        date,
        type,
      });
    } else {
      onAdd({
        title,
        date,
        type,
      });
    }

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
          <DialogTitle className="font-orbitron text-xl text-gradient-aurora">
            {eventToEdit ? 'Etkinliği Düzenle' : 'Etkinlik Ekle'}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Başlık *</Label>
            <MentionInput
              id="title"
              value={title}
              onChange={setTitle}
              placeholder="Etkinlik başlığı — @ ile kişi etiketle"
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
            <Select value={type} onValueChange={(value: any) => setType(value)}>
              <SelectTrigger className="bg-muted/50 border-border focus:ring-accent-purple">
                <SelectValue placeholder="Tür seçin" />
              </SelectTrigger>
              <SelectContent>
                {eventTypes.map((t) => (
                  <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <DialogFooter className="gap-2">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              İptal
            </Button>
            <Button type="submit" variant="neon">
              {eventToEdit ? 'Güncelle' : 'Ekle'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
