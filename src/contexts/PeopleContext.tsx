import React, { createContext, useContext, useCallback, ReactNode } from 'react';
import { useLocalStorage } from '@/hooks/useLocalStorage';

export interface CustomAttribute {
    id: string;
    label: string;
    value: string;
}

export interface Media {
    id: string;
    type: 'photo' | 'video';
    url: string;
    name: string;
    dateAdded: string;
}

export interface PersonNote {
    id: string;
    title: string;
    content: string;
    date: string;
}

export interface Folder {
    id: string;
    name: string;
    media: Media[];
}

export interface Person {
    id: string;
    firstName: string;
    lastName: string;
    relationship: 'friend' | 'family' | 'partner' | 'acquaintance';
    city?: string;
    birthday?: string;
    notes?: string;
    avatar?: string;
    customAttributes?: CustomAttribute[];
    folders?: Folder[];
    notesList?: PersonNote[];
}

interface PeopleContextType {
    people: Person[];
    addPerson: (person: Omit<Person, 'id'>) => Person;
    updatePerson: (id: string, updates: Partial<Person>) => void;
    deletePerson: (id: string) => void;
    addCustomAttribute: (personId: string, attribute: Omit<CustomAttribute, 'id'>) => void;
    updateCustomAttribute: (personId: string, attrId: string, updates: Partial<CustomAttribute>) => void;
    deleteCustomAttribute: (personId: string, attrId: string) => void;
    addFolder: (personId: string, name: string) => void;
    updateFolder: (personId: string, folderId: string, updates: Partial<Folder>) => void;
    deleteFolder: (personId: string, folderId: string) => void;
    addMediaToFolder: (personId: string, folderId: string, media: Omit<Media, 'id' | 'dateAdded'>) => void;
    updateMedia: (personId: string, folderId: string, mediaId: string, updates: Partial<Media>) => void;
    deleteMedia: (personId: string, folderId: string, mediaId: string) => void;
    addNote: (personId: string, note: Omit<PersonNote, 'id' | 'date'>) => void;
    updatePersonNote: (personId: string, noteId: string, updates: Partial<PersonNote>) => void;
    deletePersonNote: (personId: string, noteId: string) => void;
}

const PeopleContext = createContext<PeopleContextType | undefined>(undefined);

