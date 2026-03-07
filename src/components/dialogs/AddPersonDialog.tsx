import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Person } from '@/hooks/usePeople';

interface AddPersonDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (person: Omit<Person, 'id'>) => void;
  onUpdate?: (id: string, person: Partial<Person>) => void;
  personToEdit?: Person | null;
}

const relationships = [
  { value: 'friend', label: 'Arkadaş' },
  { value: 'family', label: 'Aile' },
  { value: 'partner', label: 'Sevgili' },
  { value: 'acquaintance', label: 'Tanıdık' },
];

export default function AddPersonDialog({ open, onOpenChange, onAdd, onUpdate, personToEdit }: AddPersonDialogProps) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [relationship, setRelationship] = useState<Person['relationship']>('friend');
  const [city, setCity] = useState('');
  const [birthday, setBirthday] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (open && personToEdit) {
      setFirstName(personToEdit.firstName);
      setLastName(personToEdit.lastName);
      setRelationship(personToEdit.relationship);
      setCity(personToEdit.city || '');
      setBirthday(personToEdit.birthday || '');
      setNotes(personToEdit.notes || '');
    } else if (open) {
      // Reset if not editing
      setFirstName('');
      setLastName('');
      setRelationship('friend');
      setCity('');
      setBirthday('');
      setNotes('');
    }
  }, [open, personToEdit]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName || !lastName) return;

    if (personToEdit && onUpdate) {
      onUpdate(personToEdit.id, {
        firstName,
        lastName,
        relationship,
        city: city || undefined,
        birthday: birthday || undefined,
        notes: notes || undefined,
      });
    } else {
      onAdd({
        firstName,
        lastName,
        relationship,
        city: city || undefined,
        birthday: birthday || undefined,
        notes: notes || undefined,
      });
    }

    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-card border-accent-purple/30 sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="font-orbitron text-xl text-gradient-aurora">
            {personToEdit ? 'Kişi Düzenle' : 'Kişi Ekle'}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="firstName">İsim *</Label>
              <Input
                id="firstName"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="İsim"
                className="bg-muted/50 border-border focus:border-accent-purple"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="lastName">Soyisim *</Label>
              <Input
                id="lastName"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Soyisim"
                className="bg-muted/50 border-border focus:border-accent-purple"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="relationship">İlişki Türü</Label>
              <Select value={relationship} onValueChange={(value: any) => setRelationship(value)}>
                <SelectTrigger className="bg-muted/50 border-border focus:ring-accent-purple">
                  <SelectValue placeholder="İlişki seçin" />
                </SelectTrigger>
                <SelectContent>
                  {relationships.map((r) => (
                    <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="city">Şehir</Label>
              <Input
                id="city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Şehir"
                className="bg-muted/50 border-border focus:border-accent-purple"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="birthday">Doğum Tarihi</Label>
            <Input
              id="birthday"
              type="date"
              value={birthday}
              onChange={(e) => setBirthday(e.target.value)}
              className="bg-muted/50 border-border focus:border-accent-purple"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notlar</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Bu kişi hakkında notlar..."
              className="bg-muted/50 border-border focus:border-accent-purple resize-none"
              rows={3}
            />
          </div>

          <DialogFooter className="gap-2">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              İptal
            </Button>
            <Button type="submit" variant="neon">
              {personToEdit ? 'Güncelle' : 'Ekle'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
