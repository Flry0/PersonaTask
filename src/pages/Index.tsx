import { useMemo } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import CurrentTaskCard from '@/components/dashboard/CurrentTaskCard';
import ScheduleTimeline from '@/components/dashboard/ScheduleTimeline';
import StatsCard from '@/components/dashboard/StatsCard';
import ProgressRing from '@/components/dashboard/ProgressRing';
import UpcomingEvents from '@/components/dashboard/UpcomingEvents';
import { BookOpen, CheckSquare, Users, Target, Clock, Moon, Sun } from 'lucide-react';
import { useSchedule } from '@/hooks/useSchedule';
import { useTasks } from '@/hooks/useTasks';
import { usePeople } from '@/hooks/usePeople';
import { useEvents } from '@/hooks/useEvents';
import { useAcademic } from '@/hooks/useAcademic';
import { toast } from 'sonner';
import { useWeeklySchedule } from '@/hooks/useWeeklySchedule';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useSettings } from '@/hooks/useSettings';
import OnboardingDialog from '@/components/onboarding/OnboardingDialog';

export default function Index() {
  const { schedule, currentTask, completeCurrentTask, postponeCurrentTask, completedCount: scheduleCompletedCount, progress: scheduleProgress } = useSchedule();
  const { tasks, toggleTaskStatus } = useTasks();
  const { people } = usePeople();
  const { events } = useEvents();
  const { stats } = useAcademic();
  const { weeklySchedule, toggleWeeklyItemCompletion } = useWeeklySchedule();
  const { settings, updateSetting } = useSettings();

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return 'Günaydın';
    if (hour >= 12 && hour < 18) return 'İyi Günler';
    if (hour >= 18 && hour < 22) return 'İyi Akşamlar';
    return 'İyi Geceler';
  };

  const handleTaskComplete = () => {
    completeCurrentTask();
    toast.success('Görev tamamlandı! 🎉');
  };

  const handleTaskPostpone = () => {
    postponeCurrentTask();
    toast.info('Görev ertelendi');
  };

  const dayMap = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
  const todayName = dayMap[new Date().getDay()];
  const todayDateStr = new Date().toISOString().split('T')[0];

  const todayRoutines = weeklySchedule
    .filter(item => item.day === todayName)
    .sort((a, b) => a.startHour.localeCompare(b.startHour));

  // Bugüne ait görevleri filtrele
  const todayTasks = useMemo(() => {
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    return tasks
      .filter(t => t.dueDate === todayStr)
      .map(t => ({
        id: `task-${t.id}`,
        time: t.dueTime || '—',
        title: t.title,
        status: t.status === 'completed' ? 'completed' as const : t.status === 'in-progress' ? 'current' as const : 'upcoming' as const,
        subject: t.subject,
      }))
      .sort((a, b) => a.time.localeCompare(b.time));
  }, [tasks]);

  // Schedule + bugünün görevlerini birleştir
  const combinedSchedule = useMemo(() => {
    return [...schedule, ...todayTasks].sort((a, b) => {
      // completed en altta, current en üstte
      const statusOrder = { current: 0, upcoming: 1, completed: 2 };
      return statusOrder[a.status] - statusOrder[b.status];
    });
  }, [schedule, todayTasks]);

  const handleRoutineToggle = (id: string) => {
    toggleWeeklyItemCompletion(id, todayDateStr);
    toast.success('Rutin durumu güncellendi');
  };

  const upcomingEventsFormatted = useMemo(() => {
    const combined = [
      ...events.map(e => ({ ...e, isAuto: false })),
      ...people
        .filter(p => p.birthday)
        .map(p => {
          // Parse date parts directly to avoid timezone issues
          const parts = p.birthday.split('-');
          const bdayMonth = parseInt(parts[1], 10) - 1;
          const bdayDay = parseInt(parts[2], 10);
          const now = new Date();
          const thisYearBday = new Date(now.getFullYear(), bdayMonth, bdayDay);
          if (thisYearBday < new Date(now.getFullYear(), now.getMonth(), now.getDate())) {
            thisYearBday.setFullYear(now.getFullYear() + 1);
          }
          return {
            id: `bday-${p.id}`,
            title: `${p.firstName} ${p.lastName}'in Doğum Günü`,
            date: `${thisYearBday.getFullYear()}-${String(thisYearBday.getMonth() + 1).padStart(2, '0')}-${String(thisYearBday.getDate()).padStart(2, '0')}`,
            type: 'birthday' as const,
            isAuto: true
          };
        })
    ];

    return combined
      .filter(e => new Date(e.date) >= new Date(new Date().setHours(0, 0, 0, 0)))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(0, 4)
      .map(e => {
        // Parse date directly to avoid timezone issues
        const dateParts = e.date.split('-');
        const dateObj = new Date(parseInt(dateParts[0]), parseInt(dateParts[1]) - 1, parseInt(dateParts[2]));
        return {
          ...e,
          date: dateObj.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }),
        };
      });
  }, [events, people]);

  const weekTasks = tasks.filter(t => {
    const taskDate = new Date(t.dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const weekFromNow = new Date();
    weekFromNow.setDate(today.getDate() + 7);
    weekFromNow.setHours(23, 59, 59, 999);
    return taskDate >= today && taskDate <= weekFromNow && t.status !== 'completed';
  }).length;

  const academicProgress = Math.round((stats.learned / (stats.learned + stats.learning + stats.review + stats.notLearned)) * 100) || 0;

  const nextRoutine = useMemo(() => {
    const now = new Date();
    const currentTimeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    return todayRoutines.find(routine => {
      const isCompleted = routine.completedDates?.includes(todayDateStr);
      return !isCompleted && routine.endHour > currentTimeStr;
    });
  }, [todayRoutines, todayDateStr]);

  const routineProgress = useMemo(() => {
    if (todayRoutines.length === 0) return 0;
    const completedCount = todayRoutines.filter(r => r.completedDates?.includes(todayDateStr)).length;
    return Math.round((completedCount / todayRoutines.length) * 100);
  }, [todayRoutines, todayDateStr]);

  const routineSublabel = `${todayRoutines.length} rutinden ${todayRoutines.filter(r => r.completedDates?.includes(todayDateStr)).length} tamamlandı`;

  return (
    <MainLayout>
      {!settings.userName && (
        <OnboardingDialog onComplete={(name) => updateSetting('userName', name)} />
      )}

      {/* Header */}
      <div className="mb-8 animate-fade-in">
        <h1 className="text-2xl md:text-4xl font-orbitron font-bold mb-2">
          <span className="text-foreground">{getGreeting()}, </span>
          <span className="text-gradient-aurora">{settings.userName || 'Kullanıcı'}</span>
        </h1>
        <p className="text-lg text-muted-foreground">
          Bugün için {combinedSchedule.length} görevin var. Harika gidiyorsun! 🚀
        </p>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-12 gap-6">
        {/* Current Task area */}
        <div className="col-span-12 lg:col-span-8 animate-scale-in">
          {currentTask ? (
            <CurrentTaskCard
              time={currentTask.time}
              title={currentTask.title}
              description={currentTask.subject ? `${currentTask.subject} dersi çalışması` : undefined}
              subject={currentTask.subject}
              onComplete={handleTaskComplete}
              onPostpone={handleTaskPostpone}
            />
          ) : nextRoutine ? (
            <CurrentTaskCard
              time={`${nextRoutine.startHour} - ${nextRoutine.endHour}`}
              title={nextRoutine.activity}
              description={nextRoutine.description || "Sıradaki rutinin başlama zamanı yaklaşıyor."}
              subject="Rutin"
              onComplete={() => handleRoutineToggle(nextRoutine.id)}
              showPostpone={false}
              icon={nextRoutine.type === 'sleep' ? Moon : Sun}
            />
          ) : (
            <div className="glass-card p-8 text-center h-full flex flex-col items-center justify-center">
              <h2 className="text-2xl font-orbitron font-bold text-gradient-aurora mb-2">
                Tebrikler! 🎉
              </h2>
              <p className="text-muted-foreground">Bugünkü tüm görevlerini tamamladın!</p>
            </div>
          )}
        </div>

        {/* Progress Ring */}
        <div className="col-span-12 lg:col-span-4 animate-scale-in" style={{ animationDelay: '100ms' }}>
          <ProgressRing
            progress={routineProgress}
            label="Günlük İlerleme"
            sublabel={routineSublabel}
          />
        </div>

        {/* Stats Cards */}
        <div className="col-span-6 lg:col-span-3 animate-fade-in" style={{ animationDelay: '150ms' }}>
          <StatsCard
            title="Akademik"
            value={`${academicProgress}%`}
            subtitle="Genel İlerleme"
            icon={BookOpen}
            variant="purple"
            className="border-primary/20"
          />
        </div>
        <div className="col-span-6 lg:col-span-3 animate-fade-in" style={{ animationDelay: '200ms' }}>
          <StatsCard
            title="Görevler"
            value={weekTasks.toString()}
            subtitle="Bu Hafta"
            icon={CheckSquare}
            variant="cyan"
            className="border-secondary/20"
          />
        </div>
        <div className="col-span-6 lg:col-span-3 animate-fade-in" style={{ animationDelay: '250ms' }}>
          <StatsCard
            title="Kişiler"
            value={people.length.toString()}
            subtitle="Kayıtlı"
            icon={Users}
            variant="pink"
          />
        </div>
        <div className="col-span-6 lg:col-span-3 animate-fade-in" style={{ animationDelay: '300ms' }}>
          <StatsCard
            title="Etkinlikler"
            value={upcomingEventsFormatted.length.toString()}
            subtitle="Gelecek"
            icon={Target}
            variant="purple"
            className="border-primary/20"
          />
        </div>

        {/* Routines & Timeline Grid */}
        <div className="col-span-12 lg:col-span-7 space-y-6 animate-fade-in" style={{ animationDelay: '350ms' }}>
          {/* Today's Routines */}
          <div className="glass-card p-6">
            <h3 className="font-orbitron font-bold text-lg mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              Bugünün Rutini
            </h3>
            <div className="space-y-3">
              {todayRoutines.length > 0 ? (
                todayRoutines.map(routine => {
                  const isCompleted = routine.completedDates?.includes(todayDateStr);
                  return (
                    <div
                      key={routine.id}
                      className={cn(
                        "flex items-center justify-between p-3 rounded-xl border transition-all duration-300",
                        isCompleted
                          ? "bg-green-500/10 border-green-500/20 opacity-60"
                          : "bg-muted/30 border-border/50 hover:border-primary/30"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "w-10 h-10 rounded-lg flex items-center justify-center",
                          routine.type === 'sleep' ? "bg-blue-500/10 text-blue-400" : "bg-primary/10 text-primary"
                        )}>
                          {routine.type === 'sleep' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                        </div>
                        <div>
                          <p className={cn("font-semibold text-sm", isCompleted && "line-through")}>
                            {routine.activity}
                          </p>
                          <p className="text-[10px] text-muted-foreground uppercase tracking-widest">
                            {routine.startHour} - {routine.endHour}
                          </p>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant={isCompleted ? "ghost" : "neon"}
                        className="h-8 text-xs px-3"
                        onClick={() => handleRoutineToggle(routine.id)}
                      >
                        {isCompleted ? "Geri Al" : "Tamamla"}
                      </Button>
                    </div>
                  );
                })
              ) : (
                <p className="text-center text-muted-foreground text-sm italic py-4">Sakin bir gün... Hiç rutin yok.</p>
              )}
            </div>
          </div>

          <ScheduleTimeline
            items={combinedSchedule}
            onToggleTask={(taskId) => {
              toggleTaskStatus(taskId);
              toast.success('Görev tamamlandı! 🎉');
            }}
          />
        </div>

        {/* Upcoming Events */}
        <div className="col-span-12 lg:col-span-5 animate-fade-in" style={{ animationDelay: '400ms' }}>
          <UpcomingEvents events={upcomingEventsFormatted} />
        </div>
      </div>
    </MainLayout>
  );
}