export function PeopleProvider({ children }: { children: ReactNode }) {
    const [people, setPeople] = useLocalStorage<Person[]>('personatask-people', []);

    const addPerson = useCallback((person: Omit<Person, 'id'>) => {
        const newPerson: Person = {
            ...person,
            id: Date.now().toString(),
        };
        setPeople(prev => [...prev, newPerson]);
        return newPerson;
    }, [setPeople]);

    const updatePerson = useCallback((id: string, updates: Partial<Person>) => {
        setPeople(prev => prev.map(person =>
            person.id === id ? { ...person, ...updates } : person
        ));
    }, [setPeople]);

    const deletePerson = useCallback((id: string) => {
        setPeople(prev => prev.filter(person => person.id !== id));
    }, [setPeople]);

    const addCustomAttribute = useCallback((personId: string, attribute: Omit<CustomAttribute, 'id'>) => {
        setPeople(prev => prev.map(person => {
            if (person.id !== personId) return person;
            const attributes = person.customAttributes || [];
            return {
                ...person,
                customAttributes: [...attributes, { ...attribute, id: Date.now().toString() }]
            };
        }));
    }, [setPeople]);

    const updateCustomAttribute = useCallback((personId: string, attrId: string, updates: Partial<CustomAttribute>) => {
        setPeople(prev => prev.map(person => {
            if (person.id !== personId) return person;
            return {
                ...person,
                customAttributes: (person.customAttributes || []).map(attr =>
                    attr.id === attrId ? { ...attr, ...updates } : attr
                )
            };
        }));
    }, [setPeople]);

    const deleteCustomAttribute = useCallback((personId: string, attrId: string) => {
        setPeople(prev => prev.map(person => {
            if (person.id !== personId) return person;
            return {
                ...person,
                customAttributes: (person.customAttributes || []).filter(attr => attr.id !== attrId)
            };
        }));
    }, [setPeople]);

    const addFolder = useCallback((personId: string, name: string) => {
        setPeople(prev => prev.map(person => {
            if (person.id !== personId) return person;
            const folders = person.folders || [];
            return {
                ...person,
                folders: [...folders, { id: Date.now().toString(), name, media: [] }]
            };
        }));
    }, [setPeople]);

    const updateFolder = useCallback((personId: string, folderId: string, updates: Partial<Folder>) => {
        setPeople(prev => prev.map(person => {
            if (person.id !== personId) return person;
            return {
                ...person,
                folders: (person.folders || []).map(folder =>
                    folder.id === folderId ? { ...folder, ...updates } : folder
                )
            };
        }));
    }, [setPeople]);

    const deleteFolder = useCallback((personId: string, folderId: string) => {
        setPeople(prev => prev.map(person => {
            if (person.id !== personId) return person;
            return {
                ...person,
                folders: (person.folders || []).filter(f => f.id !== folderId)
            };
        }));
    }, [setPeople]);

    const addMediaToFolder = useCallback((personId: string, folderId: string, media: Omit<Media, 'id' | 'dateAdded'>) => {
        setPeople(prev => prev.map(person => {
            if (person.id !== personId) return person;
            return {
                ...person,
                folders: (person.folders || []).map(folder => {
                    if (folder.id !== folderId) return folder;
                    return {
                        ...folder,
                        media: [...folder.media, { ...media, id: Date.now().toString(), dateAdded: new Date().toISOString() }]
                    };
                })
            };
        }));
    }, [setPeople]);

    const updateMedia = useCallback((personId: string, folderId: string, mediaId: string, updates: Partial<Media>) => {
        setPeople(prev => prev.map(person => {
            if (person.id !== personId) return person;
            return {
                ...person,
                folders: (person.folders || []).map(folder => {
                    if (folder.id !== folderId) return folder;
                    return {
                        ...folder,
                        media: folder.media.map(m => m.id === mediaId ? { ...m, ...updates } : m)
                    };
                })
            };
        }));
    }, [setPeople]);

    const deleteMedia = useCallback((personId: string, folderId: string, mediaId: string) => {
        setPeople(prev => prev.map(person => {
            if (person.id !== personId) return person;
            return {
                ...person,
                folders: (person.folders || []).map(folder => {
                    if (folder.id !== folderId) return folder;
                    return {
                        ...folder,
                        media: folder.media.filter(m => m.id !== mediaId)
                    };
                })
            };
        }));
    }, [setPeople]);

    const addNote = useCallback((personId: string, note: Omit<PersonNote, 'id' | 'date'>) => {
        setPeople(prev => prev.map(person => {
            if (person.id !== personId) return person;
            const notes = person.notesList || [];
            return {
                ...person,
                notesList: [...notes, { ...note, id: Date.now().toString(), date: new Date().toISOString() }]
            };
        }));
    }, [setPeople]);

    const updatePersonNote = useCallback((personId: string, noteId: string, updates: Partial<PersonNote>) => {
        setPeople(prev => prev.map(person => {
            if (person.id !== personId) return person;
            return {
                ...person,
                notesList: (person.notesList || []).map(note =>
                    note.id === noteId ? { ...note, ...updates } : note
                )
            };
        }));
    }, [setPeople]);

    const deletePersonNote = useCallback((personId: string, noteId: string) => {
        setPeople(prev => prev.map(person => {
            if (person.id !== personId) return person;
            return {
                ...person,
                notesList: (person.notesList || []).filter(n => n.id !== noteId)
            };
        }));
    }, [setPeople]);

    return (
        <PeopleContext.Provider value={{
            people, addPerson, updatePerson, deletePerson,
            addCustomAttribute, updateCustomAttribute, deleteCustomAttribute,
            addFolder, updateFolder, deleteFolder,
            addMediaToFolder, updateMedia, deleteMedia,
            addNote, updatePersonNote, deletePersonNote
        }}>
            {children}
        </PeopleContext.Provider>
    );
}

export function usePeople() {
    const context = useContext(PeopleContext);
    if (context === undefined) {
        throw new Error('usePeople must be used within a PeopleProvider');
    }
    return context;
}
