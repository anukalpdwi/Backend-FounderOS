import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useAppStore } from '@/lib/store';
import { useUser } from '@clerk/clerk-react'; // Import useUser from Clerk
import { NavItem } from '@/config/sidebarNav'; // Import NavItem type
import { iconMap } from '@/config/iconMap'; // Import iconMap from new config file
import { Home, Settings, Rocket } from 'lucide-react'; // Import specific icons

const Sidebar: React.FC = () => {
  const location = useLocation();
  const { sidebarOpen } = useAppStore(); // Removed agentStatuses from here
  const { user } = useUser(); // Get user data from Clerk

  // Define static navigation items for the simplified sidebar
  const navItems: NavItem[] = [
    { name: "Dashboard", path: "/", icon: Home },
    { name: "Settings", path: "/settings", icon: Settings },
  ];

  const currentSidebarWidth = sidebarOpen ? 'w-[280px]' : 'w-[80px]'; 

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 h-full bg-white/10 backdrop-blur-lg border-r border-gray-700 p-6 flex flex-col transition-all duration-300 z-50",
        currentSidebarWidth
      )}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 mb-10">
        <Rocket className="h-8 w-8 text-fos-blue" />
        <h1 className="text-2xl font-bold text-white">FounderOS</h1>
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
            >
              <ItemIcon className="h-5 w-5" />
              <span className="font-medium">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* User Profile & Upgrade */}
      <div className="mt-auto pt-6 border-t border-gray-700">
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
  );
};

export default Sidebar;