import { useState, useEffect, useRef } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Plus, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useWeeklySchedule } from '@/hooks/useWeeklySchedule';
import { toast } from 'sonner';
import { Moon, Sun, Clock } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';

const DAYS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
const HOURS = Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, '0')}:00`);

const getDayName = (date: Date) => {
    const days = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
    return days[date.getDay()];
};

export default function WeeklySchedule() {
    const { weeklySchedule, addWeeklyItem, deleteWeeklyItem, getItemsForSlot } = useWeeklySchedule();
    const [now, setNow] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => setNow(new Date()), 60000);
        return () => clearInterval(timer);
    }, []);

    const currentDay = getDayName(now);
    const currentHour = `${String(now.getHours()).padStart(2, '0')}:00`;
    const scrollContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const scrollToCurrentHour = () => {
            const currentHourElement = document.getElementById(`hour-${currentHour}`);
            if (currentHourElement && scrollContainerRef.current) {
                const container = scrollContainerRef.current;
                const elementTop = currentHourElement.offsetTop;
                container.scrollTo({
                    top: elementTop - 100,
                    behavior: 'smooth'
                });
            }
        };

        const timer = setTimeout(scrollToCurrentHour, 100);
        return () => clearTimeout(timer);
    }, [currentHour]);

    const [dialogOpen, setDialogOpen] = useState(false);
    const [selectedDay, setSelectedDay] = useState('Pzt');
    const [startHour, setStartHour] = useState('08:00');
    const [endHour, setEndHour] = useState('09:00');
    const [activity, setActivity] = useState('');
    const [description, setDescription] = useState('');
    const [type, setType] = useState<'activity' | 'sleep'>('activity');

    // Mobile: selected day tab
    const [mobileDay, setMobileDay] = useState(currentDay);

    const handleSlotClick = (day: string, hour: string) => {
        setSelectedDay(day);
        setStartHour(hour);
        const nextHour = `${String((parseInt(hour) + 1) % 24).padStart(2, '0')}:00`;
        setEndHour(nextHour);
        setActivity('');
        setDescription('');
        setType('activity');
        setDialogOpen(true);
    };

    const handleSave = () => {
        if (!activity) return;

        addWeeklyItem({
            day: selectedDay,
            startHour,
            endHour,
            activity,
            description,
            type,
            color: type === 'sleep'
                ? 'bg-blue-500/20 text-blue-400 border-blue-500/30'
                : 'bg-accent-purple/20 text-accent-purple border-accent-purple/30',
        });

        toast.success('Rutin eklendi');
        setDialogOpen(false);
    };

    const handleDelete = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        deleteWeeklyItem(id);
        toast.success('Silindi');
    };

    const openNewDialog = () => {
        setSelectedDay('Pzt');
        setStartHour('08:00');
        setEndHour('09:00');
        setActivity('');
        setDescription('');
        setType('activity');
        setDialogOpen(true);
    };

    // Get items for a single day (mobile view)
    const getItemsForDay = (day: string) => {
        return weeklySchedule.filter(item => item.day === day)
            .sort((a, b) => a.startHour.localeCompare(b.startHour));
    };

    return (
        <MainLayout>
            {/* STICKY HEADER */}
            <div className="sticky top-0 z-20 bg-background/95 backdrop-blur-xl pb-4 border-b border-border/20 mb-6 -mx-4 px-6 md:mx-0 md:px-0 pt-2">
                <div className="flex items-center justify-between animate-fade-in">
                    <div>
                        <h1 className="text-2xl md:text-4xl font-orbitron font-bold mb-1 md:mb-2">
                            <span className="text-gradient-aurora">Haftalık Program</span>
                        </h1>
                        <p className="text-sm md:text-lg text-muted-foreground hidden sm:block">
                            Haftanı 24 saat boyunca planla ve rutinlerini yönet
                        </p>
                    </div>
                    <Button variant="neon" size="lg" onClick={openNewDialog} className="flex-shrink-0">
                        <Plus className="w-5 h-5 mr-0 md:mr-2" />
                        <span className="hidden sm:inline">Yeni Rutin</span>
                    </Button>
                </div>
            </div>

            {/* MOBILE VIEW: Day tabs + list */}
            <div className="md:hidden mt-4">
                {/* Day selector tabs */}
                <div className="flex gap-1 overflow-x-auto pb-3 -mx-4 px-4 scrollbar-hide">
                    {DAYS.map(day => (
                        <button
                            key={day}
                            onClick={() => setMobileDay(day)}
                            className={cn(
                                "flex-shrink-0 px-4 py-2 rounded-xl text-sm font-bold transition-all duration-200",
                                mobileDay === day
                                    ? "bg-gradient-aurora text-white shadow-lg"
                                    : "glass-card text-muted-foreground hover:text-foreground",
                                day === currentDay && mobileDay !== day && "border border-primary/40"
                            )}
                        >
                            {day}
                        </button>
                    ))}
                </div>

                {/* Routines list for selected day */}
                <div className="space-y-2 mt-2">
                    {getItemsForDay(mobileDay).length > 0 ? (
                        getItemsForDay(mobileDay).map(item => (
                            <div
                                key={item.id}
                                className={cn(
                                    "p-3 rounded-xl border relative group animate-fade-in",
                                    item.color || "bg-secondary/20 text-secondary-foreground border-border/30"
                                )}
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        {item.type === 'sleep' ? <Moon className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                                        <span className="font-bold text-sm">{item.activity}</span>
                                    </div>
                                    <button
                                        onClick={(e) => handleDelete(item.id, e)}
                                        className="p-1.5 rounded-lg hover:bg-destructive/20 text-muted-foreground hover:text-destructive transition-all"
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                                <div className="text-xs opacity-70 mt-1">
                                    {item.startHour} - {item.endHour}
                                </div>
                                {item.description && (
                                    <div className="text-xs opacity-60 mt-1">{item.description}</div>
                                )}
                            </div>
                        ))
                    ) : (
                        <div className="py-12 text-center text-muted-foreground/40 italic glass-card rounded-xl">
                            <Clock className="w-8 h-8 mx-auto mb-2 opacity-30" />
                            Bu günde rutin yok
                        </div>
                    )}

                    <Button
                        variant="outline"
                        className="w-full border-dashed border-primary/30 text-primary hover:bg-primary/10"
                        onClick={() => {
                            setSelectedDay(mobileDay);
                            setStartHour('08:00');
                            setEndHour('09:00');
                            setActivity('');
                            setDescription('');
                            setType('activity');
                            setDialogOpen(true);
                        }}
                    >
                        <Plus className="w-4 h-4 mr-2" />
                        {mobileDay} günü için rutin ekle
                    </Button>
                </div>
            </div>

            {/* DESKTOP VIEW: Full grid */}
            <div
                ref={scrollContainerRef}
                className="hidden md:block glass-card overflow-x-auto max-h-[70vh] relative scroll-smooth mt-4"
            >
                <div className="min-w-[900px]">
                    {/* Header - Sticky */}
                    <div className="grid grid-cols-[80px_repeat(7,1fr)] sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b border-border/50">
                        <div className="p-4 font-orbitron font-bold text-center text-muted-foreground">
                            #
                        </div>
                        {DAYS.map(day => (
                            <div
                                key={day}
                                className={cn(
                                    "p-4 font-orbitron font-bold text-center border-l border-border/30 transition-colors",
                                    day === currentDay ? "text-primary bg-primary/5" : "text-foreground"
                                )}
                            >
                                {day}
                            </div>
                        ))}
                    </div>

                    {/* Grid */}
                    {HOURS.map(hour => (
                        <div
                            key={hour}
                            id={`hour-${hour}`}
                            className={cn(
                                "grid grid-cols-[80px_repeat(7,1fr)] border-b border-border/30 hover:bg-muted/5 transition-colors",
                                hour === currentHour && "bg-primary/5"
                            )}
                        >
                            {/* Time Column */}
                            <div className={cn(
                                "p-3 text-sm font-medium text-center border-r border-border/30 flex items-center justify-center transition-colors",
                                hour === currentHour ? "text-primary bg-primary/10" : "text-muted-foreground bg-muted/5"
                            )}>
                                {hour}
                            </div>

                            {/* Day Columns */}
                            {DAYS.map(day => {
                                const items = getItemsForSlot(day, hour);
                                const isCurrentSlot = day === currentDay && hour === currentHour;
                                return (
                                    <div
                                        key={`${day}-${hour}`}
                                        onClick={() => handleSlotClick(day, hour)}
                                        className={cn(
                                            "min-h-[70px] p-1 border-l border-border/30 cursor-pointer hover:bg-primary/10 transition-all relative group",
                                            day === currentDay && "bg-primary/5",
                                            isCurrentSlot && "bg-primary/20 ring-1 ring-inset ring-primary/50 shadow-[0_0_15px_hsl(var(--primary)/0.2)]"
                                        )}
                                    >
                                        {isCurrentSlot && (
                                            <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-transparent pointer-events-none animate-pulse" />
                                        )}
                                        {items.map(item => (
                                            <div
                                                key={item.id}
                                                className={cn(
                                                    "text-xs p-1.5 rounded mb-1 relative group/item animate-scale-in border",
                                                    item.color || "bg-secondary/20 text-secondary-foreground"
                                                )}
                                                title={item.description}
                                            >
                                                <div className="flex items-center gap-1 font-bold">
                                                    {item.type === 'sleep' ? <Moon className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                                                    <span className="truncate">{item.activity}</span>
                                                </div>
                                                <div className="text-[10px] opacity-70">
                                                    {item.startHour} - {item.endHour}
                                                </div>
                                                <button
                                                    onClick={(e) => handleDelete(item.id, e)}
                                                    className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-destructive text-white flex items-center justify-center opacity-0 group-hover/item:opacity-100 transition-opacity shadow-lg"
                                                >
                                                    <Trash2 className="w-3 h-3" />
                                                </button>
                                            </div>
                                        ))}

                                        {/* Hover Plus Icon */}
                                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 pointer-events-none">
                                            <Plus className="w-4 h-4 text-muted-foreground/30" />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ))}
                </div>
            </div>

            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent className="glass-card border-primary/30 sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle className="font-orbitron text-gradient-aurora">Program Detayları</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Gün</Label>
                                <Select value={selectedDay} onValueChange={setSelectedDay}>
                                    <SelectTrigger className="bg-muted/50">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {DAYS.map(day => <SelectItem key={day} value={day}>{day}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>Aktivite Tipi</Label>
                                <div className="flex gap-2">
                                    <Button
                                        type="button"
                                        variant={type === 'activity' ? 'neon' : 'outline'}
                                        className="flex-1 h-9 px-2"
                                        onClick={() => setType('activity')}
                                    >
                                        Aktivite
                                    </Button>
                                    <Button
                                        type="button"
                                        variant={type === 'sleep' ? 'neon' : 'outline'}
                                        className="flex-1 h-9 px-2"
                                        onClick={() => setType('sleep')}
                                    >
                                        Uyku
                                    </Button>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Başlangıç</Label>
                                <Input type="time" value={startHour} onChange={e => setStartHour(e.target.value)} className="bg-muted/50" />
                            </div>
                            <div className="space-y-2">
                                <Label>Bitiş</Label>
                                <Input type="time" value={endHour} onChange={e => setEndHour(e.target.value)} className="bg-muted/50" />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Başlık</Label>
                            <Input
                                value={activity}
                                onChange={(e) => setActivity(e.target.value)}
                                placeholder="Ders, spor, uyku..."
                                className="bg-muted/50"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>Açıklama</Label>
                            <Input
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Opsiyonel notlar..."
                                className="bg-muted/50"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setDialogOpen(false)}>İptal</Button>
                        <Button variant="neon" onClick={handleSave}>Kaydet</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </MainLayout>
    );
}
