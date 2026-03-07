import { useLocalStorage } from './useLocalStorage';
import { useCallback } from 'react';

export interface Task {
  id: string;
  title: string;
  description?: string;
  subject?: string;
  dueDate?: string;
  dueTime?: string;
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'in-progress' | 'completed';
}

const defaultTasks: Task[] = [];

export function useTasks() {
  const [tasks, setTasks] = useLocalStorage<Task[]>('personatask-tasks', defaultTasks);

  const addTask = useCallback((task: Omit<Task, 'id'>) => {
    const newTask: Task = {
      ...task,
      id: Date.now().toString(),
    };
    setTasks(prev => [...prev, newTask]);
    return newTask;
  }, [setTasks]);

  const updateTask = useCallback((id: string, updates: Partial<Task>) => {
    setTasks(prev => prev.map(task =>
      task.id === id ? { ...task, ...updates } : task
    ));
  }, [setTasks]);

  const deleteTask = useCallback((id: string) => {
    setTasks(prev => prev.filter(task => task.id !== id));
  }, [setTasks]);

  const toggleTaskStatus = useCallback((id: string) => {
    setTasks(prev => prev.map(task => {
      if (task.id !== id) return task;
      const statusCycle: Record<Task['status'], Task['status']> = {
        'pending': 'in-progress',
        'in-progress': 'completed',
        'completed': 'pending',
      };
      return { ...task, status: statusCycle[task.status] };
    }));
  }, [setTasks]);

  const completeTask = useCallback((id: string) => {
    setTasks(prev => prev.map(task =>
      task.id === id ? { ...task, status: 'completed' as const } : task
    ));
  }, [setTasks]);

  return { tasks, addTask, updateTask, deleteTask, toggleTaskStatus, completeTask };
}
