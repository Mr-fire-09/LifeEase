import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import type { WellnessLog } from "@shared/schema";

export default function WellnessMonitor() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const today = new Date().toISOString().split('T')[0];

  const { data: wellnessLog } = useQuery({
    queryKey: ["/api/wellness", today],
  });

  const updateWellnessMutation = useMutation({
    mutationFn: async (data: Partial<WellnessLog>) => {
      await apiRequest("POST", `/api/wellness/${today}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wellness", today] });
      toast({
        title: "Success",
        description: "Wellness data updated!",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: "Failed to update wellness data",
        variant: "destructive",
      });
    },
  });

  const handleLogWater = () => {
    const currentWater = wellnessLog?.waterIntake || 0;
    updateWellnessMutation.mutate({
      waterIntake: Math.min(currentWater + 1, 12), // Max 12 glasses
    });
  };

  const handleLogMood = () => {
    // For now, just cycle through moods
    const moods = ['happy', 'neutral', 'sad'];
    const currentMood = wellnessLog?.mood || 'neutral';
    const currentIndex = moods.indexOf(currentMood);
    const nextMood = moods[(currentIndex + 1) % moods.length];
    
    updateWellnessMutation.mutate({
      mood: nextMood,
    });
  };

  const getProgressPercentage = (current: number, target: number) => {
    return Math.min((current / target) * 100, 100);
  };

  const getCircleStroke = (percentage: number) => {
    const circumference = 251.2; // 2 * π * 40
    return circumference - (percentage / 100) * circumference;
  };

  const waterPercentage = getProgressPercentage(wellnessLog?.waterIntake || 0, 8);
  const stepsPercentage = getProgressPercentage(wellnessLog?.steps || 0, 10000);
  const sleepPercentage = getProgressPercentage((wellnessLog?.sleepHours || 0) / 60, 8); // Convert minutes to hours

  const formatSleepHours = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours === 0) return `${mins}m`;
    if (mins === 0) return `${hours}h`;
    return `${hours}h ${mins}m`;
  };

  return (
    <Card data-testid="wellness-monitor">
      <CardHeader className="border-b border-border">
        <h3 className="text-lg font-semibold text-foreground">Wellness Overview</h3>
      </CardHeader>
      
      <CardContent className="p-6 space-y-6">
        {/* Progress Circles */}
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="relative w-16 h-16 mx-auto mb-2">
              <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 100 100">
                <circle 
                  cx="50" 
                  cy="50" 
                  r="40" 
                  stroke="currentColor" 
                  strokeWidth="8" 
                  fill="none" 
                  className="text-muted/20"
                />
                <circle 
                  cx="50" 
                  cy="50" 
                  r="40" 
                  stroke="currentColor" 
                  strokeWidth="8" 
                  fill="none" 
                  className="text-secondary transition-all duration-500"
                  strokeDasharray={251.2}
                  strokeDashoffset={getCircleStroke(waterPercentage)}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xs font-semibold text-foreground">
                  {Math.round(waterPercentage)}%
                </span>
              </div>
            </div>
            <p className="text-xs font-medium text-muted-foreground">Water</p>
          </div>
          
          <div className="text-center">
            <div className="relative w-16 h-16 mx-auto mb-2">
              <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 100 100">
                <circle 
                  cx="50" 
                  cy="50" 
                  r="40" 
                  stroke="currentColor" 
                  strokeWidth="8" 
                  fill="none" 
                  className="text-muted/20"
                />
                <circle 
                  cx="50" 
                  cy="50" 
                  r="40" 
                  stroke="currentColor" 
                  strokeWidth="8" 
                  fill="none" 
                  className="text-primary transition-all duration-500"
                  strokeDasharray={251.2}
                  strokeDashoffset={getCircleStroke(stepsPercentage)}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xs font-semibold text-foreground">
                  {Math.round(stepsPercentage)}%
                </span>
              </div>
            </div>
            <p className="text-xs font-medium text-muted-foreground">Steps</p>
          </div>
          
          <div className="text-center">
            <div className="relative w-16 h-16 mx-auto mb-2">
              <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 100 100">
                <circle 
                  cx="50" 
                  cy="50" 
                  r="40" 
                  stroke="currentColor" 
                  strokeWidth="8" 
                  fill="none" 
                  className="text-muted/20"
                />
                <circle 
                  cx="50" 
                  cy="50" 
                  r="40" 
                  stroke="currentColor" 
                  strokeWidth="8" 
                  fill="none" 
                  className="text-accent transition-all duration-500"
                  strokeDasharray={251.2}
                  strokeDashoffset={getCircleStroke(sleepPercentage)}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xs font-semibold text-foreground">
                  {Math.round(sleepPercentage)}%
                </span>
              </div>
            </div>
            <p className="text-xs font-medium text-muted-foreground">Sleep</p>
          </div>
        </div>
        
        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-3">
          <Button 
            onClick={handleLogWater}
            disabled={updateWellnessMutation.isPending}
            className="flex items-center justify-center space-x-2 p-3 bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-blue-900/20 dark:text-blue-400 dark:hover:bg-blue-900/30"
            data-testid="button-log-water"
          >
            <i className="fas fa-plus text-sm"></i>
            <span className="text-sm font-medium">Log Water</span>
          </Button>
          <Button 
            onClick={handleLogMood}
            disabled={updateWellnessMutation.isPending}
            className="flex items-center justify-center space-x-2 p-3 bg-green-50 text-green-700 hover:bg-green-100 dark:bg-green-900/20 dark:text-green-400 dark:hover:bg-green-900/30"
            data-testid="button-log-mood"
          >
            <i className="fas fa-smile text-sm"></i>
            <span className="text-sm font-medium">Log Mood</span>
          </Button>
        </div>
        
        {/* Health Metrics */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <i className="fas fa-walking text-primary"></i>
              <span className="text-sm font-medium text-foreground">Steps Today</span>
            </div>
            <span className="text-sm font-semibold text-foreground" data-testid="text-steps">
              {(wellnessLog?.steps || 0).toLocaleString()}
            </span>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <i className="fas fa-bed text-accent"></i>
              <span className="text-sm font-medium text-foreground">Sleep Last Night</span>
            </div>
            <span className="text-sm font-semibold text-foreground" data-testid="text-sleep">
              {wellnessLog?.sleepHours ? formatSleepHours(wellnessLog.sleepHours) : '0h'}
            </span>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <i className="fas fa-mobile-alt text-destructive"></i>
              <span className="text-sm font-medium text-foreground">Screen Time</span>
            </div>
            <span className="text-sm font-semibold text-foreground" data-testid="text-screen-time">
              {wellnessLog?.screenTime ? formatSleepHours(wellnessLog.screenTime) : '0h'}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
