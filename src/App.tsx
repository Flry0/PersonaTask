import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { SettingsProvider } from "@/contexts/SettingsContext";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { NotesProvider } from "@/contexts/NotesContext";
import { PeopleProvider } from "@/contexts/PeopleContext";
import Index from "./pages/Index";
import Academic from "./pages/Academic";
import Tasks from "./pages/Tasks";
import People from "./pages/People";
import Calendar from "./pages/Calendar";
import WeeklySchedule from "./pages/WeeklySchedule";
import Settings from "./pages/Settings";
import Notes from "./pages/Notes";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <SettingsProvider>
        <PeopleProvider>
          <NotesProvider>
            <ThemeProvider>
              <Toaster />
              <Sonner />
              <BrowserRouter>
                <Routes>
                  <Route path="/" element={<Index />} />
                  <Route path="/academic" element={<Academic />} />
                  <Route path="/tasks" element={<Tasks />} />
                  <Route path="/people" element={<People />} />
                  <Route path="/calendar" element={<Calendar />} />
                  <Route path="/weekly-schedule" element={<WeeklySchedule />} />
                  <Route path="/settings" element={<Settings />} />
                  <Route path="/notes" element={<Notes />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </BrowserRouter>
            </ThemeProvider>
          </NotesProvider>
        </PeopleProvider>
      </SettingsProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
