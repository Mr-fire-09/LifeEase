import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { ActivityLog } from "@shared/schema";

export default function RecentActivity() {
  const { data: activities, isLoading } = useQuery({
    queryKey: ["/api/activity"],
    queryFn: async () => {
      const response = await fetch("/api/activity?limit=5");
      if (!response.ok) throw new Error("Failed to fetch activities");
      return response.json();
    },
  });

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - new Date(date).getTime()) / 1000);
    
    if (diffInSeconds < 60) return "Just now";
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    return `${Math.floor(diffInSeconds / 86400)} days ago`;
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "task_completed":
        return { icon: "fas fa-check", color: "bg-secondary" };
      case "task_created":
        return { icon: "fas fa-plus", color: "bg-primary" };
      case "habit_completed":
        return { icon: "fas fa-calendar-check", color: "bg-secondary" };
      case "habit_created":
        return { icon: "fas fa-plus", color: "bg-primary" };
      case "achievement_unlocked":
        return { icon: "fas fa-trophy", color: "bg-accent" };
      default:
        return { icon: "fas fa-circle", color: "bg-muted" };
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold text-foreground">Recent Activity</h3>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center space-x-4 animate-pulse">
                <div className="w-8 h-8 bg-muted rounded-full"></div>
                <div className="flex-1 space-y-1">
                  <div className="h-4 bg-muted rounded w-3/4"></div>
                  <div className="h-3 bg-muted rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="recent-activity">
      <CardHeader className="border-b border-border">
        <h3 className="text-lg font-semibold text-foreground">Recent Activity</h3>
      </CardHeader>
      
      <CardContent className="p-6">
        {!activities || activities.length === 0 ? (
          <div className="text-center py-8">
            <i className="fas fa-clock text-4xl text-muted-foreground mb-4"></i>
            <h4 className="text-lg font-semibold text-foreground mb-2">No activity yet</h4>
            <p className="text-muted-foreground">
              Your recent activities will appear here as you use LifeEase.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {activities.map((activity: ActivityLog, index: number) => {
              const { icon, color } = getActivityIcon(activity.type);
              
              return (
                <div 
                  key={activity.id} 
                  className="flex items-center space-x-4"
                  data-testid={`activity-item-${index}`}
                >
                  <div className={`w-8 h-8 ${color} rounded-full flex items-center justify-center flex-shrink-0`}>
                    <i className={`${icon} text-white text-xs`}></i>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {activity.description}
                    </p>
                    <p className="text-xs text-muted-foreground" data-testid={`activity-time-${index}`}>
                      {formatTimeAgo(activity.createdAt)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
