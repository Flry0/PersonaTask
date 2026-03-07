import { useState } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { ChevronRight, ChevronDown, BookOpen, CheckCircle2, Circle, RefreshCw, Star, Plus, Trash2, Edit2, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { useAcademic, TopicStatus } from '@/hooks/useAcademic';
import { toast } from 'sonner';

const statusConfig = {
  'not-learned': { icon: Circle, label: 'Öğrenilmedi', class: 'text-muted-foreground' },
  'learning': { icon: RefreshCw, label: 'Öğreniliyor', class: 'text-yellow-400' },
  'review': { icon: RefreshCw, label: 'Tekrar', class: 'text-secondary' },
  'learned': { icon: CheckCircle2, label: 'Öğrenildi', class: 'text-green-400' },
  'important': { icon: Star, label: 'Önemli', class: 'text-primary' },
};

type AddType = 'grade' | 'subject' | 'unit' | 'topic' | null;

export default function Academic() {
  const { data, cycleTopicStatus, stats, addGrade, removeGrade, addSubject, removeSubject, addUnit, removeUnit, addTopic, removeTopic } = useAcademic();
  const [expandedGrades, setExpandedGrades] = useState<string[]>(['9']);
  const [expandedSubjects, setExpandedSubjects] = useState<string[]>(['math-9']);
  const [expandedUnits, setExpandedUnits] = useState<string[]>(['sets']);
  const [editMode, setEditMode] = useState(false);

  // Dialog State
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogType, setDialogType] = useState<AddType>(null);
  const [dialogParentId, setDialogParentId] = useState<string>('');
  const [dialogParentId2, setDialogParentId2] = useState<string>(''); // For deeper nesting
  const [dialogParentId3, setDialogParentId3] = useState<string>(''); // For deepest nesting
  const [newItemName, setNewItemName] = useState('');

  const toggleGrade = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedGrades(prev =>
      prev.includes(id) ? prev.filter(g => g !== id) : [...prev, id]
    );
  };

  const toggleSubject = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedSubjects(prev =>
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  const toggleUnit = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedUnits(prev =>
      prev.includes(id) ? prev.filter(u => u !== id) : [...prev, id]
    );
  };

  const handleTopicClick = (topicId: string, currentStatus: TopicStatus) => {
    if (editMode) return;
    cycleTopicStatus(topicId);

    // Status text logic is purely visual here, simplified
    toast.success('Durum güncellendi');
  };

  const openAddDialog = (type: AddType, p1: string = '', p2: string = '', p3: string = '') => {
    setDialogType(type);
    setDialogParentId(p1);
    setDialogParentId2(p2);
    setDialogParentId3(p3);
    setNewItemName('');
    setDialogOpen(true);
  };

  const handleAddItem = () => {
    if (!newItemName) return;

    if (dialogType === 'grade') {
      addGrade(newItemName);
    } else if (dialogType === 'subject') {
      addSubject(dialogParentId, newItemName);
    } else if (dialogType === 'unit') {
      addUnit(dialogParentId, dialogParentId2, newItemName);
    } else if (dialogType === 'topic') {
      addTopic(dialogParentId, dialogParentId2, dialogParentId3, newItemName);
    }
    toast.success(`${newItemName} eklendi`);
    setDialogOpen(false);
  };

  const calculateProgress = (topics: { status: TopicStatus }[]) => {
    if (topics.length === 0) return 0;
    const learned = topics.filter(t => t.status === 'learned' || t.status === 'important').length;
    return Math.round((learned / topics.length) * 100);
  };

  const totalTopics = stats.learned + stats.learning + stats.review + stats.notLearned;
  const overallProgress = totalTopics > 0 ? Math.round((stats.learned / totalTopics) * 100) : 0;

  return (
    <MainLayout>
      {/* Header */}
      <div className="flex items-center justify-between mb-8 animate-fade-in">
        <div>
          <h1 className="text-2xl md:text-4xl font-orbitron font-bold mb-2">
            <span className="text-gradient-aurora">Akademik Takip</span>
          </h1>
          <p className="text-lg text-muted-foreground">
            Derslerini ve konularını buradan takip et
          </p>
        </div>
        <Button
          variant={editMode ? "destructive" : "neon"}
          onClick={() => setEditMode(!editMode)}
          className="gap-2"
        >
          {editMode ? <CheckCircle2 className="w-4 h-4" /> : <Edit2 className="w-4 h-4" />}
          {editMode ? 'Düzenlemeyi Bitir' : 'Düzenle'}
        </Button>
      </div>

      {/* Stats Overview - Hide in Edit Mode or Keep? Keep for context */}
      {!editMode && (
        <div className="grid grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Öğrenildi', value: stats.learned },
            { label: 'Öğreniliyor', value: stats.learning },
            { label: 'Tekrar', value: stats.review },
            { label: 'Bekliyor', value: stats.notLearned },
          ].map((stat, i) => (
            <div key={stat.label} className="glass-card p-4 text-center animate-fade-in" style={{ animationDelay: `${i * 50}ms` }}>
              <p className="text-2xl font-orbitron font-bold text-gradient-aurora">
                {stat.value}
              </p>
              <p className="text-sm text-muted-foreground">{stat.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Academic Tree */}
      <div className="space-y-4">
        {data.map((grade) => (
          <div key={grade.id} className="glass-card overflow-hidden animate-fade-in group/grade">
            {/* Grade Header */}
            <div
              className="w-full flex items-center gap-4 p-4 hover:bg-muted/30 transition-colors"
            >
              <button onClick={(e) => toggleGrade(grade.id, e)}>
                {expandedGrades.includes(grade.id) ? (
                  <ChevronDown className="w-5 h-5 text-primary" />
                ) : (
                  <ChevronRight className="w-5 h-5 text-muted-foreground" />
                )}
              </button>

              <BookOpen className="w-5 h-5 text-secondary" />
              <span className="font-orbitron font-semibold text-lg">{grade.name}</span>

              <div className="flex-1" />

              {editMode ? (
                <div className="flex items-center gap-2">
                  <Button size="icon" variant="ghost" className="h-8 w-8 text-green-400" onClick={() => openAddDialog('subject', grade.id)}>
                    <Plus className="w-4 h-4" />
                  </Button>
                  <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => removeGrade(grade.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <>
                  <div className="progress-aurora w-32 h-2">
                    <div className="progress-aurora-fill" style={{ width: `${overallProgress}%` }} />
                  </div>
                  <span className="text-sm text-muted-foreground">{overallProgress}%</span>
                </>
              )}
            </div>

            {/* Subjects */}
            {expandedGrades.includes(grade.id) && (
              <div className="border-t border-border">
                {grade.subjects.map((subject) => (
                  <div key={subject.id}>
                    {/* Subject Header */}
                    <div
                      className="w-full flex items-center gap-4 p-4 pl-12 hover:bg-muted/30 transition-colors group/subject"
                    >
                      <button onClick={(e) => toggleSubject(subject.id, e)}>
                        {expandedSubjects.includes(subject.id) ? (
                          <ChevronDown className="w-4 h-4 text-primary" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-muted-foreground" />
                        )}
                      </button>
                      <span className={cn(
                        "w-3 h-3 rounded-full",
                        subject.color === 'purple' ? 'bg-primary' : 'bg-secondary'
                      )} />
                      <span className="font-semibold">{subject.name}</span>

                      <div className="flex-1" />

                      {editMode ? (
                        <div className="flex items-center gap-2">
                          <Button size="icon" variant="ghost" className="h-8 w-8 text-green-400" onClick={() => openAddDialog('unit', grade.id, subject.id)}>
                            <Plus className="w-4 h-4" />
                          </Button>
                          <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => removeSubject(grade.id, subject.id)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      ) : (
                        <span className="text-sm text-muted-foreground">
                          {subject.units.length} ünite
                        </span>
                      )}
                    </div>

                    {/* Units */}
                    {expandedSubjects.includes(subject.id) && (
                      <div className="bg-muted/10">
                        {subject.units.map((unit) => (
                          <div key={unit.id}>
                            {/* Unit Header */}
                            <div
                              className="w-full flex items-center gap-4 p-3 pl-20 hover:bg-muted/30 transition-colors group/unit"
                            >
                              <button onClick={(e) => toggleUnit(unit.id, e)}>
                                {expandedUnits.includes(unit.id) ? (
                                  <ChevronDown className="w-4 h-4 text-secondary" />
                                ) : (
                                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                                )}
                              </button>
                              <span className="text-sm font-medium">{unit.name}</span>

                              <div className="flex-1" />

                              {editMode ? (
                                <div className="flex items-center gap-2">
                                  <Button size="icon" variant="ghost" className="h-8 w-8 text-green-400" onClick={() => openAddDialog('topic', grade.id, subject.id, unit.id)}>
                                    <Plus className="w-4 h-4" />
                                  </Button>
                                  <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => removeUnit(grade.id, subject.id, unit.id)}>
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </div>
                              ) : (
                                <>
                                  <div className="progress-aurora w-20 h-1.5">
                                    <div
                                      className="progress-aurora-fill"
                                      style={{ width: `${calculateProgress(unit.topics)}%` }}
                                    />
                                  </div>
                                  <span className="text-xs text-muted-foreground w-8">
                                    {calculateProgress(unit.topics)}%
                                  </span>
                                </>
                              )}
                            </div>

                            {/* Topics */}
                            {expandedUnits.includes(unit.id) && (
                              <div className="py-2">
                                {unit.topics.map((topic) => {
                                  const config = statusConfig[topic.status];
                                  const Icon = config.icon;
                                  return (
                                    <div
                                      key={topic.id}
                                      onClick={() => handleTopicClick(topic.id, topic.status)}
                                      className="flex items-center gap-3 px-4 py-2 pl-28 hover:bg-muted/20 transition-colors cursor-pointer group"
                                    >
                                      <Icon className={cn("w-4 h-4 transition-transform group-hover:scale-110", config.class)} />
                                      <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">
                                        {topic.name}
                                      </span>

                                      <div className="flex-1" />

                                      {editMode ? (
                                        <Button size="icon" variant="ghost" className="h-6 w-6 text-destructive opacity-0 group-hover:opacity-100" onClick={(e) => { e.stopPropagation(); removeTopic(grade.id, subject.id, unit.id, topic.id); }}>
                                          <Trash2 className="w-3 h-3" />
                                        </Button>
                                      ) : (
                                        <span className={cn(
                                          "text-xs px-2 py-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity",
                                          topic.status === 'learned' && 'status-completed',
                                          topic.status === 'learning' && 'status-in-progress',
                                          topic.status === 'review' && 'status-pending',
                                          topic.status === 'important' && 'status-important',
                                        )}>
                                          {config.label}
                                        </span>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}

        {editMode && (
          <Button variant="outline" className="w-full border-dashed" onClick={() => openAddDialog('grade')}>
            <Plus className="w-4 h-4 mr-2" />
            Yeni Sınıf / Bölüm Ekle
          </Button>
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="glass-card sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>
              {dialogType === 'grade' && 'Sınıf/Bölüm Ekle'}
              {dialogType === 'subject' && 'Ders Ekle'}
              {dialogType === 'unit' && 'Ünite/Konu Ekle'}
              {dialogType === 'topic' && 'Alt Başlık Ekle'}
            </DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Label>İsim</Label>
            <Input
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              className="bg-muted/50 mt-2"
              autoFocus
              onKeyDown={(e) => e.key === 'Enter' && handleAddItem()}
            />
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setDialogOpen(false)}>İptal</Button>
            <Button variant="neon" onClick={handleAddItem}>Ekle</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
}
