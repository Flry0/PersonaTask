import { ReactNode } from 'react';
import Sidebar from './Sidebar';
import { useSettings } from '@/hooks/useSettings';
import { cn } from '@/lib/utils';

interface MainLayoutProps {
  children: ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
  const { settings } = useSettings();
  const collapsed = settings.isSidebarCollapsed;
  const isRight = settings.sidebarPosition === 'right';

  return (
    <div className={cn("min-h-screen flex", isRight && "flex-row-reverse")}>
      <Sidebar />
      <main className={cn(
        "flex-1 p-8 transition-all duration-300",
        isRight ? (collapsed ? "mr-20" : "mr-64") : (collapsed ? "ml-20" : "ml-64")
      )}>
        {children}
      </main>
    </div>
  );
}
