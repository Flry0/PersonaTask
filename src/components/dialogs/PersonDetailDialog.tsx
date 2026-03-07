import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Person, usePeople } from '@/hooks/usePeople';
import { MapPin, Gift, Heart, Users, UserCircle, Calendar, StickyNote, FolderPlus, Plus, X, Folder, Trash2, Image as ImageIcon, Film, ChevronDown, ChevronUp, NotebookPen, Info, Database, Images, ClipboardList } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { ImageLightbox } from '@/components/ui/ImageLightbox';

interface PersonDetailDialogProps {
    person: Person | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onEdit?: (person: Person) => void;
}

const relationshipConfig = {
    friend: { label: 'Arkadaş', icon: Users, color: 'text-neon-cyan bg-accent-cyan/10' },
    family: { label: 'Aile', icon: Heart, color: 'text-pink-400 bg-pink-400/10' },
    partner: { label: 'Sevgili', icon: Heart, color: 'text-red-400 bg-red-400/10' },
    acquaintance: { label: 'Tanıdık', icon: UserCircle, color: 'text-muted-foreground bg-muted' },
};

export default function PersonDetailDialog({ person: initialPerson, open, onOpenChange, onEdit }: PersonDetailDialogProps) {
    const {
        people,
        updatePerson,
        addFolder, updateFolder, deleteFolder,
        addMediaToFolder, updateMedia, deleteMedia,
        addCustomAttribute, updateCustomAttribute, deleteCustomAttribute,
        addNote, updatePersonNote, deletePersonNote
    } = usePeople();

    // Get the most up-to-date person data
    const person = people.find(p => p.id === initialPerson?.id) || initialPerson;

    // Local form states
    const [newFolderName, setNewFolderName] = useState('');
    const [isAddingFolder, setIsAddingFolder] = useState(false);
    const [editingFolderId, setEditingFolderId] = useState<string | null>(null);
    const [editFolderName, setEditFolderName] = useState('');

    const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
    const [newMediaName, setNewMediaName] = useState('');
    const [newMediaBase64, setNewMediaBase64] = useState('');
    const [newMediaType, setNewMediaType] = useState<'photo' | 'video'>('photo');
    const [isAddingMedia, setIsAddingMedia] = useState(false);

    const [newAttrLabel, setNewAttrLabel] = useState('');
    const [newAttrValue, setNewAttrValue] = useState('');
    const [isAddingAttr, setIsAddingAttr] = useState(false);
    const [editingAttrId, setEditingAttrId] = useState<string | null>(null);
    const [editAttrData, setEditAttrData] = useState({ label: '', value: '' });

    const [isAddingNote, setIsAddingNote] = useState(false);
    const [newNoteTitle, setNewNoteTitle] = useState('');
    const [newNoteContent, setNewNoteContent] = useState('');
    const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
    const [editNoteData, setEditNoteData] = useState({ title: '', content: '' });
    const [expandedNoteId, setExpandedNoteId] = useState<string | null>(null);

    const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);

    if (!person) return null;

    const relationship = relationshipConfig[person.relationship];
    const RelIcon = relationship.icon;

    const getInitials = (firstName: string, lastName: string) => {
        return `${firstName[0]}${lastName[0]}`.toUpperCase();
    };

    const formatBirthday = (birthday: string) => {
        const date = new Date(birthday);
        return date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onloadend = () => {
            setNewMediaBase64(reader.result as string);
            setNewMediaType(file.type.startsWith('video') ? 'video' : 'photo');
            if (!newMediaName) setNewMediaName(file.name.split('.')[0]);
        };
        reader.readAsDataURL(file);
    };

    const handleAddFolder = () => {
        if (!newFolderName.trim()) return;
        addFolder(person.id, newFolderName.trim());
        setNewFolderName('');
        setIsAddingFolder(false);
        toast.success('Klasör oluşturuldu! 📁');
    };

    const handleUpdateFolder = (id: string) => {
        if (!editFolderName.trim()) return;
        updateFolder(person.id, id, { name: editFolderName.trim() });
        setEditingFolderId(null);
        toast.success('Klasör adı güncellendi.');
    };

    const handleAddMedia = () => {
        if (!selectedFolderId || !newMediaBase64.trim() || !newMediaName.trim()) return;
        addMediaToFolder(person.id, selectedFolderId, {
            name: newMediaName.trim(),
            url: newMediaBase64,
            type: newMediaType
        });
        setNewMediaName('');
        setNewMediaBase64('');
        setIsAddingMedia(false);
        toast.success('Medya eklendi! 🎬');
    };

    const handleAddAttr = () => {
        if (!newAttrLabel.trim() || !newAttrValue.trim()) return;
        addCustomAttribute(person.id, {
            label: newAttrLabel.trim(),
            value: newAttrValue.trim()
        });
        setNewAttrLabel('');
        setNewAttrValue('');
        setIsAddingAttr(false);
        toast.success('Özellik eklendi! ✨');
    };

    const handleUpdateAttr = (id: string) => {
        if (!editAttrData.label.trim() || !editAttrData.value.trim()) return;
        updateCustomAttribute(person.id, id, {
            label: editAttrData.label.trim(),
            value: editAttrData.value.trim()
        });
        setEditingAttrId(null);
        toast.success('Özellik güncellendi.');
    };

    const handleAddNote = () => {
        if (!newNoteTitle.trim() || !newNoteContent.trim()) return;
        addNote(person.id, {
            title: newNoteTitle.trim(),
            content: newNoteContent.trim()
        });
        setNewNoteTitle('');
        setNewNoteContent('');
        setIsAddingNote(false);
        toast.success('Not kaydedildi! 📝');
    };

    const handleUpdateNote = (id: string) => {
        if (!editNoteData.title.trim() || !editNoteData.content.trim()) return;
        updatePersonNote(person.id, id, {
            title: editNoteData.title.trim(),
            content: editNoteData.content.trim()
        });
        setEditingNoteId(null);
        toast.success('Not güncellendi.');
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="glass-card border-accent-purple/30 sm:max-w-[700px] h-[90vh] flex flex-col p-0 overflow-hidden">
                <DialogHeader className="p-6 pb-2">
                    <DialogTitle className="font-orbitron text-xl text-gradient-aurora">
                        Kişi Detayları
                    </DialogTitle>
                </DialogHeader>

                <Tabs defaultValue="genel" className="flex-1 flex flex-col overflow-hidden">
                    <TabsList className="mx-6 bg-muted/20 border border-border/50">
                        <TabsTrigger value="genel" className="flex items-center gap-2">
                            <Info className="w-4 h-4" /> Genel
                        </TabsTrigger>
                        <TabsTrigger value="ozellikler" className="flex items-center gap-2">
                            <Database className="w-4 h-4" /> Özellikler
                        </TabsTrigger>
                        <TabsTrigger value="medya" className="flex items-center gap-2">
                            <Images className="w-4 h-4" /> Medya
                        </TabsTrigger>
                        <TabsTrigger value="notlar" className="flex items-center gap-2">
                            <ClipboardList className="w-4 h-4" /> Notlar
                        </TabsTrigger>
                    </TabsList>

                    <div className="flex-1 overflow-y-auto px-6 py-4">
                        <TabsContent value="genel" className="space-y-6 mt-0 focus-visible:ring-0">
                            {/* Header / Avatar */}
                            <div className="flex flex-col items-center justify-center p-6 bg-muted/10 rounded-2xl border border-border/30">
                                <div className="relative group">
                                    {person.avatar ? (
                                        <img
                                            src={person.avatar}
                                            alt={`${person.firstName} ${person.lastName}`}
                                            onClick={() => setLightboxSrc(person.avatar!)}
                                            className="w-24 h-24 rounded-full object-cover border-2 border-accent-purple/50 mb-4 glow-purple cursor-pointer hover:scale-105 transition-transform"
                                        />
                                    ) : (
                                        <div className="w-24 h-24 rounded-full bg-gradient-aurora flex items-center justify-center text-white font-orbitron font-bold text-3xl mb-4 glow-purple">
                                            {getInitials(person.firstName, person.lastName)}
                                        </div>
                                    )}
                                    <label className="absolute -bottom-0 -right-0 w-8 h-8 rounded-full bg-card border border-border flex items-center justify-center cursor-pointer hover:bg-muted transition-colors shadow-lg z-20">
                                        <ImageIcon className="w-4 h-4 text-primary" />
                                        <input
                                            type="file"
                                            className="hidden"
                                            accept="image/*"
                                            onChange={(e) => {
                                                const file = e.target.files?.[0];
                                                if (file) {
                                                    const reader = new FileReader();
                                                    reader.onloadend = () => {
                                                        updatePerson(person.id, { avatar: reader.result as string });
                                                        toast.success('Profil fotoğrafı güncellendi! 📸');
                                                    };
                                                    reader.readAsDataURL(file);
                                                }
                                            }}
                                        />
                                    </label>
                                </div>
                                <h2 className="text-2xl font-bold text-foreground font-rajdhani">
                                    {person.firstName} {person.lastName}
                                </h2>
                                <span className={cn(
                                    "inline-flex items-center gap-1.5 text-sm px-3 py-1 rounded-full mt-2 font-medium",
                                    relationship.color
                                )}>
                                    <RelIcon className="w-4 h-4" />
                                    {relationship.label}
                                </span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {person.city && (
                                    <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/30 border border-border/30">
                                        <MapPin className="w-5 h-5 text-blue-400" />
                                        <div>
                                            <p className="text-xs text-muted-foreground uppercase">Şehir</p>
                                            <p className="text-sm font-medium">{person.city}</p>
                                        </div>
                                    </div>
                                )}
                                {person.birthday && (
                                    <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/30 border border-border/30">
                                        <Gift className="w-5 h-5 text-pink-400" />
                                        <div>
                                            <p className="text-xs text-muted-foreground uppercase">Doğum Günü</p>
                                            <p className="text-sm font-medium">{formatBirthday(person.birthday)}</p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {person.notes && (
                                <div className="p-4 rounded-xl bg-muted/20 border border-border/20">
                                    <p className="text-xs text-muted-foreground uppercase mb-2 flex items-center gap-2 font-semibold">
                                        <StickyNote className="w-4 h-4 text-accent-cyan" /> Genel Notlar
                                    </p>
                                    <p className="text-sm whitespace-pre-wrap leading-relaxed opacity-90">{person.notes}</p>
                                </div>
                            )}
                        </TabsContent>

                        <TabsContent value="ozellikler" className="space-y-4 mt-0 focus-visible:ring-0">
                            <div className="flex items-center justify-between mb-2">
                                <h3 className="font-orbitron font-bold text-lg text-accent-cyan">Özellikler</h3>
                                <Button size="sm" variant="outline" className="h-8" onClick={() => setIsAddingAttr(!isAddingAttr)}>
                                    <Plus className="w-4 h-4 mr-1" /> {isAddingAttr ? 'Kapat' : 'Ekle'}
                                </Button>
                            </div>

                            {isAddingAttr && (
                                <div className="p-4 rounded-xl bg-accent-cyan/5 border border-accent-cyan/30 space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label className="text-accent-cyan">Özellik Başlığı</Label>
                                            <Input
                                                autoFocus
                                                placeholder="Örn: Boy, Kan Grubu"
                                                value={newAttrLabel}
                                                onChange={e => setNewAttrLabel(e.target.value)}
                                                className="bg-background/50"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-accent-cyan">Değer</Label>
                                            <Input
                                                placeholder="Örn: 180cm, A RH+"
                                                value={newAttrValue}
                                                onChange={e => setNewAttrValue(e.target.value)}
                                                className="bg-background/50"
                                            />
                                        </div>
                                    </div>
                                    <div className="flex justify-end gap-2">
                                        <Button variant="ghost" size="sm" onClick={() => setIsAddingAttr(false)}>İptal</Button>
                                        <Button variant="neon" size="sm" onClick={handleAddAttr}>Değişiklikleri Kaydet</Button>
                                    </div>
                                </div>
                            )}

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                {person.customAttributes && person.customAttributes.length > 0 ? (
                                    person.customAttributes.map(attr => (
                                        <div key={attr.id} className="p-3 rounded-xl bg-card/40 border border-border/50 flex flex-col gap-0.5 shadow-sm hover:border-accent-cyan/30 transition-colors group relative">
                                            {editingAttrId === attr.id ? (
                                                <div className="space-y-2 py-1">
                                                    <Input
                                                        className="h-7 text-xs"
                                                        value={editAttrData.label}
                                                        onChange={e => setEditAttrData({ ...editAttrData, label: e.target.value })}
                                                    />
                                                    <Input
                                                        className="h-7 text-xs font-bold text-accent-cyan"
                                                        value={editAttrData.value}
                                                        onChange={e => setEditAttrData({ ...editAttrData, value: e.target.value })}
                                                    />
                                                    <div className="flex gap-1 justify-end">
                                                        <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => setEditingAttrId(null)}><X className="w-3 h-3" /></Button>
                                                        <Button size="icon" variant="neon" className="h-6 w-6" onClick={() => handleUpdateAttr(attr.id)}><Plus className="w-3 h-3 rotate-45" style={{ transform: 'none' }} /></Button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <>
                                                    <span className="text-[10px] text-muted-foreground uppercase tracking-tight font-semibold">{attr.label}</span>
                                                    <span className="font-semibold text-accent-cyan text-sm truncate">{attr.value}</span>
                                                    <div className="absolute top-1 right-1 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <Button
                                                            size="icon"
                                                            variant="ghost"
                                                            className="h-6 w-6 text-muted-foreground hover:text-accent-cyan"
                                                            onClick={() => {
                                                                setEditingAttrId(attr.id);
                                                                setEditAttrData({ label: attr.label, value: attr.value });
                                                            }}
                                                        >
                                                            <NotebookPen className="w-3 h-3" />
                                                        </Button>
                                                        <Button
                                                            size="icon"
                                                            variant="ghost"
                                                            className="h-6 w-6 text-muted-foreground hover:text-destructive"
                                                            onClick={() => deleteCustomAttribute(person.id, attr.id)}
                                                        >
                                                            <Trash2 className="w-3 h-3" />
                                                        </Button>
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    ))
                                ) : (
                                    <div className="col-span-full py-12 text-center text-muted-foreground/50 italic border border-dashed rounded-xl">
                                        Henüz özellik eklenmemiş.
                                    </div>
                                )}
                            </div>
                        </TabsContent>

                        <TabsContent value="medya" className="space-y-4 mt-0 focus-visible:ring-0">
                            <div className="flex items-center justify-between mb-2">
                                <h3 className="font-orbitron font-bold text-lg text-accent-pink">Klasörler & Galeri</h3>
                                <Button size="sm" variant="outline" className="h-8 border-accent-pink/30 hover:bg-accent-pink/10" onClick={() => setIsAddingFolder(!isAddingFolder)}>
                                    <FolderPlus className="w-4 h-4 mr-2" /> {isAddingFolder ? 'Kapat' : 'Klasör Ekle'}
                                </Button>
                            </div>

                            {isAddingFolder && (
                                <div className="p-4 rounded-xl bg-accent-pink/5 border border-accent-pink/30 space-y-4 animate-in fade-in slide-in-from-top-2">
                                    <div className="space-y-2">
                                        <Label className="text-accent-pink">Klasör Adı</Label>
                                        <Input
                                            autoFocus
                                            placeholder="Örn: Tatil 2024, İş Belgeleri"
                                            value={newFolderName}
                                            onChange={e => setNewFolderName(e.target.value)}
                                        />
                                    </div>
                                    <div className="flex justify-end gap-2">
                                        <Button variant="ghost" size="sm" onClick={() => setIsAddingFolder(false)}>İptal</Button>
                                        <Button variant="neon" size="sm" onClick={handleAddFolder}>Klasörü Oluştur</Button>
                                    </div>
                                </div>
                            )}

                            <div className="space-y-4">
                                {person.folders && person.folders.length > 0 ? (
                                    person.folders.map(folder => (
                                        <div key={folder.id} className="glass-card p-4 space-y-4 border border-border/20 group/folder relative">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-3 text-accent-pink">
                                                    <Folder className="w-5 h-5" />
                                                    {editingFolderId === folder.id ? (
                                                        <div className="flex gap-2">
                                                            <Input
                                                                className="h-7 w-32"
                                                                value={editFolderName}
                                                                onChange={e => setEditFolderName(e.target.value)}
                                                            />
                                                            <Button size="sm" variant="neon" className="h-7 w-7 p-0" onClick={() => handleUpdateFolder(folder.id)}><Plus className="w-3 h-3 rotate-45" style={{ transform: 'none' }} /></Button>
                                                            <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => setEditingFolderId(null)}><X className="w-3 h-3" /></Button>
                                                        </div>
                                                    ) : (
                                                        <>
                                                            <span className="font-orbitron font-semibold text-sm">{folder.name}</span>
                                                            <Button size="icon" variant="ghost" className="h-5 w-5 opacity-0 group-hover/folder:opacity-100" onClick={() => { setEditingFolderId(folder.id); setEditFolderName(folder.name); }}><NotebookPen className="w-3 h-3" /></Button>
                                                            <Button size="icon" variant="ghost" className="h-5 w-5 opacity-0 group-hover/folder:opacity-100 text-destructive" onClick={() => deleteFolder(person.id, folder.id)}><Trash2 className="w-3 h-3" /></Button>
                                                        </>
                                                    )}
                                                    <span className="text-[11px] text-muted-foreground font-normal">({folder.media.length} öğe)</span>
                                                </div>
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    className="h-8 text-[11px] text-accent-pink hover:bg-accent-pink/10"
                                                    onClick={() => {
                                                        setSelectedFolderId(folder.id);
                                                        setIsAddingMedia(true);
                                                    }}
                                                >
                                                    <Plus className="w-4 h-4 mr-1" /> Medya Ekle
                                                </Button>
                                            </div>

                                            {isAddingMedia && selectedFolderId === folder.id && (
                                                <div className="p-4 rounded-xl bg-white/5 border border-accent-pink/20 space-y-4 animate-in zoom-in-95">
                                                    <h4 className="text-xs font-bold uppercase tracking-wider text-accent-pink">Medyayı Yükle</h4>
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                        <div className="space-y-2">
                                                            <Label className="text-xs">Medya Adı</Label>
                                                            <Input className="h-8 text-sm" value={newMediaName} onChange={e => setNewMediaName(e.target.value)} />
                                                        </div>
                                                        <div className="space-y-2">
                                                            <Label className="text-xs">Cihazdan Seç</Label>
                                                            <Input type="file" accept="image/*,video/*" className="h-8 text-[10px] p-1" onChange={handleFileUpload} />
                                                        </div>
                                                    </div>

                                                    {newMediaBase64 && (
                                                        <div className="mt-2 aspect-video rounded-lg overflow-hidden border border-accent-pink/20 max-w-[200px] mx-auto">
                                                            {newMediaType === 'photo' ? (
                                                                <img src={newMediaBase64} alt="Preview" className="w-full h-full object-cover" />
                                                            ) : (
                                                                <video src={newMediaBase64} className="w-full h-full object-cover" controls />
                                                            )}
                                                        </div>
                                                    )}

                                                    <div className="flex justify-end gap-2">
                                                        <Button variant="ghost" size="sm" className="h-7 text-[10px]" onClick={() => { setIsAddingMedia(false); setNewMediaBase64(''); }}>Vazgeç</Button>
                                                        <Button variant="neon" size="sm" className="h-7 text-[10px]" onClick={handleAddMedia} disabled={!newMediaBase64}>Yükle ve Kaydet</Button>
                                                    </div>
                                                </div>
                                            )}

                                            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                                                {folder.media.map(m => (
                                                    <div
                                                        key={m.id}
                                                        className="aspect-square rounded-lg border border-border/30 relative group/media overflow-hidden bg-card/50 shadow-inner cursor-pointer"
                                                        onClick={() => setLightboxSrc(m.url)}
                                                    >
                                                        {m.type === 'photo' ? (
                                                            <img src={m.url} alt={m.name} className="w-full h-full object-cover group-hover/media:scale-110 transition-transform" />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center bg-black/40">
                                                                <Film className="w-6 h-6 text-white/50" />
                                                            </div>
                                                        )}
                                                        <div className="absolute inset-0 bg-black/70 opacity-0 group-hover/media:opacity-100 transition-opacity flex flex-col items-center justify-center p-1 text-center">
                                                            <span className="text-[9px] text-white font-medium truncate w-full px-1">{m.name}</span>
                                                            <Button
                                                                size="icon"
                                                                variant="destructive"
                                                                className="h-6 w-6 mt-1 scale-75 hover:bg-red-500"
                                                                onClick={() => deleteMedia(person.id, folder.id, m.id)}
                                                            >
                                                                <Trash2 className="w-3 h-3" />
                                                            </Button>
                                                        </div>
                                                    </div>
                                                ))}
                                                {folder.media.length === 0 && !isAddingMedia && (
                                                    <div className="col-span-full py-4 border-2 border-dashed border-border/10 rounded-lg flex flex-col items-center justify-center text-muted-foreground/20">
                                                        <ImageIcon className="w-6 h-6 mb-1" />
                                                        <span className="text-[10px]">Medya eklenmemiş</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-12 text-muted-foreground/50 text-sm italic border border-dashed rounded-xl">
                                        Klasör bulunamadı. Yeni bir klasör oluşturarak başlayın.
                                    </div>
                                )}
                            </div>
                        </TabsContent>

                        <TabsContent value="notlar" className="space-y-4 mt-0 focus-visible:ring-0">
                            <div className="flex items-center justify-between mb-2">
                                <h3 className="font-orbitron font-bold text-lg text-accent-purple">Not Geçmişi</h3>
                                <Button size="sm" variant="outline" className="h-8 border-accent-purple/30 hover:bg-accent-purple/10" onClick={() => setIsAddingNote(!isAddingNote)}>
                                    <NotebookPen className="w-4 h-4 mr-2" /> {isAddingNote ? 'Kapat' : 'Not Ekle'}
                                </Button>
                            </div>

                            {isAddingNote && (
                                <div className="p-4 rounded-xl bg-accent-purple/5 border border-accent-purple/30 space-y-4 animate-in fade-in slide-in-from-top-2">
                                    <div className="space-y-2">
                                        <Label className="text-accent-purple">Konu / Başlık</Label>
                                        <Input
                                            autoFocus
                                            placeholder="Görüşme Özeti, Özel Gün Notu vb."
                                            value={newNoteTitle}
                                            onChange={e => setNewNoteTitle(e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-accent-purple">İçerik</Label>
                                        <Textarea
                                            placeholder="Detayları buraya girebilirsiniz..."
                                            className="min-h-[120px] resize-none"
                                            value={newNoteContent}
                                            onChange={e => setNewNoteContent(e.target.value)}
                                        />
                                    </div>
                                    <div className="flex justify-end gap-2">
                                        <Button variant="ghost" size="sm" onClick={() => setIsAddingNote(false)}>İptal</Button>
                                        <Button variant="neon" size="sm" onClick={handleAddNote}>Notu Kaydet</Button>
                                    </div>
                                </div>
                            )}

                            <div className="space-y-3">
                                {person.notesList && person.notesList.length > 0 ? (
                                    person.notesList.slice().reverse().map(note => (
                                        <div key={note.id} className="glass-card overflow-hidden border border-border/20 group hover:border-accent-purple/30 transition-all duration-300">
                                            {editingNoteId === note.id ? (
                                                <div className="p-4 space-y-4 bg-white/5">
                                                    <Input
                                                        value={editNoteData.title}
                                                        onChange={e => setEditNoteData({ ...editNoteData, title: e.target.value })}
                                                        className="font-bold text-sm h-8"
                                                    />
                                                    <Textarea
                                                        value={editNoteData.content}
                                                        onChange={e => setEditNoteData({ ...editNoteData, content: e.target.value })}
                                                        className="text-xs min-h-[100px]"
                                                    />
                                                    <div className="flex justify-end gap-2">
                                                        <Button size="sm" variant="ghost" onClick={() => setEditingNoteId(null)}>Vazgeç</Button>
                                                        <Button size="sm" variant="neon" onClick={() => handleUpdateNote(note.id)}>Girdi Güncelle</Button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <>
                                                    <div className="flex items-center justify-between p-4 pb-2">
                                                        <button
                                                            onClick={() => setExpandedNoteId(expandedNoteId === note.id ? null : note.id)}
                                                            className="flex-1 text-left flex flex-col gap-1"
                                                        >
                                                            <span className="font-bold text-sm text-foreground/90">{note.title}</span>
                                                            <div className="flex items-center gap-2 text-[10px] text-muted-foreground uppercase font-medium">
                                                                <Calendar className="w-3 h-3" />
                                                                {new Date(note.date).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                                            </div>
                                                        </button>
                                                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                            <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => { setEditingNoteId(note.id); setEditNoteData({ title: note.title, content: note.content }); }}><NotebookPen className="w-3 h-3" /></Button>
                                                            <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive" onClick={() => deletePersonNote(person.id, note.id)}><Trash2 className="w-3 h-3" /></Button>
                                                            <div className={cn(
                                                                "w-7 h-7 rounded-full flex items-center justify-center transition-transform",
                                                                expandedNoteId === note.id ? "bg-accent-purple/20 text-accent-purple rotate-180" : "bg-muted/50 text-muted-foreground"
                                                            )}>
                                                                <ChevronDown className="w-4 h-4 cursor-pointer" onClick={() => setExpandedNoteId(expandedNoteId === note.id ? null : note.id)} />
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="p-4 pt-1 text-sm text-muted-foreground/90 whitespace-pre-wrap border-t border-white/5 bg-white/5 leading-relaxed italic mt-2">
                                                        {note.content}
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-12 text-muted-foreground/50 text-sm italic border border-dashed rounded-xl">
                                        Hiç kayıtlı not bulunamadı.
                                    </div>
                                )}
                            </div>
                        </TabsContent>
                    </div>

                    <div className="p-4 border-t border-border/20 bg-muted/10 flex justify-end gap-3">
                        {onEdit && (
                            <Button
                                variant="neon"
                                className="glow-purple font-orbitron text-xs h-9"
                                onClick={() => {
                                    onOpenChange(false);
                                    onEdit(person);
                                }}
                            >
                                Ana Bilgileri Düzenle
                            </Button>
                        )}
                        <Button variant="ghost" className="text-xs h-9" onClick={() => onOpenChange(false)}>
                            Pencereyi Kapat
                        </Button>
                    </div>
                </Tabs>
            </DialogContent>
            {/* Lightbox */}
            <ImageLightbox
                src={lightboxSrc}
                onClose={() => setLightboxSrc(null)}
            />
        </Dialog>
    );
}
