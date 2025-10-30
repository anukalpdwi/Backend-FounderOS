import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useAppStore } from '@/lib/store';
import { useUser } from '@clerk/clerk-react';
import { Home, Settings, Rocket, X } from 'lucide-react'; // Import X icon for close button

const Sidebar: React.FC = () => {
  const location = useLocation();
  const { sidebarOpen, setSidebarOpen } = useAppStore(); // Get setSidebarOpen
  const { user } = useUser();

  const navItems = [
    { name: "Dashboard", path: "/", icon: Home },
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
          // Mobile styles: hidden by default, slides in
          "w-0 md:w-[80px] lg:w-[280px]", // Default collapsed on md, expanded on lg
          "transform -translate-x-full md:translate-x-0", // Hide on mobile, show on md+
          sidebarOpen && "w-[280px] translate-x-0" // Open state for mobile
        )}
      >
        {/* Close button for mobile */}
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
          <h1 className={cn("text-2xl font-bold text-white", !sidebarOpen && "hidden lg:block")}>FounderOS</h1>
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
                <span className={cn("font-medium", !sidebarOpen && "hidden lg:block")}>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* User Profile & Upgrade */}
        <div className={cn("mt-auto pt-6 border-t border-gray-700", !sidebarOpen && "hidden lg:block")}>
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