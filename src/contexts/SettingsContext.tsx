import { createContext, useContext, useEffect, useState } from 'react';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { Capacitor } from '@capacitor/core';

export interface Settings {
    theme: string;
    font: string;
    animationsEnabled: boolean;
    compactMode: boolean;
    glowIntensity: number;
    defaultScreen: string;
    sidebarPosition: 'left' | 'right';
    isSidebarCollapsed: boolean;
    userName: string;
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
    userName: '',
};

interface SettingsContextType {
    settings: Settings;
    updateSetting: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
    exportData: () => Promise<void>;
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

    const exportData = async () => {
        // Collect ALL personatask localStorage keys dynamically
        const data: Record<string, string | null> = {};
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith('personatask-')) {
                data[key] = localStorage.getItem(key);
            }
        }

        // Add backup metadata for cross-platform compatibility
        const backup = {
            _meta: {
                version: '2.0',
                timestamp: new Date().toISOString(),
                platform: /Mobi|Android/i.test(navigator.userAgent) ? 'mobile' : 'desktop',
                keyCount: Object.keys(data).length,
            },
            data,
        };

        const content = JSON.stringify(backup, null, 2);
        const fileName = `personatask-backup-${new Date().toISOString().split('T')[0]}.json`;

        if (Capacitor.isNativePlatform()) {
            try {
                // Write to temp file then share
                const writtenFile = await Filesystem.writeFile({
                    path: fileName,
                    data: content,
                    directory: Directory.Cache, // Use Cache for temporary files
                    encoding: Encoding.UTF8,
                });

                await Share.share({
                    title: 'PersonaTask Yedek',
                    text: 'PersonaTask uygulama verileri yedek dosyası.',
                    url: writtenFile.uri,
                    dialogTitle: 'Yedeği şuraya kaydet...',
                });
            } catch (error) {
                console.error('Mobile export error:', error);
                // Fallback attempt
                downloadBlob(new Blob([content], { type: 'application/json' }), fileName);
            }
        } else {
            // Desktop standard download
            downloadBlob(new Blob([content], { type: 'application/json' }), fileName);
        }
    };

    const downloadBlob = (blob: Blob, fileName: string) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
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
                const parsed = JSON.parse(content);

                // Support both v2 format (with _meta + data) and legacy v1 format
                if (parsed._meta && parsed.data) {
                    // v2 format: keys are stored as-is
                    const importedData = parsed.data as Record<string, string>;
                    for (const [key, value] of Object.entries(importedData)) {
                        if (key.startsWith('personatask-') && value) {
                            localStorage.setItem(key, value);
                            if (key === 'personatask-settings') {
                                setSettings(JSON.parse(value));
                            }
                        }
                    }
                } else {
                    // Legacy v1 format: map old shorthand keys to full keys
                    const keyMap: Record<string, string> = {
                        settings: 'personatask-settings',
                        schedule: 'personatask-schedule',
                        tasks: 'personatask-tasks',
                        people: 'personatask-people',
                        events: 'personatask-events',
                        academic: 'personatask-academic',
                        weekly: 'personatask-weekly-schedule',
                    };

                    for (const [shortKey, fullKey] of Object.entries(keyMap)) {
                        if (parsed[shortKey]) {
                            localStorage.setItem(fullKey, parsed[shortKey]);
                            if (shortKey === 'settings') {
                                setSettings(JSON.parse(parsed[shortKey]));
                            }
                        }
                    }
                }

                window.location.reload();
            } catch (err) {
                console.error('Import failed', err);
                alert('Yedekleme dosyası okunamadı. Geçerli bir PersonaTask yedekleme dosyası seçin.');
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
