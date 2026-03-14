import { Outlet, useLocation } from "react-router-dom";
import { AppSidebar } from "@/components/AppSidebar";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import SafeAreaLayout from "@/components/SafeAreaLayout";
import AnimatedBackground from "@/components/AnimatedBackground";
import { motion, AnimatePresence } from "framer-motion";
import { Flame, PanelRight } from "lucide-react";

function RouteTransitionOutlet() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.2 }}
        className="w-full"
      >
        <Outlet />
      </motion.div>
    </AnimatePresence>
  );
}

export default function AppLayout() {
  return (
    <SidebarProvider>
      <SafeAreaLayout className="relative">
        <AnimatedBackground />
        <div className="app-shell min-h-[100svh] flex w-full">
          <div className="flex-1 flex flex-col min-w-0">
            <header className="h-16 flex items-center px-4 border-b border-border/40 sticky top-0 z-40 glass-navbar">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-primary/80 text-primary-foreground flex items-center justify-center">
                  <Flame className="h-4 w-4" />
                </div>
                <h1 className="text-lg font-bold text-gradient-blue">RoutineFlow</h1>
              </div>
              <SidebarTrigger
                className="ml-auto tap-target h-11 w-11 rounded-xl glass-panel text-muted-foreground hover:text-foreground"
                aria-label="Open sidebar menu"
              >
                <PanelRight className="h-5 w-5" />
              </SidebarTrigger>
            </header>

            <main className="flex-1 overflow-y-auto p-3 sm:p-4 lg:p-6 pb-8">
              <RouteTransitionOutlet />
            </main>
          </div>
          <AppSidebar />
        </div>
      </SafeAreaLayout>
    </SidebarProvider>
  );
}
