import { useState, useMemo } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Plus, BookOpen, Gift, Bell, Calendar as CalendarIcon, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useEvents, CalendarEvent } from '@/hooks/useEvents';
import { usePeople } from '@/hooks/usePeople';
import AddEventDialog from '@/components/dialogs/AddEventDialog';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { toast } from 'sonner';

const eventConfig = {
  exam: { icon: BookOpen, color: 'bg-primary text-white', label: 'Sınav' },
  birthday: { icon: Gift, color: 'bg-accent-pink text-white', label: 'Doğum Günü' },
  reminder: { icon: Bell, color: 'bg-secondary text-background', label: 'Hatırlatıcı' },
  event: { icon: CalendarIcon, color: 'bg-orange-500 text-background', label: 'Etkinlik' },
};

const DAYS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
const MONTHS = [
  'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'
];

export default function Calendar() {
  const { events, addEvent, updateEvent, deleteEvent } = useEvents();
  const { people } = usePeople();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dayDetailOpen, setDayDetailOpen] = useState(false);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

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
    const standardEvents = events.filter(event => event.date === dateStr);

    const birthdays = people
      .filter(p => p.birthday)
      .filter(p => {
        const parts = p.birthday.split('-');
        const bdayMonth = parseInt(parts[1], 10) - 1;
        const bdayDay = parseInt(parts[2], 10);
        return bdayDay === day && bdayMonth === month;
      })
      .map(p => ({
        id: `bday-${p.id}`,
        title: `${p.firstName} ${p.lastName}'in Doğum Günü`,
        type: 'birthday' as const,
        isAuto: true
      }));

    return [...standardEvents, ...birthdays];
  };

  const isToday = (day: number) => {
    const today = new Date();
    return day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
  };

  const handleAddEvent = (event: Omit<CalendarEvent, 'id'>) => {
    addEvent(event);
    toast.success('Etkinlik eklendi! ✅');
  };

  const handleUpdateEvent = (id: string, updates: Partial<CalendarEvent>) => {
    updateEvent(id, updates);
    toast.success('Etkinlik güncellendi! ✅');
    setEditingEvent(null);
  };

  const handleDeleteEvent = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    deleteEvent(id);
    toast.success('Etkinlik silindi');
  };

  // Clicking a day always opens the Day Detail Dialog
  const handleDayClick = (day: number) => {
    setSelectedDay(day);
    setDayDetailOpen(true);
  };

  // Open add event dialog for specified day
  const openAddDialogForDay = (day?: number) => {
    if (day) {
      setEditingEvent(null);
      setDialogOpen(true);
    }
  };

  // Open edit event dialog
  const openEditDialog = (event: CalendarEvent) => {
    setDayDetailOpen(false);
    setEditingEvent(event);
    setDialogOpen(true);
  };

  const selectedDateStr = selectedDay
    ? `${year}-${String(month + 1).padStart(2, '0')}-${String(selectedDay).padStart(2, '0')}`
    : undefined;

  const renderDays = () => {
    const days = [];

    for (let i = 0; i < startingDay; i++) {
      days.push(
        <div key={`empty-${i}`} className="h-14 md:h-28 p-1 md:p-2 border border-border/30" />
      );
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const dayEvents = getEventsForDate(day);
      const today = isToday(day);
      const hasEvents = dayEvents.length > 0;

      days.push(
        <div
          key={day}
          onClick={() => handleDayClick(day)}
          className={cn(
            "h-14 md:h-28 p-1 md:p-2 border border-border/30 cursor-pointer transition-all duration-300 hover:bg-muted/30 group relative",
            today && "bg-primary/5 border-primary/30",
          )}
        >
          <div className="flex items-center justify-between mb-0 md:mb-1">
            <span className={cn(
              "w-6 h-6 md:w-7 md:h-7 flex items-center justify-center rounded-lg text-xs md:text-sm font-medium",
              today && "bg-gradient-aurora text-white font-bold"
            )}>
              {day}
            </span>
            {/* Event count badge on mobile */}
            {hasEvents && (
              <span className="md:hidden w-5 h-5 rounded-full bg-primary/80 text-white text-[10px] flex items-center justify-center font-bold">
                {dayEvents.length}
              </span>
            )}
          </div>
          {/* Desktop: Show up to 2 event previews */}
          <div className="hidden md:block space-y-1 overflow-hidden">
            {dayEvents.slice(0, 2).map((event) => {
              const config = eventConfig[event.type];
              return (
                <div
                  key={event.id}
                  className={cn(
                    "text-xs px-1.5 py-0.5 rounded truncate",
                    config.color
                  )}
                >
                  {event.title}
                </div>
              );
            })}
            {dayEvents.length > 2 && (
              <div className="text-[10px] text-muted-foreground px-1">
                +{dayEvents.length - 2} daha
              </div>
            )}
          </div>
        </div>
      );
    }

    return days;
  };

  const upcomingEvents = useMemo(() => {
    const combined = [
      ...events.map(e => ({ ...e, isAuto: false })),
      ...people
        .filter(p => p.birthday)
        .map(p => {
          const bday = new Date(p.birthday);
          const now = new Date();
          const thisYearBday = new Date(now.getFullYear(), bday.getMonth(), bday.getDate());
          if (thisYearBday < new Date(now.setHours(0, 0, 0, 0))) {
            thisYearBday.setFullYear(now.getFullYear() + 1);
          }
          return {
            id: `bday-${p.id}`,
            title: `${p.firstName} ${p.lastName}'in Doğum Günü`,
            date: thisYearBday.toISOString().split('T')[0],
            type: 'birthday' as const,
            isAuto: true
          };
        })
    ];

    return combined
      .filter(event => new Date(event.date) >= new Date(new Date().setHours(0, 0, 0, 0)))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(0, 5);
  }, [events, people]);

  return (
    <MainLayout>
      <AddEventDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onAdd={handleAddEvent}
        onUpdate={handleUpdateEvent}
        eventToEdit={editingEvent}
        defaultDate={selectedDateStr}
      />

      {/* Header */}
      <div className="flex items-center justify-between mb-6 md:mb-8 animate-fade-in">
        <div>
          <h1 className="text-2xl md:text-4xl font-orbitron font-bold mb-1 md:mb-2">
            <span className="text-gradient-aurora">Takvim</span>
          </h1>
          <p className="text-sm md:text-lg text-muted-foreground hidden sm:block">
            Etkinliklerini ve hatırlatıcılarını takip et
          </p>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-4 md:gap-6">
        {/* Calendar Grid */}
        <div className="col-span-12 lg:col-span-9 animate-fade-in" style={{ animationDelay: '100ms' }}>
          <div className="glass-card p-3 md:p-6">
            {/* Month Navigation */}
            <div className="flex items-center justify-between mb-4 md:mb-6">
              <button
                onClick={prevMonth}
                className="w-9 h-9 md:w-10 md:h-10 rounded-lg glass-card flex items-center justify-center hover:bg-muted/50 transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <h2 className="font-orbitron text-lg md:text-2xl font-bold">
                {MONTHS[month]} {year}
              </h2>
              <button
                onClick={nextMonth}
                className="w-9 h-9 md:w-10 md:h-10 rounded-lg glass-card flex items-center justify-center hover:bg-muted/50 transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Day Headers */}
            <div className="grid grid-cols-7 mb-2">
              {DAYS.map((day) => (
                <div
                  key={day}
                  className="h-8 md:h-10 flex items-center justify-center text-xs md:text-sm font-medium text-muted-foreground"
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
          <div className="glass-card p-4 md:p-6">
            <h3 className="font-orbitron text-base md:text-lg font-semibold mb-4 flex items-center gap-2">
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
                    onClick={() => {
                      if (!(event as any).isAuto) {
                        openEditDialog(event as any);
                      }
                    }}
                  >
                    {!(event as any).isAuto && (
                      <button
                        onClick={(e) => handleDeleteEvent(event.id, e)}
                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-destructive/20 text-muted-foreground hover:text-destructive transition-all duration-300"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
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
          <div className="glass-card p-4 md:p-6 mt-4">
            <h3 className="font-orbitron text-sm font-semibold mb-3 text-muted-foreground">
              ETKİNLİK TÜRLERİ
            </h3>
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-2">
              {Object.entries(eventConfig).map(([type, config]) => {
                const Icon = config.icon;
                return (
                  <div key={type} className="flex items-center gap-2">
                    <div className={cn("w-6 h-6 rounded flex items-center justify-center", config.color)}>
                      <Icon className="w-3 h-3" />
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {config.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Day Detail Dialog - Opens when clicking any day */}
      <Dialog open={dayDetailOpen} onOpenChange={setDayDetailOpen}>
        <DialogContent className="glass-card border-border/50 max-w-md">
          <DialogHeader>
            <DialogTitle className="font-orbitron text-lg flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-primary" />
              {selectedDay && `${selectedDay} ${MONTHS[month]} ${year}`}
            </DialogTitle>
            <DialogDescription>
              Bu güne ait etkinlikler
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
            {selectedDay && getEventsForDate(selectedDay).length > 0 ? (
              getEventsForDate(selectedDay).map((event) => {
                const config = eventConfig[event.type];
                const Icon = config.icon;
                return (
                  <div
                    key={event.id}
                    className={cn(
                      "flex items-center gap-3 p-3 rounded-xl bg-muted/30 border border-border/30 transition-all duration-300 group",
                      !(event as any).isAuto && "hover:border-primary/30 cursor-pointer"
                    )}
                    onClick={() => {
                      if (!(event as any).isAuto) {
                        openEditDialog(event as any);
                      }
                    }}
                  >
                    <div className={cn(
                      "w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0",
                      config.color
                    )}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{event.title}</p>
                      <p className="text-xs text-muted-foreground capitalize">
                        {config.label}
                      </p>
                    </div>
                    {!(event as any).isAuto && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteEvent(event.id);
                          const remaining = getEventsForDate(selectedDay!).length - 1;
                          if (remaining <= 0) setDayDetailOpen(false);
                        }}
                        className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-destructive/20 text-muted-foreground hover:text-destructive transition-all duration-300"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="py-8 text-center text-muted-foreground/50 italic">
                <CalendarIcon className="w-10 h-10 mx-auto mb-2 opacity-30" />
                Bu günde etkinlik yok
              </div>
            )}
          </div>

          <Button
            variant="neon"
            className="w-full mt-2"
            onClick={() => {
              setDayDetailOpen(false);
              if (selectedDay) openAddDialogForDay(selectedDay);
            }}
          >
            <Plus className="w-4 h-4" />
            Bu Güne Etkinlik Ekle
          </Button>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
}
