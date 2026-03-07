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
  ClipboardList,
  X
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSettings } from '@/hooks/useSettings';
import { useTasks } from '@/hooks/useTasks';
import { usePeople } from '@/hooks/usePeople';
import { useAcademic } from '@/hooks/useAcademic';

const navItems = [
  { path: '/', icon: LayoutDashboard, label: 'Ana Sayfa', badgeKey: null },
  { path: '/academic', icon: GraduationCap, label: 'Akademik Takip', badgeKey: 'academic' as const },
  { path: '/tasks', icon: CheckSquare, label: 'Görevler', badgeKey: 'tasks' as const },
  { path: '/people', icon: Users, label: 'İnsanlar', badgeKey: 'people' as const },
  { path: '/notes', icon: ClipboardList, label: 'Notlar', badgeKey: null },
  { path: '/weekly-schedule', icon: Calendar, label: 'Haftalık Program', badgeKey: null },
  { path: '/calendar', icon: Calendar, label: 'Takvim', badgeKey: null },
];

interface SidebarProps {
  onMobileClose?: () => void;
}

export default function Sidebar({ onMobileClose }: SidebarProps) {
  const { settings, updateSetting } = useSettings();
  const collapsed = settings.isSidebarCollapsed;
  const isRight = settings.sidebarPosition === 'right';
  const location = useLocation();

  const { tasks } = useTasks();
  const { people } = usePeople();
  const { stats } = useAcademic();

  // Badge data
  const pendingTaskCount = tasks.filter(t => t.status !== 'completed').length;
  const peopleCount = people.length;
  const totalTopics = stats.learned + stats.learning + stats.review + stats.notLearned;
  const academicProgress = totalTopics > 0 ? Math.round((stats.learned / totalTopics) * 100) : 0;

  const getBadge = (badgeKey: string | null) => {
    if (!badgeKey) return null;
    switch (badgeKey) {
      case 'academic':
        return `%${academicProgress}`;
      case 'tasks':
        return pendingTaskCount > 0 ? pendingTaskCount.toString() : null;
      case 'people':
        return peopleCount > 0 ? peopleCount.toString() : null;
      default:
        return null;
    }
  };

  const handleNavClick = () => {
    // Close mobile menu on navigation
    onMobileClose?.();
  };

  return (
    <aside
      className={cn(
        "fixed top-0 h-screen z-50 transition-all duration-300 ease-out",
        "bg-sidebar/80 backdrop-blur-xl border-sidebar-border",
        // Mobile: always full-width sidebar on left, expanded
        "w-64 left-0 border-r",
        // Desktop: respect settings
        "md:w-auto",
        isRight ? "md:right-0 md:left-auto md:border-l md:border-r-0" : "md:left-0 md:border-r",
        collapsed ? "md:w-20" : "md:w-64"
      )}
    >
      {/* Logo */}
      <div className={cn(
        "flex items-center h-20 px-4 border-b border-sidebar-border",
        collapsed ? "md:justify-center" : "gap-3"
      )}>
        <div className="relative">
          <div className="w-10 h-10 rounded-xl bg-gradient-aurora flex items-center justify-center shadow-lg" style={{ boxShadow: '0 0 20px hsl(var(--primary) / 0.4)' }}>
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div className="absolute inset-0 rounded-xl bg-gradient-aurora opacity-50 blur-lg -z-10" />
        </div>
        <div className={cn("animate-fade-in", collapsed && "md:hidden")}>
          <h1 className="font-orbitron text-lg font-bold text-gradient-aurora">
            PersonaTask
          </h1>
          <p className="text-[10px] text-muted-foreground uppercase tracking-widest">
            Neon Aurora
          </p>
        </div>

        {/* Mobile close button */}
        {onMobileClose && (
          <button
            onClick={onMobileClose}
            className="ml-auto w-8 h-8 rounded-lg bg-muted/30 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors md:hidden"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-6 px-3 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 80px - 120px)' }}>
        <ul className="space-y-2">
          {navItems.map((item, index) => {
            const isActive = location.pathname === item.path;
            const badge = getBadge(item.badgeKey);
            return (
              <li key={item.path} style={{ animationDelay: `${index * 50}ms` }} className="animate-slide-in-left">
                <NavLink
                  to={item.path}
                  onClick={handleNavClick}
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
                    "w-5 h-5 transition-all duration-300 relative z-10 flex-shrink-0",
                    isActive ? "text-primary filter drop-shadow-[0_0_8px_hsl(var(--primary)/0.5)]" : "text-muted-foreground group-hover:text-foreground"
                  )} />

                  <span className={cn(
                    "font-medium transition-colors duration-300 relative z-10 flex-1",
                    isActive ? "text-foreground" : "text-muted-foreground group-hover:text-foreground",
                    collapsed && "md:hidden"
                  )}>
                    {item.label}
                  </span>

                  {/* Badge */}
                  {badge && !collapsed && (
                    <span className={cn(
                      "relative z-10 text-[10px] font-bold px-2 py-0.5 rounded-full min-w-[24px] text-center",
                      item.badgeKey === 'academic'
                        ? "bg-primary/20 text-primary border border-primary/30"
                        : item.badgeKey === 'tasks'
                        ? "bg-secondary/20 text-secondary border border-secondary/30"
                        : "bg-accent-pink/20 text-accent-pink border border-accent-pink/30"
                    )}>
                      {badge}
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
          onClick={handleNavClick}
          className={cn(
            "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300",
            "hover:bg-sidebar-accent text-muted-foreground hover:text-foreground"
          )}
        >
          <Settings className="w-5 h-5" />
          <span className={cn("font-medium", collapsed && "md:hidden")}>Ayarlar</span>
        </NavLink>

        <button
          onClick={() => updateSetting('isSidebarCollapsed', !collapsed)}
          className={cn(
            "w-full items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 mt-2",
            "hover:bg-sidebar-accent text-muted-foreground hover:text-foreground",
            "hidden md:flex"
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
