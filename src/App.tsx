import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/useAuth";
import AppLayout from "@/components/AppLayout";
import AuthPage from "@/pages/AuthPage";
import NotFound from "@/pages/NotFound";
import { Suspense, lazy, useEffect } from "react";
import { useAppStore } from "@/store/appStore";
import { ThemeProvider } from "@/components/theme-provider";
import { useUiStore } from "@/store/uiStore";

const Dashboard = lazy(() => import("@/pages/Dashboard"));
const RoutinePage = lazy(() => import("@/pages/RoutinePage"));
const DietPage = lazy(() => import("@/pages/DietPage"));
const ExercisePage = lazy(() => import("@/pages/ExercisePage"));
const TasksPage = lazy(() => import("@/pages/TasksPage"));
const AnalyticsPage = lazy(() => import("@/pages/AnalyticsPage"));
const SettingsPage = lazy(() => import("@/pages/Settings"));

const queryClient = new QueryClient();

function FullscreenLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="h-9 w-9 rounded-full border-2 border-primary border-t-transparent animate-spin" />
    </div>
  );
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <FullscreenLoader />;
  if (!user) return <Navigate to="/auth" replace />;
  return <>{children}</>;
}

function DataLoader({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { loadAllData, updateStreak } = useAppStore();

  useEffect(() => {
    if (user) {
      loadAllData();
      updateStreak();
    }
  }, [user, loadAllData, updateStreak]);

  return <>{children}</>;
}

function UiSizeSync() {
  const { uiSize } = useUiStore();

  useEffect(() => {
    const html = document.documentElement;
    html.style.fontSize = uiSize === "small" ? "14px" : "17px";
  }, [uiSize]);

  return null;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange={false}>
      <UiSizeSync />
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Suspense fallback={<FullscreenLoader />}>
              <Routes>
                <Route path="/auth" element={<AuthPage />} />
                <Route
                  element={
                    <ProtectedRoute>
                      <DataLoader>
                        <AppLayout />
                      </DataLoader>
                    </ProtectedRoute>
                  }
                >
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/routine" element={<RoutinePage />} />
                  <Route path="/diet" element={<DietPage />} />
                  <Route path="/exercise" element={<ExercisePage />} />
                  <Route path="/tasks" element={<TasksPage />} />
                  <Route path="/analytics" element={<AnalyticsPage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                </Route>
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
