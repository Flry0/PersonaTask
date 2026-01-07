import { useLocalStorage } from './useLocalStorage';
import { useCallback, useMemo } from 'react';

export interface ScheduleItem {
  id: string;
  time: string;
  title: string;
  status: 'completed' | 'current' | 'upcoming';
  subject?: string;
}

const defaultSchedule: ScheduleItem[] = [];

export function useSchedule() {
  const [schedule, setSchedule] = useLocalStorage<ScheduleItem[]>('personatask-schedule', defaultSchedule);

  const completeCurrentTask = useCallback(() => {
    setSchedule(prev => {
      const currentIndex = prev.findIndex(item => item.status === 'current');
      if (currentIndex === -1) return prev;

      return prev.map((item, index) => {
        if (index === currentIndex) {
          return { ...item, status: 'completed' as const };
        }
        if (index === currentIndex + 1) {
          return { ...item, status: 'current' as const };
        }
        return item;
      });
    });
  }, [setSchedule]);

  const postponeCurrentTask = useCallback(() => {
    setSchedule(prev => {
      const currentIndex = prev.findIndex(item => item.status === 'current');
      if (currentIndex === -1 || currentIndex >= prev.length - 1) return prev;

      const newSchedule = [...prev];
      const currentTask = { ...newSchedule[currentIndex], status: 'upcoming' as const };
      newSchedule.splice(currentIndex, 1);
      newSchedule.splice(currentIndex + 1, 0, currentTask);
      newSchedule[currentIndex] = { ...newSchedule[currentIndex], status: 'current' as const };

      return newSchedule;
    });
  }, [setSchedule]);

  const currentTask = useMemo(() => {
    return schedule.find(item => item.status === 'current');
  }, [schedule]);

  const completedCount = useMemo(() => {
    return schedule.filter(item => item.status === 'completed').length;
  }, [schedule]);

  const progress = useMemo(() => {
    if (schedule.length === 0) return 0;
    return Math.round((completedCount / schedule.length) * 100);
  }, [completedCount, schedule.length]);

  return {
    schedule,
    setSchedule,
    completeCurrentTask,
    postponeCurrentTask,
    currentTask,
    completedCount,
    progress
  };
}
