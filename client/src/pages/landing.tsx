import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5 flex items-center justify-center p-4">
      <div className="max-w-4xl mx-auto text-center space-y-8">
        {/* Hero Section */}
        <div className="space-y-6">
          <div className="flex items-center justify-center space-x-3 mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-primary to-accent rounded-2xl flex items-center justify-center">
              <i className="fas fa-leaf text-primary-foreground text-2xl"></i>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              LifeEase
            </h1>
          </div>
          
          <h2 className="text-2xl md:text-3xl font-semibold text-foreground mb-4">
            Smart Daily Task & Wellness Manager
          </h2>
          
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Seamlessly manage your daily routines, tasks, and personal well-being. 
            Track habits, monitor health, and achieve your goals with AI-powered insights 
            and beautiful progress visualization.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
          <Card className="border-border hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-tasks text-primary-foreground"></i>
              </div>
              <h3 className="font-semibold text-foreground mb-2">Smart Tasks</h3>
              <p className="text-sm text-muted-foreground">
                Intelligent task management with priorities and AI suggestions
              </p>
            </CardContent>
          </Card>

          <Card className="border-border hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-gradient-to-br from-secondary to-accent rounded-lg flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-calendar-check text-secondary-foreground"></i>
              </div>
              <h3 className="font-semibold text-foreground mb-2">Habit Tracking</h3>
              <p className="text-sm text-muted-foreground">
                Build lasting habits with streak tracking and motivational insights
              </p>
            </CardContent>
          </Card>

          <Card className="border-border hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-heartbeat text-white"></i>
              </div>
              <h3 className="font-semibold text-foreground mb-2">Wellness Monitor</h3>
              <p className="text-sm text-muted-foreground">
                Track water intake, steps, sleep, and overall health metrics
              </p>
            </CardContent>
          </Card>

          <Card className="border-border hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-chart-line text-white"></i>
              </div>
              <h3 className="font-semibold text-foreground mb-2">Progress Analytics</h3>
              <p className="text-sm text-muted-foreground">
                Beautiful charts and gamification to keep you motivated
              </p>
            </CardContent>
          </Card>
        </div>

        {/* CTA Section */}
        <div className="mt-12 space-y-4">
          <Button 
            size="lg" 
            className="text-lg px-8 py-6 bg-primary hover:bg-primary/90"
            onClick={() => window.location.href = '/api/login'}
            data-testid="button-login"
          >
            <i className="fas fa-sign-in-alt mr-3"></i>
            Get Started with LifeEase
          </Button>
          
          <p className="text-sm text-muted-foreground">
            Start your journey to better productivity and wellness today
          </p>
        </div>

        {/* Benefits Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16 text-left">
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <i className="fas fa-robot text-accent text-xl"></i>
              <h4 className="font-semibold text-foreground">AI-Powered Insights</h4>
            </div>
            <p className="text-muted-foreground text-sm">
              Get personalized recommendations and smart scheduling suggestions based on your habits and preferences.
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <i className="fas fa-trophy text-yellow-500 text-xl"></i>
              <h4 className="font-semibold text-foreground">Gamification</h4>
            </div>
            <p className="text-muted-foreground text-sm">
              Unlock achievements, build streaks, and stay motivated with our engaging reward system.
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <i className="fas fa-mobile-alt text-secondary text-xl"></i>
              <h4 className="font-semibold text-foreground">Cross-Platform</h4>
            </div>
            <p className="text-muted-foreground text-sm">
              Access your data anywhere with our responsive web application that works on all devices.
            </p>
          </div>
        </div>

        {/* Developer Credit */}
        <div className="mt-16 pt-8 border-t border-border">
          <p className="text-center text-sm text-muted-foreground">
            Developed with ❤️ by <span className="font-semibold text-foreground">Neeraj Singh</span>
          </p>
        </div>
      </div>
    </div>
  );
}
