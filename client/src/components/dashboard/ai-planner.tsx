import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";

export default function AIPlanner() {
  const { data: tasks } = useQuery({
    queryKey: ["/api/tasks"],
  });

  // Simple rule-based suggestions
  const generateSuggestions = () => {
    const suggestions = [];
    const now = new Date();
    const hour = now.getHours();
    
    // Time-based suggestions
    if (hour >= 6 && hour < 12) {
      suggestions.push({
        type: "time",
        icon: "fas fa-sun",
        title: "Morning Energy Boost",
        description: "Good morning! Start your day with your most important task while your energy is high.",
        bgColor: "from-yellow-400/10 to-orange-400/10",
        borderColor: "border-yellow-300/20",
        iconColor: "text-yellow-600",
      });
    } else if (hour >= 12 && hour < 17) {
      suggestions.push({
        type: "time",
        icon: "fas fa-clock",
        title: "Afternoon Focus Time",
        description: "This is a great time for focused work. Consider tackling complex tasks now.",
        bgColor: "from-blue-400/10 to-blue-600/10",
        borderColor: "border-blue-300/20",
        iconColor: "text-blue-600",
      });
    } else if (hour >= 17 && hour < 21) {
      suggestions.push({
        type: "time",
        icon: "fas fa-dumbbell",
        title: "Evening Activities",
        description: "Perfect time for physical activities or personal projects after work.",
        bgColor: "from-green-400/10 to-green-600/10",
        borderColor: "border-green-300/20",
        iconColor: "text-green-600",
      });
    } else {
      suggestions.push({
        type: "time",
        icon: "fas fa-moon",
        title: "Wind Down Time",
        description: "Consider relaxing activities or preparing for tomorrow.",
        bgColor: "from-purple-400/10 to-purple-600/10",
        borderColor: "border-purple-300/20",
        iconColor: "text-purple-600",
      });
    }

    // Task-based suggestions
    if (tasks && tasks.length > 0) {
      const incompleteTasks = tasks.filter((task: any) => !task.completed);
      const highPriorityTasks = incompleteTasks.filter((task: any) => task.priority === 'high');
      
      if (highPriorityTasks.length > 0) {
        suggestions.push({
          type: "task",
          icon: "fas fa-exclamation-triangle",
          title: "High Priority Alert",
          description: `You have ${highPriorityTasks.length} high-priority task(s) pending. Consider tackling them first.`,
          bgColor: "from-red-400/10 to-red-600/10",
          borderColor: "border-red-300/20",
          iconColor: "text-red-600",
        });
      }
      
      if (incompleteTasks.length >= 5) {
        suggestions.push({
          type: "productivity",
          icon: "fas fa-lightbulb",
          title: "Productivity Tip",
          description: "You have many tasks. Try the Pomodoro Technique: 25 minutes focused work, 5 minutes break.",
          bgColor: "from-accent/10 to-primary/10",
          borderColor: "border-accent/20",
          iconColor: "text-accent",
        });
      }
    }

    // Health suggestions
    suggestions.push({
      type: "health",
      icon: "fas fa-heart",
      title: "Wellness Reminder",
      description: "Remember to stay hydrated, take breaks, and maintain good posture throughout the day.",
      bgColor: "from-pink-400/10 to-pink-600/10",
      borderColor: "border-pink-300/20",
      iconColor: "text-pink-500",
    });

    return suggestions.slice(0, 3); // Limit to 3 suggestions
  };

  const suggestions = generateSuggestions();

  return (
    <Card data-testid="ai-planner">
      <CardHeader className="border-b border-border">
        <h3 className="text-lg font-semibold text-foreground flex items-center">
          <i className="fas fa-robot text-accent mr-3"></i>
          AI Daily Planner
        </h3>
      </CardHeader>
      
      <CardContent className="p-6 space-y-4">
        {suggestions.map((suggestion, index) => (
          <div 
            key={index}
            className={`bg-gradient-to-r ${suggestion.bgColor} rounded-lg p-4 border ${suggestion.borderColor}`}
            data-testid={`ai-suggestion-${index}`}
          >
            <div className="flex items-start space-x-3">
              <i className={`${suggestion.icon} ${suggestion.iconColor} mt-1`}></i>
              <div>
                <h4 className="font-semibold text-foreground">{suggestion.title}</h4>
                <p className="text-sm text-muted-foreground mt-1">{suggestion.description}</p>
              </div>
            </div>
          </div>
        ))}
        
        {suggestions.length === 0 && (
          <div className="text-center py-8">
            <i className="fas fa-robot text-4xl text-muted-foreground mb-4"></i>
            <h4 className="text-lg font-semibold text-foreground mb-2">AI Learning</h4>
            <p className="text-muted-foreground">
              Your AI assistant is learning your patterns. Check back later for personalized suggestions!
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
