import { useState } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Plus, BookOpen, Gift, Bell, Calendar as CalendarIcon, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useEvents } from '@/hooks/useEvents';
import AddEventDialog from '@/components/dialogs/AddEventDialog';
import { toast } from 'sonner';

const eventConfig = {
  exam: { icon: BookOpen, color: 'bg-primary text-white' },
  birthday: { icon: Gift, color: 'bg-accent-pink text-white' },
  reminder: { icon: Bell, color: 'bg-secondary text-background' },
  event: { icon: CalendarIcon, color: 'bg-amber-500 text-background' },
};

const DAYS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
const MONTHS = [
  'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'
];

export default function Calendar() {
  const { events, addEvent, deleteEvent } = useEvents();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);
  const startingDay = (firstDayOfMonth.getDay() + 6) % 7;
  const daysInMonth = lastDayOfMonth.getDate();

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const getEventsForDate = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return events.filter(event => event.date === dateStr);
  };

  const isToday = (day: number) => {
    const today = new Date();
    return day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
  };

  const handleAddEvent = (event: Parameters<typeof addEvent>[0]) => {
    addEvent(event);
    toast.success('Etkinlik eklendi! 📅');
  };

  const handleDeleteEvent = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    deleteEvent(id);
    toast.success('Etkinlik silindi');
  };

  const openDialogWithDate = (day?: number) => {
    if (day) {
      setSelectedDate(new Date(year, month, day));
    }
    setDialogOpen(true);
  };

  const renderDays = () => {
    const days = [];

    for (let i = 0; i < startingDay; i++) {
      days.push(
        <div key={`empty-${i}`} className="h-28 p-2 border border-border/30" />
      );
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const dayEvents = getEventsForDate(day);
      const today = isToday(day);

      days.push(
        <div
          key={day}
          onClick={() => openDialogWithDate(day)}
          className={cn(
            "h-28 p-2 border border-border/30 cursor-pointer transition-all duration-300 hover:bg-muted/30 group",
            today && "bg-primary/5 border-primary/30",
            selectedDate?.getDate() === day && selectedDate?.getMonth() === month && "ring-2 ring-primary/50"
          )}
        >
          <div className="flex items-center justify-between mb-1">
            <span className={cn(
              "w-7 h-7 flex items-center justify-center rounded-lg text-sm font-medium",
              today && "bg-gradient-aurora text-white font-bold"
            )}>
              {day}
            </span>
          </div>
          <div className="space-y-1 overflow-hidden">
            {dayEvents.slice(0, 2).map((event) => {
              const config = eventConfig[event.type];
              return (
                <div
                  key={event.id}
                  className={cn(
                    "text-xs px-2 py-0.5 rounded truncate",
                    config.color
                  )}
                >
                  {event.title}
                </div>
              );
            })}
            {dayEvents.length > 2 && (
              <div className="text-xs text-muted-foreground px-2">
                +{dayEvents.length - 2} daha
              </div>
            )}
          </div>
        </div>
      );
    }

    return days;
  };

  const upcomingEvents = events
    .filter(event => new Date(event.date) >= new Date())
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 5);

  return (
    <MainLayout>
      <AddEventDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onAdd={handleAddEvent}
        defaultDate={selectedDate ? `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, '0')}-${String(selectedDate.getDate()).padStart(2, '0')}` : undefined}
      />

      {/* Header */}
      <div className="flex items-center justify-between mb-8 animate-fade-in">
        <div>
          <h1 className="text-4xl font-orbitron font-bold mb-2">
            <span className="text-gradient-aurora">Takvim</span>
          </h1>
          <p className="text-lg text-muted-foreground">
            Etkinliklerini ve hatırlatıcılarını takip et
          </p>
        </div>
        <Button variant="neon" size="lg" onClick={() => openDialogWithDate()}>
          <Plus className="w-5 h-5" />
          Etkinlik Ekle
        </Button>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Calendar Grid */}
        <div className="col-span-12 lg:col-span-9 animate-fade-in" style={{ animationDelay: '100ms' }}>
          <div className="glass-card p-6">
            {/* Month Navigation */}
            <div className="flex items-center justify-between mb-6">
              <button
                onClick={prevMonth}
                className="w-10 h-10 rounded-lg glass-card flex items-center justify-center hover:bg-muted/50 transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <h2 className="font-orbitron text-2xl font-bold">
                {MONTHS[month]} {year}
              </h2>
              <button
                onClick={nextMonth}
                className="w-10 h-10 rounded-lg glass-card flex items-center justify-center hover:bg-muted/50 transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Day Headers */}
            <div className="grid grid-cols-7 mb-2">
              {DAYS.map((day) => (
                <div
                  key={day}
                  className="h-10 flex items-center justify-center text-sm font-medium text-muted-foreground"
                >
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar Days */}
            <div className="grid grid-cols-7 rounded-xl overflow-hidden border border-border/30">
              {renderDays()}
            </div>
          </div>
        </div>

        {/* Upcoming Events Sidebar */}
        <div className="col-span-12 lg:col-span-3 animate-fade-in" style={{ animationDelay: '200ms' }}>
          <div className="glass-card p-6">
            <h3 className="font-orbitron text-lg font-semibold mb-4 flex items-center gap-2">
              <Bell className="w-5 h-5 text-secondary" />
              Yaklaşan
            </h3>
            <div className="space-y-3">
              {upcomingEvents.map((event) => {
                const config = eventConfig[event.type];
                const Icon = config.icon;
                const date = new Date(event.date);

                return (
                  <div
                    key={event.id}
                    className="p-3 rounded-xl hover:bg-muted/30 transition-colors cursor-pointer group relative"
                  >
                    <button
                      onClick={(e) => handleDeleteEvent(event.id, e)}
                      className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-destructive/20 text-muted-foreground hover:text-destructive transition-all duration-300"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                    <div className="flex items-start gap-3">
                      <div className={cn(
                        "w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0",
                        config.color
                      )}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">
                          {event.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {date.toLocaleDateString('tr-TR', {
                            day: 'numeric',
                            month: 'short'
                          })}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
              {upcomingEvents.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Yaklaşan etkinlik yok
                </p>
              )}
            </div>
          </div>

          {/* Event Type Legend */}
          <div className="glass-card p-6 mt-4">
            <h3 className="font-orbitron text-sm font-semibold mb-3 text-muted-foreground">
              ETKİNLİK TÜRLERİ
            </h3>
            <div className="space-y-2">
              {Object.entries(eventConfig).map(([type, config]) => {
                const Icon = config.icon;
                const labels = {
                  exam: 'Sınav',
                  birthday: 'Doğum Günü',
                  reminder: 'Hatırlatıcı',
                  event: 'Etkinlik',
                };
                return (
                  <div key={type} className="flex items-center gap-2">
                    <div className={cn("w-6 h-6 rounded flex items-center justify-center", config.color)}>
                      <Icon className="w-3 h-3" />
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {labels[type as keyof typeof labels]}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
