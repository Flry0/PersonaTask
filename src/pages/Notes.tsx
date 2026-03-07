import React, { useState } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { useUniversalNotes, Note } from '@/contexts/NotesContext';
import {
    Plus,
    Search,
    Trash2,
    Pin,
    Calendar,
    Clock,
    Tag,
    MoreVertical,
    X,
    Check,
    StickyNote,
    NotebookPen
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MentionInput, MentionTextarea, MentionText } from '@/components/ui/MentionInput';
import { cn } from '@/lib/utils';
import { ImageLightbox } from '@/components/ui/ImageLightbox';
import { toast } from 'sonner';
import PersonDetailDialog from '@/components/dialogs/PersonDetailDialog';
import { Person } from '@/hooks/usePeople';

export default function Notes() {
    const { notes, addNote, updateNote, deleteNote, togglePin } = useUniversalNotes();
    const [searchQuery, setSearchQuery] = useState('');
    const [isAddingNote, setIsAddingNote] = useState(false);
    const [newNote, setNewNote] = useState({ title: '', content: '', category: '' });
    const [noteMedia, setNoteMedia] = useState<{ type: 'photo' | 'video', url: string, name: string }[]>([]);
    const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
    const [editNoteData, setEditNoteData] = useState({ title: '', content: '', category: '' });
    const [selectedMediaSrc, setSelectedMediaSrc] = useState<string | null>(null);
    const [mentionPerson, setMentionPerson] = useState<Person | null>(null);
    const [mentionDialogOpen, setMentionDialogOpen] = useState(false);

    const filteredNotes = notes.filter(note =>
        note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        note.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (note.category && note.category.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    const handleAddNote = () => {
        if (!newNote.title.trim() || !newNote.content.trim()) {
            toast.error('Lütfen başlık ve içerik girin.');
            return;
        }
        addNote({
            title: newNote.title.trim(),
            content: newNote.content.trim(),
            category: newNote.category.trim() || 'Genel',
            isPinned: false,
            media: noteMedia
        });
        setNewNote({ title: '', content: '', category: '' });
        setNoteMedia([]);
        setIsAddingNote(false);
        toast.success('Not eklendi! 📝');
    };

    const handleUpdateNote = (id: string) => {
        if (!editNoteData.title.trim() || !editNoteData.content.trim()) {
            toast.error('Başlık ve içerik boş olamaz.');
            return;
        }
        updateNote(id, {
            title: editNoteData.title.trim(),
            content: editNoteData.content.trim(),
            category: editNoteData.category.trim()
        });
        setEditingNoteId(null);
        toast.success('Not güncellendi! ✨');
    };

    const startEditing = (note: Note) => {
        setEditingNoteId(note.id);
        setEditNoteData({
            title: note.title,
            content: note.content,
            category: note.category || ''
        });
    };

    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString('tr-TR', {
            day: 'numeric',
            month: 'long',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <MainLayout>
            <div className="space-y-8 animate-fade-in pb-20">
                <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <h1 className="text-4xl font-bold font-orbitron text-gradient-aurora tracking-tight">Notlar</h1>
                        <p className="text-muted-foreground mt-1 text-lg">Hızlı notlar, fikirler ve hatırlatıcılar.</p>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="relative group flex-1 md:w-64">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground transition-colors group-hover:text-accent-cyan" />
                            <Input
                                placeholder="Notlarda ara..."
                                className="pl-10 bg-card/30 border-border/50 focus:border-accent-cyan/50 transition-all rounded-xl"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <Button variant="neon" size="lg" onClick={() => setIsAddingNote(true)} className="rounded-xl glow-purple">
                            <Plus className="w-5 h-5 mr-2" /> Yeni Not
                        </Button>
                    </div>
                </header>

                {isAddingNote && (
                    <div className="glass-card p-6 border-accent-purple/30 animate-in zoom-in-95 duration-200">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-orbitron font-bold text-accent-purple">Yeni Not Oluştur</h3>
                            <Button variant="ghost" size="icon" onClick={() => setIsAddingNote(false)}>
                                <X className="w-5 h-5" />
                            </Button>
                        </div>
                        <div className="space-y-4">
                            <MentionInput
                                placeholder="Başlık"
                                className="text-lg font-bold bg-transparent border-b border-border/30 rounded-none px-0 focus:ring-0 focus:border-accent-purple"
                                value={newNote.title}
                                onChange={v => setNewNote({ ...newNote, title: v })}
                            />
                            <Input
                                placeholder="Kategori (İsteğe bağlı)"
                                className="bg-transparent border-b border-border/30 rounded-none px-0 focus:ring-0 focus:border-accent-cyan"
                                value={newNote.category}
                                onChange={e => setNewNote({ ...newNote, category: e.target.value })}
                            />
                            <MentionTextarea
                                placeholder="Bir şeyler yazın... @ ile kişi etiketle"
                                className="min-h-[200px] bg-transparent border-none p-0 focus:ring-0 resize-none text-base leading-relaxed"
                                value={newNote.content}
                                onChange={v => setNewNote({ ...newNote, content: v })}
                            />

                            {/* Note Media Upload */}
                            <div className="space-y-3">
                                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Medyalar</p>
                                <div className="flex gap-2 flex-wrap">
                                    {noteMedia.map((m, idx) => (
                                        <div key={idx} className="relative w-16 h-16 rounded-xl border border-border/50 overflow-hidden group/media">
                                            <img src={m.url} className="w-full h-full object-cover" />
                                            <button
                                                onClick={() => setNoteMedia(prev => prev.filter((_, i) => i !== idx))}
                                                className="absolute top-1 right-1 bg-destructive/80 text-white rounded-full p-1 opacity-0 group-hover/media:opacity-100 transition-opacity"
                                            >
                                                <X className="w-3 h-3" />
                                            </button>
                                        </div>
                                    ))}
                                    <label className="w-16 h-16 rounded-xl border-2 border-dashed border-border flex items-center justify-center cursor-pointer hover:bg-muted/50 transition-colors">
                                        <Plus className="w-5 h-5 text-muted-foreground" />
                                        <input
                                            type="file"
                                            className="hidden"
                                            accept="image/*,video/*"
                                            onChange={(e) => {
                                                const file = e.target.files?.[0];
                                                if (file) {
                                                    const reader = new FileReader();
                                                    reader.onloadend = () => {
                                                        setNoteMedia(prev => [...prev, {
                                                            name: file.name,
                                                            url: reader.result as string,
                                                            type: file.type.startsWith('image') ? 'photo' : 'video'
                                                        }]);
                                                    };
                                                    reader.readAsDataURL(file);
                                                }
                                            }}
                                        />
                                    </label>
                                </div>
                            </div>
                            <div className="flex justify-end gap-3 pt-4 border-t border-border/10">
                                <Button variant="ghost" onClick={() => setIsAddingNote(false)}>Vazgeç</Button>
                                <Button variant="neon" onClick={handleAddNote}>Notu Kaydet</Button>
                            </div>
                        </div>
                    </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredNotes.map((note) => (
                        <div
                            key={note.id}
                            className={cn(
                                "glass-card p-6 border-border/20 group hover:border-accent-cyan/30 transition-all duration-300 relative flex flex-col h-full",
                                note.isPinned && "border-accent-purple/40 bg-accent-purple/5",
                                editingNoteId === note.id && "ring-2 ring-accent-purple border-transparent"
                            )}
                        >
                            {editingNoteId === note.id ? (
                                <div className="space-y-4 h-full flex flex-col">
                                    <MentionInput
                                        value={editNoteData.title}
                                        onChange={v => setEditNoteData({ ...editNoteData, title: v })}
                                        className="font-bold bg-transparent border-b border-white/10 px-0 h-8 rounded-none"
                                    />
                                    <Input
                                        value={editNoteData.category}
                                        onChange={e => setEditNoteData({ ...editNoteData, category: e.target.value })}
                                        className="text-xs text-accent-cyan bg-transparent border-b border-white/10 px-0 h-6 rounded-none uppercase tracking-widest"
                                        placeholder="Kategori"
                                    />
                                    <MentionTextarea
                                        value={editNoteData.content}
                                        onChange={v => setEditNoteData({ ...editNoteData, content: v })}
                                        className="flex-1 bg-transparent border-none p-0 text-sm resize-none"
                                    />
                                    <div className="flex justify-end gap-2 pt-2">
                                        <Button size="sm" variant="ghost" onClick={() => setEditingNoteId(null)}>
                                            <X className="w-4 h-4" />
                                        </Button>
                                        <Button size="sm" variant="neon" onClick={() => handleUpdateNote(note.id)}>
                                            <Check className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <div className="flex items-start justify-between gap-4 mb-4">
                                        <h3 className="font-bold text-xl leading-snug">{note.title}</h3>
                                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className={cn("h-8 w-8", note.isPinned ? "text-accent-purple" : "text-muted-foreground")}
                                                onClick={() => togglePin(note.id)}
                                            >
                                                <Pin className={cn("w-4 h-4", note.isPinned && "fill-current")} />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-muted-foreground hover:text-accent-cyan"
                                                onClick={() => startEditing(note)}
                                            >
                                                <NotebookPen className="w-4 h-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-muted-foreground hover:text-destructive"
                                                onClick={() => {
                                                    deleteNote(note.id);
                                                    toast.success('Not silindi.');
                                                }}
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </div>

                                    <div className="flex-1">
                                        <MentionText
                                            text={note.content}
                                            className="text-muted-foreground text-sm leading-relaxed whitespace-pre-wrap line-clamp-6 mb-4"
                                            onMentionClick={(p) => { setMentionPerson(p); setMentionDialogOpen(true); }}
                                        />

                                        {note.media && note.media.length > 0 && (
                                            <div className="flex gap-2 flex-wrap mb-4">
                                                {note.media.map((m, idx) => (
                                                    <div
                                                        key={idx}
                                                        className="w-14 h-14 rounded-lg overflow-hidden border border-border/50 cursor-pointer hover:border-accent-cyan/50 transition-all"
                                                        onClick={() => setSelectedMediaSrc(m.url)}
                                                    >
                                                        {m.type === 'photo' ? (
                                                            <img src={m.url} className="w-full h-full object-cover" />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center bg-black/20">
                                                                <Clock className="w-4 h-4 text-white/50" />
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex flex-col gap-3 pt-4 border-t border-border/10 mt-auto">
                                        {note.category && (
                                            <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-accent-cyan bg-accent-cyan/10 px-2 py-1 rounded-md w-fit">
                                                <Tag className="w-3 h-3" />
                                                {note.category}
                                            </div>
                                        )}
                                        <div className="flex items-center gap-4 text-[10px] text-muted-foreground uppercase font-medium">
                                            <div className="flex items-center gap-1.5">
                                                <Clock className="w-3 h-3" />
                                                {formatDate(note.date)}
                                            </div>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    ))}

                    {filteredNotes.length === 0 && !isAddingNote && (
                        <div className="col-span-full py-32 text-center flex flex-col items-center justify-center glass-card border-dashed">
                            <StickyNote className="w-16 h-16 mb-4 opacity-10" />
                            <p className="text-muted-foreground italic text-lg">Hiç not bulunamadı. Hemen bir tane ekle!</p>
                        </div>
                    )}
                </div>
            </div>

            <ImageLightbox
                src={selectedMediaSrc}
                onClose={() => setSelectedMediaSrc(null)}
            />

            <PersonDetailDialog
                person={mentionPerson}
                open={mentionDialogOpen}
                onOpenChange={setMentionDialogOpen}
            />
        </MainLayout>
    );
}
