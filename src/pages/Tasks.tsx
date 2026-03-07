import { useState } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Plus, CheckCircle2, Circle, Clock, AlertTriangle, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTasks } from '@/hooks/useTasks';
import AddTaskDialog from '@/components/dialogs/AddTaskDialog';
import { MentionText } from '@/components/ui/MentionInput';
import PersonDetailDialog from '@/components/dialogs/PersonDetailDialog';
import { Person } from '@/hooks/usePeople';
import { toast } from 'sonner';

const priorityConfig = {
  low: { label: 'Düşük', class: 'bg-green-500/20 text-green-400 border-green-500/30' },
  medium: { label: 'Orta', class: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' },
  high: { label: 'Yüksek', class: 'bg-red-500/20 text-red-400 border-red-500/30' },
};

const statusConfig = {
  pending: { label: 'Bekliyor', icon: Circle },
  'in-progress': { label: 'Yapılıyor', icon: Clock },
  completed: { label: 'Tamamlandı', icon: CheckCircle2 },
};

export default function Tasks() {
  const { tasks, addTask, toggleTaskStatus, deleteTask } = useTasks();
  const [filter, setFilter] = useState<'all' | 'pending' | 'in-progress' | 'completed'>('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [mentionPerson, setMentionPerson] = useState<Person | null>(null);
  const [mentionDialogOpen, setMentionDialogOpen] = useState(false);

  const handleMentionClick = (p: Person) => {
    setMentionPerson(p);
    setMentionDialogOpen(true);
  };

  const filteredTasks = tasks.filter(task =>
    filter === 'all' ? true : task.status === filter
  );

  const taskCounts = {
    all: tasks.length,
    pending: tasks.filter(t => t.status === 'pending').length,
    'in-progress': tasks.filter(t => t.status === 'in-progress').length,
    completed: tasks.filter(t => t.status === 'completed').length,
  };

  const handleToggleStatus = (id: string) => {
    toggleTaskStatus(id);
    toast.success('Görev durumu güncellendi');
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    deleteTask(id);
    toast.success('Görev silindi');
  };

  const handleAddTask = (task: Parameters<typeof addTask>[0]) => {
    addTask(task);
    toast.success('Görev eklendi! ✅');
  };

  return (
    <>
    <MainLayout>
      <AddTaskDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onAdd={handleAddTask}
      />

      {/* Header */}
      <div className="flex items-center justify-between mb-8 animate-fade-in px-1">
        <div>
          <h1 className="text-2xl md:text-4xl font-orbitron font-bold mb-2">
            <span className="text-gradient-aurora">Görevler</span>
          </h1>
          <p className="text-lg text-muted-foreground">
            Yapılacakları takip et, hedeflerine ulaş
          </p>
        </div>
        <Button variant="neon" size="lg" onClick={() => setDialogOpen(true)} className="flex-shrink-0">
          <Plus className="w-5 h-5" />
          <span className="hidden sm:inline">Yeni Görev</span>
        </Button>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-6 animate-fade-in overflow-x-auto scrollbar-hide -mx-4 px-4 md:mx-0 md:px-0" style={{ animationDelay: '100ms' }}>
        {(['all', 'pending', 'in-progress', 'completed'] as const).map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={cn(
              "px-3 py-2 rounded-lg font-medium transition-all duration-300 whitespace-nowrap text-sm flex-shrink-0",
              filter === status
                ? "bg-gradient-aurora text-white shadow-lg"
                : "glass-card hover:bg-muted/50"
            )}
            style={filter === status ? { boxShadow: '0 0 15px hsl(var(--primary) / 0.3)' } : {}}
          >
            {status === 'all' && 'Tümü'}
            {status === 'pending' && 'Bekliyor'}
            {status === 'in-progress' && 'Yapılıyor'}
            {status === 'completed' && 'Tamamlandı'}
            <span className="ml-2 text-sm opacity-70">({taskCounts[status]})</span>
          </button>
        ))}
      </div>

      {/* Task List */}
      <div className="space-y-4">
        {filteredTasks.map((task, index) => {
          const StatusIcon = statusConfig[task.status].icon;
          const priority = priorityConfig[task.priority];

          return (
            <div
              key={task.id}
              className={cn(
                "glass-card-glow p-5 flex items-start gap-4 group cursor-pointer animate-fade-in",
                task.status === 'completed' && "opacity-60"
              )}
              style={{ animationDelay: `${(index + 2) * 50}ms` }}
            >
              {/* Status Icon */}
              <button
                onClick={() => handleToggleStatus(task.id)}
                className={cn(
                  "mt-1 transition-all duration-300",
                  task.status === 'completed' ? "text-green-400" : "text-muted-foreground hover:text-primary"
                )}
              >
                <StatusIcon className="w-6 h-6" />
              </button>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-1">
                  <h3 className={cn(
                    "font-semibold text-lg",
                    task.status === 'completed' && "line-through text-muted-foreground"
                  )}>
                    <MentionText text={task.title} onMentionClick={handleMentionClick} />
                  </h3>
                  {task.subject && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                      {task.subject}
                    </span>
                  )}
                </div>
                {task.description && (
                  <MentionText
                    text={task.description}
                    className="text-muted-foreground text-sm mb-2"
                    onMentionClick={handleMentionClick}
                  />
                )}
                <div className="flex items-center gap-4 text-sm">
                  <span className="flex items-center gap-1 text-muted-foreground text-xs md:text-sm">
                    <Clock className="w-4 h-4" />
                    {task.dueDate ? new Date(task.dueDate).toLocaleDateString('tr-TR', {
                      day: 'numeric',
                      month: 'short'
                    }) : 'Tarih Yok'}
                    {task.dueTime && ` ${task.dueTime}`}
                  </span>
                  <span className={cn(
                    "px-2 py-0.5 rounded-full text-xs border",
                    priority.class
                  )}>
                    {priority.label}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2">
                {task.status !== 'completed' && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="opacity-0 group-hover:opacity-100 text-green-400 hover:text-green-500 hover:bg-green-500/10"
                    onClick={() => handleToggleStatus(task.id)}
                  >
                    Tamamla
                  </Button>
                )}
                {task.priority === 'high' && task.status !== 'completed' && (
                  <AlertTriangle className="w-5 h-5 text-red-400 animate-pulse" />
                )}
                <button
                  onClick={(e) => handleDelete(task.id, e)}
                  className="opacity-0 group-hover:opacity-100 p-2 rounded-lg hover:bg-destructive/20 text-muted-foreground hover:text-destructive transition-all duration-300"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {filteredTasks.length === 0 && (
        <div className="glass-card p-12 text-center animate-fade-in">
          <CheckCircle2 className="w-16 h-16 mx-auto mb-4 text-green-400" />
          <h3 className="font-orbitron text-xl font-semibold mb-2">
            Harika İş!
          </h3>
          <p className="text-muted-foreground">
            Bu kategoride görev bulunmuyor.
          </p>
        </div>
      )}
    </MainLayout>

    <PersonDetailDialog
      person={mentionPerson}
      open={mentionDialogOpen}
      onOpenChange={setMentionDialogOpen}
    />
    </>
  );
}
