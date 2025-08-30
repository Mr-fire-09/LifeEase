import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import Sidebar from "@/components/layout/sidebar";
import TopBar from "@/components/layout/topbar";
import StatCard from "@/components/dashboard/stat-card";
import TaskManager from "@/components/dashboard/task-manager";
import HabitTracker from "@/components/dashboard/habit-tracker";
import WellnessMonitor from "@/components/dashboard/wellness-monitor";
import AIPlanner from "@/components/dashboard/ai-planner";
import ProgressVisualization from "@/components/dashboard/progress-visualization";
import QuickActions from "@/components/dashboard/quick-actions";
import RecentActivity from "@/components/dashboard/recent-activity";
import { useState } from "react";

export default function Dashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-muted-foreground">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen flex bg-background">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden" 
          onClick={() => setSidebarOpen(false)}
          data-testid="sidebar-overlay"
        />
      )}
      
      <main className="flex-1 md:ml-0">
        <TopBar onMenuToggle={() => setSidebarOpen(true)} />
        
        <div className="p-4 md:p-6 space-y-6">
          {/* Quick Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard />
          </div>
          
          {/* Main Dashboard Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Tasks and AI Suggestions */}
            <div className="lg:col-span-2 space-y-6">
              <TaskManager />
              <AIPlanner />
            </div>
            
            {/* Right Column - Habits and Wellness */}
            <div className="space-y-6">
              <HabitTracker />
              <WellnessMonitor />
              <ProgressVisualization />
            </div>
          </div>
          
          {/* Bottom Sections */}
          <QuickActions />
          <RecentActivity />
        </div>
      </main>
    </div>
  );
}
