import { useEffect } from 'react';
import { useSettings } from '@/hooks/useSettings';

const themes = {
    Aurora: {
        primary: '270 100% 50%', // Purple
        secondary: '186 100% 50%', // Cyan
        background: '222 47% 7%',
        backgroundDeep: '225 50% 5%',
        card: '225 45% 11%',
        sidebar: '225 45% 8%',
        accentPurple: '267 75% 68%',
        accentCyan: '183 100% 61%',
        accentPink: '320 85% 60%',
    },
    Sunset: {
        primary: '15 100% 50%', // Orange
        secondary: '45 100% 50%', // Gold
        background: '15 40% 6%',
        backgroundDeep: '15 45% 4%',
        card: '15 35% 10%',
        sidebar: '15 35% 7%',
        accentPurple: '340 85% 60%', // Pink
        accentCyan: '15 100% 60%', // Orange
        accentPink: '45 100% 55%', // Gold
    },
    Ocean: {
        primary: '210 100% 50%', // Blue
        secondary: '180 100% 45%', // Teal
        background: '210 50% 6%',
        backgroundDeep: '210 55% 4%',
        card: '210 40% 10%',
        sidebar: '210 40% 7%',
        accentPurple: '230 85% 65%',
        accentCyan: '180 100% 50%',
        accentPink: '190 85% 55%',
    },
    Forest: {
        primary: '150 100% 35%', // Green
        secondary: '80 100% 40%', // Lime
        background: '150 40% 5%',
        backgroundDeep: '150 45% 3%',
        card: '150 30% 9%',
        sidebar: '150 30% 6%',
        accentPurple: '160 85% 45%',
        accentCyan: '120 70% 50%',
        accentPink: '80 85% 45%',
    },
};

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const { settings } = useSettings();

    useEffect(() => {
        const root = document.documentElement;
        const theme = themes[settings.theme as keyof typeof themes] || themes.Aurora;

        // Apply Colors
        root.style.setProperty('--primary', theme.primary);
        root.style.setProperty('--secondary', theme.secondary);
        root.style.setProperty('--background', theme.background);
        root.style.setProperty('--background-deep', theme.backgroundDeep);
        root.style.setProperty('--card', theme.card);
        root.style.setProperty('--sidebar-background', theme.sidebar);
        root.style.setProperty('--accent-purple', theme.accentPurple);
        root.style.setProperty('--accent-cyan', theme.accentCyan);
        root.style.setProperty('--accent-pink', theme.accentPink);

        // Dynamic Gradient
        root.style.setProperty('--gradient-aurora', `linear-gradient(135deg, hsl(${theme.primary}) 0%, hsl(${theme.secondary}) 100%)`);

        // Apply Font
        root.style.setProperty('--font-family', settings.font);
        document.body.style.fontFamily = settings.font;

        // Apply Compact Mode (add class to body)
        if (settings.compactMode) {
            document.body.classList.add('compact-mode');
        } else {
            document.body.classList.remove('compact-mode');
        }

        // Apply Animations
        if (settings.animationsEnabled) {
            document.body.classList.remove('no-animations');
        } else {
            document.body.classList.add('no-animations');
        }

        // Apply Glow Intensity
        const glowOpacity = (settings.glowIntensity / 100).toFixed(2);
        root.style.setProperty('--glow-opacity', glowOpacity);

    }, [settings]);

    return <>{children}</>;
}
