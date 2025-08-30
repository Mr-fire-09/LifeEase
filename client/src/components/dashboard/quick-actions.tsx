import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface QuickActionsProps {
  onAddTask?: () => void;
  onStartTimer?: () => void;
  onLogMood?: () => void;
  onViewInsights?: () => void;
}

export default function QuickActions({ 
  onAddTask, 
  onStartTimer, 
  onLogMood, 
  onViewInsights 
}: QuickActionsProps) {
  const actions = [
    {
      title: "Add Task",
      icon: "fas fa-plus-circle",
      color: "from-primary/10 to-primary/20 hover:from-primary/20 hover:to-primary/30",
      iconColor: "text-primary",
      onClick: onAddTask,
      testId: "button-quick-add-task",
    },
    {
      title: "Start Timer",
      icon: "fas fa-clock",
      color: "from-secondary/10 to-secondary/20 hover:from-secondary/20 hover:to-secondary/30",
      iconColor: "text-secondary",
      onClick: onStartTimer,
      testId: "button-start-timer",
    },
    {
      title: "Log Mood",
      icon: "fas fa-heart",
      color: "from-accent/10 to-accent/20 hover:from-accent/20 hover:to-accent/30",
      iconColor: "text-accent",
      onClick: onLogMood,
      testId: "button-log-mood",
    },
    {
      title: "Insights",
      icon: "fas fa-chart-bar",
      color: "from-orange-400/10 to-orange-400/20 hover:from-orange-400/20 hover:to-orange-400/30",
      iconColor: "text-orange-500",
      onClick: onViewInsights,
      testId: "button-view-insights",
    },
  ];

  return (
    <Card data-testid="quick-actions">
      <CardHeader>
        <h3 className="text-lg font-semibold text-foreground">Quick Actions</h3>
      </CardHeader>
      <CardContent className="p-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {actions.map((action, index) => (
            <Button
              key={index}
              variant="ghost"
              className={`flex flex-col items-center space-y-2 p-4 h-auto bg-gradient-to-br ${action.color} transition-all duration-200 hover:-translate-y-1 hover:shadow-lg`}
              onClick={action.onClick}
              data-testid={action.testId}
            >
              <i className={`${action.icon} ${action.iconColor} text-xl`}></i>
              <span className="text-sm font-medium text-foreground">{action.title}</span>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
