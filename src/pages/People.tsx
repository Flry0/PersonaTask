import { useState } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Plus, Search, User, MapPin, Gift, Heart, Users as UsersIcon, UserCircle, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { usePeople } from '@/hooks/usePeople';
import AddPersonDialog from '@/components/dialogs/AddPersonDialog';
import PersonDetailDialog from '@/components/dialogs/PersonDetailDialog';
import { toast } from 'sonner';
import { Person } from '@/hooks/usePeople';
import { ImageLightbox } from '@/components/ui/ImageLightbox';

const relationshipConfig = {
  friend: { label: 'Arkadaş', icon: UsersIcon, color: 'text-neon-cyan bg-accent-cyan/10' },
  family: { label: 'Aile', icon: Heart, color: 'text-pink-400 bg-pink-400/10' },
  partner: { label: 'Sevgili', icon: Heart, color: 'text-red-400 bg-red-400/10' },
  acquaintance: { label: 'Tanıdık', icon: UserCircle, color: 'text-muted-foreground bg-muted' },
};

export default function People() {
  const { people, addPerson, updatePerson, deletePerson } = usePeople();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRelationship, setFilterRelationship] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [selectedPerson, setSelectedPerson] = useState<Person | null>(null);
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);

  const filteredPeople = people.filter(person => {
    const matchesSearch =
      person.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      person.lastName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = !filterRelationship || person.relationship === filterRelationship;
    return matchesSearch && matchesFilter;
  });

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName[0]}${lastName[0]}`.toUpperCase();
  };

  const formatBirthday = (birthday: string) => {
    const parts = birthday.split('-');
    const date = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
    return date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' });
  };

  const handleAddPerson = (person: Parameters<typeof addPerson>[0]) => {
    addPerson(person);
    toast.success('Kişi eklendi! 👤');
  };

  const handleUpdatePerson = (id: string, person: Partial<Parameters<typeof addPerson>[0]>) => {
    updatePerson(id, person);
    toast.success('Kişi güncellendi! ✨');
  };

  const handleDeletePerson = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    deletePerson(id);
    toast.success('Kişi silindi');
  };

  return (
    <MainLayout>
      <AddPersonDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onAdd={handleAddPerson}
        onUpdate={handleUpdatePerson}
        personToEdit={selectedPerson}
      />

      <PersonDetailDialog
        person={selectedPerson}
        open={detailDialogOpen}
        onOpenChange={setDetailDialogOpen}
        onEdit={(person) => {
          setSelectedPerson(person);
          setDialogOpen(true);
        }}
      />

      {/* Header */}
      <div className="flex items-center justify-between mb-8 animate-fade-in px-1">
        <div>
          <h1 className="text-2xl md:text-4xl font-orbitron font-bold mb-2">
            <span className="text-gradient-aurora">İnsanlar</span>
          </h1>
          <p className="text-lg text-muted-foreground">
            Tanıdığın insanları ve notlarını yönet
          </p>
        </div>
        <Button variant="neon" size="lg" onClick={() => {
          setSelectedPerson(null);
          setDialogOpen(true);
        }} className="flex-shrink-0">
          <Plus className="w-5 h-5" />
          <span className="hidden sm:inline">Kişi Ekle</span>
        </Button>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col md:flex-row gap-3 md:gap-4 mb-6 animate-fade-in" style={{ animationDelay: '100ms' }}>
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            placeholder="İsim ile ara..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-12 pl-12 pr-4 rounded-xl glass-card border-none focus:ring-2 focus:ring-primary/50 bg-card/50 text-foreground placeholder:text-muted-foreground"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto scrollbar-hide -mx-4 px-4 md:mx-0 md:px-0">
          {Object.entries(relationshipConfig).map(([key, config]) => (
            <button
              key={key}
              onClick={() => setFilterRelationship(filterRelationship === key ? null : key)}
              className={cn(
                "px-3 py-2 rounded-xl font-medium transition-all duration-300 whitespace-nowrap text-sm flex-shrink-0",
                filterRelationship === key
                  ? "bg-gradient-aurora text-white shadow-[0_0_15px_hsl(var(--primary)/0.4)]"
                  : "glass-card hover:bg-muted/50"
              )}
            >
              {config.label}
            </button>
          ))}
        </div>
      </div>

      {/* People Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredPeople.map((person, index) => {
          const relationship = relationshipConfig[person.relationship];
          const RelIcon = relationship.icon;

          return (
            <div
              key={person.id}
              onClick={() => {
                setSelectedPerson(person);
                setDetailDialogOpen(true);
              }}
              className="glass-card-glow p-6 group cursor-pointer animate-fade-in hover:border-primary/50 transition-all duration-300 relative"
              style={{ animationDelay: `${(index + 2) * 50}ms` }}
            >
              {/* Delete button */}
              <button
                onClick={(e) => handleDeletePerson(person.id, e)}
                className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 p-2 rounded-lg hover:bg-destructive/20 text-muted-foreground hover:text-destructive transition-all duration-300"
              >
                <Trash2 className="w-4 h-4" />
              </button>

              {/* Avatar & Name */}
              <div className="flex items-center gap-4 mb-4">
                {person.avatar ? (
                  <img
                    src={person.avatar}
                    alt={`${person.firstName} ${person.lastName}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setLightboxSrc(person.avatar!);
                    }}
                    className="w-14 h-14 rounded-xl object-cover border border-primary/20 group-hover:border-primary/50 transition-all block cursor-zoom-in"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-xl bg-gradient-aurora flex items-center justify-center text-white font-orbitron font-bold text-lg group-hover:shadow-[0_0_15px_hsl(var(--primary)/0.4)] transition-all duration-300">
                    {getInitials(person.firstName, person.lastName)}
                  </div>
                )}
                <div>
                  <h3 className="font-semibold text-lg">
                    {person.firstName} {person.lastName}
                  </h3>
                  <span className={cn(
                    "inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full",
                    relationship.color
                  )}>
                    <RelIcon className="w-3 h-3" />
                    {relationship.label}
                  </span>
                </div>
              </div>

              {/* Details */}
              <div className="space-y-2 text-sm">
                {person.city && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="w-4 h-4" />
                    {person.city}
                  </div>
                )}
                {person.birthday && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Gift className="w-4 h-4" />
                    {formatBirthday(person.birthday)}
                  </div>
                )}
                {person.notes && (
                  <p className="text-muted-foreground mt-3 line-clamp-2">
                    {person.notes}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {filteredPeople.length === 0 && (
        <div className="glass-card p-12 text-center animate-fade-in">
          <User className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
          <h3 className="font-orbitron text-xl font-semibold mb-2">
            Kişi Bulunamadı
          </h3>
          <p className="text-muted-foreground">
            Aramanızla eşleşen kişi yok.
          </p>
        </div>
      )}
      <ImageLightbox
        src={lightboxSrc}
        onClose={() => setLightboxSrc(null)}
      />
    </MainLayout>
  );
}
