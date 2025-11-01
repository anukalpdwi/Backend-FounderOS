import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useAppStore } from '@/lib/store';
import { useUser } from '@clerk/clerk-react';
import { Home, Settings, Rocket, X, LayoutDashboard, Target, Megaphone, DollarSign, Users, Bot } from 'lucide-react'; // Import Bot icon

const Sidebar: React.FC = () => {
  const location = useLocation();
  const { sidebarOpen, setSidebarOpen } = useAppStore();
  const { user } = useUser();

  const navItems = [
    { name: "Dashboard", path: "/", icon: Home },
    { name: "CEO Dashboard", path: "/ceodashboard", icon: LayoutDashboard },
    { name: "CEO Agent", path: "/ceoagent", icon: Bot }, // Re-added CEO Agent link
    { name: "Sales Agent", path: "/salesagent", icon: Target }, // Sales Agent link
    { name: "CMO Agent", path: "/cmoagent", icon: Megaphone }, // CMO Agent link
    { name: "CFO Agent", path: "/cfoagent", icon: DollarSign }, // CFO Agent link
    { name: "HR Agent", path: "/hragent", icon: Users }, // HR Agent link
    { name: "Settings", path: "/settings", icon: Settings },
  ];

  return (
    <>
      {/* Backdrop for mobile sidebar */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 h-full bg-white/10 backdrop-blur-lg border-r border-gray-700 p-6 flex flex-col transition-all duration-300 z-50",
          sidebarOpen ? "w-[280px] translate-x-0" : "w-0 -translate-x-full md:w-[80px] md:translate-x-0"
        )}
      >
        {/* Close button for mobile (or universal close for overlay) */}
        {sidebarOpen && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-4 top-4 md:hidden text-gray-400 hover:text-white hover:bg-white/10"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </Button>
        )}

        {/* Logo */}
        <div className="flex items-center gap-3 mb-10">
          <Rocket className="h-8 w-8 text-fos-blue" />
          <h1 className={cn("text-2xl font-bold text-white", !sidebarOpen && "hidden")}>FounderOS</h1>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-2">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const ItemIcon = item.icon;
            
            return (
              <Link
                key={item.name}
                to={item.path}
                className={cn(
                  "flex items-center gap-3 p-3 rounded-lg text-gray-300 hover:bg-white/20 transition-colors relative",
                  isActive && "bg-gradient-to-r from-fos-blue/50 to-transparent text-white shadow-glow-blue"
                )}
                onClick={() => setSidebarOpen(false)} // Close sidebar on navigation click
              >
                <ItemIcon className="h-5 w-5" />
                <span className={cn("font-medium", !sidebarOpen && "hidden")}>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* User Profile & Upgrade */}
        <div className={cn("mt-auto pt-6 border-t border-gray-700", !sidebarOpen && "hidden")}>
          <div className="flex items-center gap-3 mb-4">
            <Avatar>
              <AvatarImage src={user?.imageUrl || "https://github.com/shadcn.png"} alt={user?.fullName || "User Avatar"} />
              <AvatarFallback>{user?.firstName?.charAt(0) || 'J'}{user?.lastName?.charAt(0) || 'D'}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium text-white">{user?.fullName || "Guest User"}</p>
              <p className="text-sm text-gray-400">{user?.primaryEmailAddress?.emailAddress || "No Email"}</p>
            </div>
          </div>
          <Button className="w-full bg-fos-blue hover:bg-blue-700 text-white rounded-lg shadow-glow-blue">
            Upgrade Plan
          </Button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;