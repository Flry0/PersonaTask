import { createContext, useContext, useEffect, useState } from 'react';

export interface Settings {
    theme: string;
    font: string;
    animationsEnabled: boolean;
    compactMode: boolean;
    glowIntensity: number;
    defaultScreen: string;
    sidebarPosition: 'left' | 'right';
    isSidebarCollapsed: boolean;
}

const defaultSettings: Settings = {
    theme: 'Aurora',
    font: 'Rajdhani',
    animationsEnabled: true,
    compactMode: false,
    glowIntensity: 50,
    defaultScreen: 'Dashboard',
    sidebarPosition: 'left',
    isSidebarCollapsed: false,
};

interface SettingsContextType {
    settings: Settings;
    updateSetting: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
    exportData: () => void;
    importData: (file: File) => void;
    clearAllData: () => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
    const [settings, setSettings] = useState<Settings>(() => {
        const stored = localStorage.getItem('personatask-settings');
        return stored ? { ...defaultSettings, ...JSON.parse(stored) } : defaultSettings;
    });

    useEffect(() => {
        localStorage.setItem('personatask-settings', JSON.stringify(settings));
    }, [settings]);

    const updateSetting = <K extends keyof Settings>(key: K, value: Settings[K]) => {
        setSettings(prev => ({ ...prev, [key]: value }));
    };

    const exportData = () => {
        const data = {
            settings: localStorage.getItem('personatask-settings'),
            schedule: localStorage.getItem('personatask-schedule'),
            tasks: localStorage.getItem('personatask-tasks'),
            people: localStorage.getItem('personatask-people'),
            events: localStorage.getItem('personatask-events'),
            academic: localStorage.getItem('personatask-academic'),
            weekly: localStorage.getItem('personatask-weekly-schedule'),
        };

        const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `personatask-backup-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const importData = (file: File) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const content = e.target?.result as string;
                const data = JSON.parse(content);

                if (data.settings) {
                    setSettings(JSON.parse(data.settings));
                    localStorage.setItem('personatask-settings', data.settings);
                }
                if (data.schedule) localStorage.setItem('personatask-schedule', data.schedule);
                if (data.tasks) localStorage.setItem('personatask-tasks', data.tasks);
                if (data.people) localStorage.setItem('personatask-people', data.people);
                if (data.events) localStorage.setItem('personatask-events', data.events);
                if (data.academic) localStorage.setItem('personatask-academic', data.academic);
                if (data.weekly) localStorage.setItem('personatask-weekly-schedule', data.weekly);

                window.location.reload(); // Reload to apply all imported data
            } catch (err) {
                console.error('Import failed', err);
                // Toast is better handled in component, or we can import toast here? 
                // Better to let component handle success/fail message if possible, or assume success implies reload.
            }
        };
        reader.readAsText(file);
    };

    const clearAllData = () => {
        if (confirm('Tüm verileri silmek istediğinize emin misiniz?')) {
            localStorage.clear();
            window.location.reload();
        }
    };

    return (
        <SettingsContext.Provider value={{ settings, updateSetting, exportData, importData, clearAllData }}>
            {children}
        </SettingsContext.Provider>
    );
}

export function useSettings() {
    const context = useContext(SettingsContext);
    if (context === undefined) {
        throw new Error('useSettings must be used within a SettingsProvider');
    }
    return context;
}
