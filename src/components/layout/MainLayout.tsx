import { ReactNode, useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import { useSettings } from '@/hooks/useSettings';
import { cn } from '@/lib/utils';
import { Menu } from 'lucide-react';

interface MainLayoutProps {
  children: ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
  const { settings } = useSettings();
  const collapsed = settings.isSidebarCollapsed;
  const isRight = settings.sidebarPosition === 'right';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [children]);

  // Close on resize
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className={cn("min-h-screen flex overflow-x-hidden", isRight && "md:flex-row-reverse")}>
      {/* Mobile overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 md:hidden backdrop-blur-sm animate-in fade-in duration-200"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar - hidden on mobile unless toggled */}
      <div className={cn(
        "md:block",
        mobileMenuOpen ? "block" : "hidden"
      )}>
        <Sidebar onMobileClose={() => setMobileMenuOpen(false)} />
      </div>

      {/* Mobile top bar */}
      <div className="fixed top-0 left-0 right-0 h-14 bg-sidebar/90 backdrop-blur-xl border-b border-sidebar-border z-30 flex items-center px-4 md:hidden">
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary hover:bg-primary/20 transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="ml-3 font-orbitron text-base font-bold text-gradient-aurora">
          PersonaTask
        </h1>
      </div>

      <main className={cn(
        "flex-1 p-4 md:p-8 transition-all duration-300 max-w-full overflow-hidden",
        // Desktop margins for sidebar
        "md:block",
        isRight
          ? (collapsed ? "md:mr-20" : "md:mr-64")
          : (collapsed ? "md:ml-20" : "md:ml-64"),
        // Mobile top padding for fixed top bar
        "pt-[4.5rem] md:pt-8"
      )}>
        {children}
      </main>
    </div>
  );
}
