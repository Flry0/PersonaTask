import React, { createContext, useContext, useCallback, ReactNode } from 'react';
import { useLocalStorage } from '@/hooks/useLocalStorage';

export interface Note {
    id: string;
    title: string;
    content: string;
    category?: string;
    date: string;
    lastModified: string;
    isPinned?: boolean;
    media?: { type: 'photo' | 'video', url: string, name: string }[];
}

interface NotesContextType {
    notes: Note[];
    addNote: (note: Omit<Note, 'id' | 'date' | 'lastModified'>) => Note;
    updateNote: (id: string, updates: Partial<Note>) => void;
    deleteNote: (id: string) => void;
    togglePin: (id: string) => void;
}

const NotesContext = createContext<NotesContextType | undefined>(undefined);

export function NotesProvider({ children }: { children: ReactNode }) {
    const [notes, setNotes] = useLocalStorage<Note[]>('personatask-universal-notes', []);

    const addNote = useCallback((note: Omit<Note, 'id' | 'date' | 'lastModified'>) => {
        const now = new Date().toISOString();
        const newNote: Note = {
            ...note,
            id: Date.now().toString(),
            date: now,
            lastModified: now,
        };
        setNotes(prev => [newNote, ...prev]);
        return newNote;
    }, [setNotes]);

    const updateNote = useCallback((id: string, updates: Partial<Note>) => {
        const now = new Date().toISOString();
        setNotes(prev => prev.map(note =>
            note.id === id ? { ...note, ...updates, lastModified: now } : note
        ));
    }, [setNotes]);

    const deleteNote = useCallback((id: string) => {
        setNotes(prev => prev.filter(note => note.id !== id));
    }, [setNotes]);

    const togglePin = useCallback((id: string) => {
        setNotes(prev => prev.map(note =>
            note.id === id ? { ...note, isPinned: !note.isPinned } : note
        ));
    }, [setNotes]);

    return (
        <NotesContext.Provider value={{ notes, addNote, updateNote, deleteNote, togglePin }}>
            {children}
        </NotesContext.Provider>
    );
}

export function useUniversalNotes() {
    const context = useContext(NotesContext);
    if (context === undefined) {
        throw new Error('useUniversalNotes must be used within a NotesProvider');
    }
    return context;
}
