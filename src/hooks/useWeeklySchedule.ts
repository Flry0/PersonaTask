import { useLocalStorage } from './useLocalStorage';
import { useCallback } from 'react';

export interface WeeklyItem {
    id: string;
    day: string; // 'Pzt', 'Sal', etc. OR index 0-6
    startHour: string; // "08:00"
    endHour: string; // "09:00"
    activity: string;
    description?: string;
    type: 'activity' | 'sleep';
    color?: string;
    completedDates?: string[]; // Array of YYYY-MM-DD
}

const defaultWeeklySchedule: WeeklyItem[] = [];

export function useWeeklySchedule() {
    const [weeklySchedule, setWeeklySchedule] = useLocalStorage<WeeklyItem[]>('personatask-weekly-schedule', defaultWeeklySchedule);

    const addWeeklyItem = useCallback((item: Omit<WeeklyItem, 'id'>) => {
        const newItem: WeeklyItem = {
            ...item,
            id: Date.now().toString(),
        };
        setWeeklySchedule(prev => [...prev, newItem]);
        return newItem;
    }, [setWeeklySchedule]);

    const updateWeeklyItem = useCallback((id: string, updates: Partial<WeeklyItem>) => {
        setWeeklySchedule(prev => prev.map(item =>
            item.id === id ? { ...item, ...updates } : item
        ));
    }, [setWeeklySchedule]);

    const deleteWeeklyItem = useCallback((id: string) => {
        setWeeklySchedule(prev => prev.filter(item => item.id !== id));
    }, [setWeeklySchedule]);

    const getItemsForSlot = useCallback((day: string, hour: string) => {
        return weeklySchedule.filter(item => {
            if (item.day !== day) return false;
            // Check if slot falls within item range
            // Item: 08:30 - 10:00. Slot: 08:00 (covers 08:00-09:00).
            // We want items that start in this slot OR span across this slot.
            // Simplified: If item start < slotEnd AND item end > slotStart.
            // slotStart = hour. slotEnd = next hour string logic...

            // For now, let's keep it simple: Show item if it starts in this hour OR covers this hour.
            // String comparison "08:30" >= "08:00" && "08:30" < "09:00"

            // Actually, simplest visual is: does this item belong in this visual block?
            // If we render a grid of hours, we want to know if an item intersects.
            return item.startHour <= hour && item.endHour > hour;
        });
    }, [weeklySchedule]);

    const toggleWeeklyItemCompletion = useCallback((id: string, date: string) => {
        setWeeklySchedule(prev => prev.map(item => {
            if (item.id !== id) return item;
            const completedDates = item.completedDates || [];
            const isCompleted = completedDates.includes(date);
            return {
                ...item,
                completedDates: isCompleted
                    ? completedDates.filter(d => d !== date)
                    : [...completedDates, date]
            };
        }));
    }, [setWeeklySchedule]);

    return { weeklySchedule, addWeeklyItem, updateWeeklyItem, deleteWeeklyItem, getItemsForSlot, toggleWeeklyItemCompletion };
}
