import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";

export default function ProgressVisualization() {
  const { data: taskStats } = useQuery({
    queryKey: ["/api/tasks/stats"],
  });

  const { data: wellnessStats } = useQuery({
    queryKey: ["/api/wellness/stats", 7], // Last 7 days
  });

  // Generate mock weekly data for visualization
  const generateWeeklyData = () => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const data = days.map((day, index) => {
      // Use real data if available, otherwise generate mock data
      const baseScore = 60 + Math.random() * 40; // Random score between 60-100
      const height = Math.max(20, Math.min(96, (baseScore / 100) * 96)); // Convert to pixel height
      
      let color = "bg-muted";
      if (index < 5) { // Weekdays have better progress
        if (baseScore > 80) color = "bg-secondary";
        else if (baseScore > 60) color = "bg-primary";
        else color = "bg-accent";
      }
      
      return { day, score: Math.round(baseScore), height, color };
    });
    
    return data;
  };

  const weeklyData = generateWeeklyData();

  // Mock achievements - in a real app, these would come from the API
  const achievements = [
    {
      id: 1,
      name: "Task Master",
      icon: "fas fa-trophy",
      color: "from-yellow-400/20 to-orange-400/20",
      borderColor: "border-yellow-300/30",
      iconColor: "text-yellow-600",
      unlocked: (taskStats?.completedTasks || 0) >= 10,
    },
    {
      id: 2,
      name: "Wellness Guru",
      icon: "fas fa-leaf",
      color: "from-green-400/20 to-emerald-400/20",
      borderColor: "border-green-300/30",
      iconColor: "text-green-600",
      unlocked: wellnessStats && wellnessStats.length >= 3,
    },
    {
      id: 3,
      name: "Streak King",
      icon: "fas fa-fire",
      color: "from-red-400/20 to-red-600/20",
      borderColor: "border-red-300/30",
      iconColor: "text-red-600",
      unlocked: false, // Would be calculated based on habit streaks
    },
  ];

  return (
    <Card data-testid="progress-visualization">
      <CardHeader className="border-b border-border">
        <h3 className="text-lg font-semibold text-foreground">Weekly Progress</h3>
      </CardHeader>
      
      <CardContent className="p-6">
        {/* Progress Chart */}
        <div className="relative h-32 bg-gradient-to-r from-primary/5 to-secondary/5 rounded-lg mb-4 overflow-hidden">
          <div className="absolute bottom-0 left-0 w-full flex items-end justify-between px-4 pb-2">
            {weeklyData.map((data, index) => (
              <div key={data.day} className="flex flex-col items-center">
                <div 
                  className={`w-6 ${data.color} rounded-t transition-all duration-500 mb-1`}
                  style={{ height: `${data.height}px` }}
                  data-testid={`chart-bar-${index}`}
                  title={`${data.day}: ${data.score}% productivity`}
                ></div>
                <span className="text-xs text-muted-foreground">{data.day}</span>
              </div>
            ))}
          </div>
        </div>
        
        {/* Achievement Badges */}
        <div className="grid grid-cols-3 gap-3">
          {achievements.map((achievement) => (
            <div 
              key={achievement.id}
              className={`text-center p-3 rounded-lg border transition-all duration-200 ${
                achievement.unlocked 
                  ? `bg-gradient-to-br ${achievement.color} ${achievement.borderColor} hover:scale-105`
                  : "bg-muted/50 border-border"
              }`}
              data-testid={`achievement-${achievement.id}`}
            >
              <i className={`${achievement.icon} text-lg mb-1 ${
                achievement.unlocked ? achievement.iconColor : "text-muted-foreground"
              }`}></i>
              <p className={`text-xs font-medium ${
                achievement.unlocked ? "text-foreground" : "text-muted-foreground"
              }`}>
                {achievement.name}
              </p>
              {achievement.unlocked && (
                <div className="absolute -top-1 -right-1 w-2 h-2 bg-secondary rounded-full animate-pulse"></div>
              )}
            </div>
          ))}
        </div>

        {/* Progress Summary */}
        <div className="mt-4 pt-4 border-t border-border">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="text-center">
              <p className="text-2xl font-bold text-foreground">
                {taskStats?.completedTasks || 0}
              </p>
              <p className="text-muted-foreground">Tasks Completed</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-foreground">
                {achievements.filter(a => a.unlocked).length}
              </p>
              <p className="text-muted-foreground">Achievements</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
