import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const [location] = useLocation();

  const menuItems = [
    { path: "/", icon: "fas fa-home", label: "Dashboard" },
    { path: "/tasks", icon: "fas fa-tasks", label: "Tasks" },
    { path: "/habits", icon: "fas fa-calendar-check", label: "Habits" },
    { path: "/wellness", icon: "fas fa-heartbeat", label: "Wellness" },
    { path: "/analytics", icon: "fas fa-chart-line", label: "Analytics" },
  ];

  return (
    <aside 
      className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 bg-card border-r border-border transition-transform duration-300 md:relative md:translate-x-0",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}
      data-testid="sidebar"
    >
      <div className="flex flex-col h-full">
        {/* Logo and Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center">
              <i className="fas fa-leaf text-primary-foreground text-sm"></i>
            </div>
            <h1 className="text-xl font-semibold text-foreground">LifeEase</h1>
          </div>
          <button 
            className="md:hidden text-muted-foreground hover:text-foreground"
            onClick={onClose}
            data-testid="button-close-sidebar"
          >
            <i className="fas fa-times"></i>
          </button>
        </div>
        
        {/* Navigation Menu */}
        <nav className="flex-1 p-4 space-y-2">
          {menuItems.map((item) => (
            <Link 
              key={item.path} 
              href={item.path}
              className={cn(
                "flex items-center space-x-3 px-3 py-2 rounded-lg font-medium transition-colors",
                location === item.path
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
              onClick={onClose}
              data-testid={`link-${item.label.toLowerCase()}`}
            >
              <i className={`${item.icon} w-5`}></i>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
        
        {/* User Profile */}
        <div className="p-4 border-t border-border">
          <button 
            className="flex items-center space-x-3 p-2 rounded-lg hover:bg-muted transition-colors cursor-pointer w-full"
            onClick={() => window.location.href = '/api/logout'}
            data-testid="button-logout"
          >
            <div className="w-8 h-8 bg-gradient-to-br from-secondary to-primary rounded-full flex items-center justify-center">
              <i className="fas fa-user text-primary-foreground text-xs"></i>
            </div>
            <div className="flex-1 min-w-0 text-left">
              <p className="text-sm font-medium text-foreground">Account</p>
              <p className="text-xs text-muted-foreground">Sign out</p>
            </div>
            <i className="fas fa-sign-out-alt text-muted-foreground"></i>
          </button>
        </div>
      </div>
    </aside>
  );
}
