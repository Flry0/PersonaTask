import { useLocalStorage } from './useLocalStorage';
import { useCallback } from 'react';

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  type: 'exam' | 'birthday' | 'reminder' | 'event';
}

const defaultEvents: CalendarEvent[] = [
  { id: '1', title: 'Matematik Sınavı', date: '2024-01-10', type: 'exam' },
  { id: '2', title: "Ahmet'in Doğum Günü", date: '2024-01-15', type: 'birthday' },
  { id: '3', title: 'Proje Teslimi', date: '2024-01-18', type: 'reminder' },
  { id: '4', title: 'Fizik Laboratuvarı', date: '2024-01-12', type: 'event' },
  { id: '5', title: 'İngilizce Sınavı', date: '2024-01-22', type: 'exam' },
  { id: '6', title: "Elif'in Doğum Günü", date: '2024-01-25', type: 'birthday' },
];

export function useEvents() {
  const [events, setEvents] = useLocalStorage<CalendarEvent[]>('personatask-events', defaultEvents);

  const addEvent = useCallback((event: Omit<CalendarEvent, 'id'>) => {
    const newEvent: CalendarEvent = {
      ...event,
      id: Date.now().toString(),
    };
    setEvents(prev => [...prev, newEvent]);
    return newEvent;
  }, [setEvents]);

  const updateEvent = useCallback((id: string, updates: Partial<CalendarEvent>) => {
    setEvents(prev => prev.map(event => 
      event.id === id ? { ...event, ...updates } : event
    ));
  }, [setEvents]);

  const deleteEvent = useCallback((id: string) => {
    setEvents(prev => prev.filter(event => event.id !== id));
  }, [setEvents]);

  return { events, addEvent, updateEvent, deleteEvent };
}
