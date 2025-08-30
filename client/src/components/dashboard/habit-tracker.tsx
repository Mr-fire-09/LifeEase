import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import type { Habit, HabitLog } from "@shared/schema";

export default function HabitTracker() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const today = new Date().toISOString().split('T')[0];

  const { data: habits, isLoading } = useQuery({
    queryKey: ["/api/habits"],
  });

  const { data: habitLogs } = useQuery({
    queryKey: ["/api/habits/logs", today],
    queryFn: async () => {
      const response = await fetch(`/api/habits/logs?date=${today}`);
      if (!response.ok) throw new Error("Failed to fetch habit logs");
      return response.json();
    },
  });

  const logHabitMutation = useMutation({
    mutationFn: async ({ habitId, value }: { habitId: string; value: number }) => {
      await apiRequest("POST", `/api/habits/${habitId}/log`, {
        date: today,
        value,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/habits/logs"] });
      toast({
        title: "Success",
        description: "Habit progress updated!",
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
        description: "Failed to update habit",
        variant: "destructive",
      });
    },
  });

  const getHabitLog = (habitId: string) => {
    return habitLogs?.find((log: HabitLog) => log.habitId === habitId);
  };

  const handleToggleHabit = (habit: Habit) => {
    const currentLog = getHabitLog(habit.id);
    const currentValue = currentLog?.value || 0;
    const newValue = currentValue >= habit.targetValue ? 0 : habit.targetValue;
    
    logHabitMutation.mutate({
      habitId: habit.id,
      value: newValue,
    });
  };

  const getHabitIcon = (icon: string) => {
    return icon || "fas fa-star";
  };

  const getHabitColor = (color: string) => {
    const colorMap: Record<string, string> = {
      blue: "from-blue-400 to-blue-600",
      green: "from-green-400 to-green-600",
      purple: "from-purple-400 to-purple-600",
      orange: "from-orange-400 to-orange-600",
      red: "from-red-400 to-red-600",
      yellow: "from-yellow-400 to-yellow-600",
    };
    return colorMap[color] || "from-gray-400 to-gray-600";
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-foreground">Daily Habits</h3>
            <Button variant="ghost" size="sm" disabled>
              <i className="fas fa-plus"></i>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg animate-pulse">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-muted rounded-lg"></div>
                  <div className="space-y-1">
                    <div className="h-4 bg-muted rounded w-24"></div>
                    <div className="h-3 bg-muted rounded w-16"></div>
                  </div>
                </div>
                <div className="w-8 h-8 bg-muted rounded-full"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="habit-tracker">
      <CardHeader className="border-b border-border">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-foreground">Daily Habits</h3>
          <Button 
            variant="ghost" 
            size="sm"
            data-testid="button-add-habit"
          >
            <i className="fas fa-plus"></i>
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="p-6">
        {!habits || habits.length === 0 ? (
          <div className="text-center py-8">
            <i className="fas fa-calendar-check text-4xl text-muted-foreground mb-4"></i>
            <h4 className="text-lg font-semibold text-foreground mb-2">No habits yet</h4>
            <p className="text-muted-foreground mb-4">
              Create your first habit to start building better routines!
            </p>
            <Button data-testid="button-first-habit">
              <i className="fas fa-plus mr-2"></i>Create First Habit
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {habits.map((habit: Habit) => {
              const log = getHabitLog(habit.id);
              const isCompleted = log && log.value >= habit.targetValue;
              const progress = log ? Math.min((log.value / habit.targetValue) * 100, 100) : 0;

              return (
                <div 
                  key={habit.id} 
                  className="flex items-center justify-between p-3 bg-muted/30 rounded-lg"
                  data-testid={`habit-item-${habit.id}`}
                >
                  <div className="flex items-center space-x-3">
                    <div className={`w-8 h-8 bg-gradient-to-br ${getHabitColor(habit.color)} rounded-lg flex items-center justify-center`}>
                      <i className={`${getHabitIcon(habit.icon)} text-white text-xs`}></i>
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{habit.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {log ? `${log.value}/${habit.targetValue} ${habit.unit || 'times'}` : `0/${habit.targetValue} ${habit.unit || 'times'}`}
                        {progress > 0 && ` (${Math.round(progress)}%)`}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant={isCompleted ? "default" : "outline"}
                    size="sm"
                    className={`w-8 h-8 rounded-full p-0 ${
                      isCompleted 
                        ? "bg-secondary hover:bg-secondary/90 text-secondary-foreground" 
                        : "border-2 border-muted-foreground hover:border-secondary"
                    }`}
                    onClick={() => handleToggleHabit(habit)}
                    disabled={logHabitMutation.isPending}
                    data-testid={`button-toggle-habit-${habit.id}`}
                  >
                    <i className={`fas ${isCompleted ? 'fa-check' : 'fa-plus'} text-sm`}></i>
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
