import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";

export default function StatCard() {
  const { data: taskStats } = useQuery({
    queryKey: ["/api/tasks/stats"],
  });

  const { data: wellnessData } = useQuery({
    queryKey: ["/api/wellness", new Date().toISOString().split('T')[0]],
  });

  const stats = [
    {
      title: "Tasks Completed",
      value: taskStats?.completedTasks || 0,
      change: "+3 from yesterday",
      icon: "fas fa-check",
      bgColor: "from-primary to-accent",
      changeColor: "text-secondary",
    },
    {
      title: "Habit Streak",
      value: "7 days",
      change: "Personal best!",
      icon: "fas fa-fire",
      bgColor: "from-secondary to-accent",
      changeColor: "text-secondary",
    },
    {
      title: "Water Intake",
      value: `${wellnessData?.waterIntake || 0}/8 glasses`,
      change: `${8 - (wellnessData?.waterIntake || 0)} more to go`,
      icon: "fas fa-tint",
      bgColor: "from-blue-400 to-blue-600",
      changeColor: "text-muted-foreground",
    },
    {
      title: "Focus Score",
      value: "85%",
      change: "Great focus today!",
      icon: "fas fa-brain",
      bgColor: "from-purple-400 to-purple-600",
      changeColor: "text-secondary",
    },
  ];

  return (
    <>
      {stats.map((stat, index) => (
        <Card 
          key={index} 
          className="p-6 border border-border hover:shadow-lg transition-all duration-200 hover:-translate-y-1"
          data-testid={`stat-card-${stat.title.toLowerCase().replace(/\s+/g, '-')}`}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted-foreground text-sm font-medium">{stat.title}</p>
              <p className="text-2xl font-bold text-foreground mt-1" data-testid={`stat-value-${index}`}>
                {stat.value}
              </p>
              <p className={`text-xs font-medium mt-1 ${stat.changeColor}`}>
                {stat.change}
              </p>
            </div>
            <div className={`w-12 h-12 bg-gradient-to-br ${stat.bgColor} rounded-lg flex items-center justify-center`}>
              <i className={`${stat.icon} text-white`}></i>
            </div>
          </div>
        </Card>
      ))}
    </>
  );
}
