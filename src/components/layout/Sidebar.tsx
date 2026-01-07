import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  GraduationCap,
  CheckSquare,
  Users,
  Calendar,
  Settings,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  ClipboardList
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSettings } from '@/hooks/useSettings';

const navItems = [
  { path: '/', icon: LayoutDashboard, label: 'Ana Sayfa' },
  { path: '/academic', icon: GraduationCap, label: 'Akademik Takip' },
  { path: '/tasks', icon: CheckSquare, label: 'Görevler' },
  { path: '/people', icon: Users, label: 'İnsanlar' },
  { path: '/notes', icon: ClipboardList, label: 'Notlar' },
  { path: '/weekly-schedule', icon: Calendar, label: 'Haftalık Program' },
  { path: '/calendar', icon: Calendar, label: 'Takvim' },
];

export default function Sidebar() {
  const { settings, updateSetting } = useSettings();
  const collapsed = settings.isSidebarCollapsed;
  const isRight = settings.sidebarPosition === 'right';
  const location = useLocation();

  return (
    <aside
      className={cn(
        "fixed top-0 h-screen z-50 transition-all duration-300 ease-out",
        "bg-sidebar/80 backdrop-blur-xl border-sidebar-border",
        isRight ? "right-0 border-l" : "left-0 border-r",
        collapsed ? "w-20" : "w-64"
      )}
    >
      {/* Logo */}
      <div className={cn(
        "flex items-center h-20 px-4 border-b border-sidebar-border",
        collapsed ? "justify-center" : "gap-3"
      )}>
        <div className="relative">
          <div className="w-10 h-10 rounded-xl bg-gradient-aurora flex items-center justify-center shadow-lg" style={{ boxShadow: '0 0 20px hsl(var(--primary) / 0.4)' }}>
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div className="absolute inset-0 rounded-xl bg-gradient-aurora opacity-50 blur-lg -z-10" />
        </div>
        {!collapsed && (
          <div className="animate-fade-in">
            <h1 className="font-orbitron text-lg font-bold text-gradient-aurora">
              PersonaTask
            </h1>
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest">
              Neon Aurora
            </p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-6 px-3">
        <ul className="space-y-2">
          {navItems.map((item, index) => {
            const isActive = location.pathname === item.path;
            return (
              <li key={item.path} style={{ animationDelay: `${index * 50}ms` }} className="animate-slide-in-left">
                <NavLink
                  to={item.path}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300",
                    "hover:bg-sidebar-accent group relative overflow-hidden",
                    isActive && "bg-sidebar-accent border border-primary/30"
                  )}
                >
                  {/* Glow effect for active/hover */}
                  {isActive && (
                    <div className="absolute inset-0 bg-primary/5 animate-pulse" />
                  )}
                  {/* Glow effect on hover */}
                  <div className={cn(
                    "absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300",
                    "bg-gradient-to-r from-primary/10 to-secondary/10"
                  )} />

                  <item.icon className={cn(
                    "w-5 h-5 transition-all duration-300 relative z-10",
                    isActive ? "text-primary filter drop-shadow-[0_0_8px_hsl(var(--primary)/0.5)]" : "text-muted-foreground group-hover:text-foreground"
                  )} />

                  {!collapsed && (
                    <span className={cn(
                      "font-medium transition-colors duration-300 relative z-10",
                      isActive ? "text-foreground" : "text-muted-foreground group-hover:text-foreground"
                    )}>
                      {item.label}
                    </span>
                  )}

                  {/* Active indicator */}
                  {isActive && (
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-8 bg-gradient-aurora rounded-r-full shadow-[0_0_15px_hsl(var(--primary)/0.5)]" />
                  )}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Settings & Collapse */}
      <div className="p-3 border-t border-sidebar-border">
        <NavLink
          to="/settings"
          className={cn(
            "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300",
            "hover:bg-sidebar-accent text-muted-foreground hover:text-foreground"
          )}
        >
          <Settings className="w-5 h-5" />
          {!collapsed && <span className="font-medium">Ayarlar</span>}
        </NavLink>

        <button
          onClick={() => updateSetting('isSidebarCollapsed', !collapsed)}
          className={cn(
            "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 mt-2",
            "hover:bg-sidebar-accent text-muted-foreground hover:text-foreground"
          )}
        >
          {collapsed ? (
            isRight ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />
          ) : (
            <>
              {isRight ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
              <span className="font-medium">Daralt</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
