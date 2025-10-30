import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Briefcase, DollarSign, Home, Megaphone, Settings, Target, Users } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useAppStore } from '@/lib/store';
import { AgentStatus } from '@/types';
import { useUser } from '@clerk/clerk-react'; // Import useUser from Clerk

// Map icon_name string to LucideIcon component
const iconMap: { [key: string]: React.ElementType } = {
  Briefcase, DollarSign, Home, Megaphone, Target, Users, Settings
};

const Sidebar: React.FC = () => {
  const location = useLocation();
  const { sidebarOpen, agentStatuses } = useAppStore();
  const { user } = useUser(); // Get user data from Clerk

  // Combine static nav items with dynamic agent statuses
  const navItems: (Omit<AgentStatus, 'icon'> & { icon: React.ElementType, path: string })[] = [
    { name: "Dashboard", icon: Home, path: "/" },
    ...agentStatuses.map(agent => ({
      name: agent.name,
      icon: iconMap[agent.icon_name] || Briefcase, // Use mapped icon, fallback to Briefcase
      path: `/${agent.name.toLowerCase().replace(/\s/g, '')}`, // e.g., /ceoagent
      status: agent.status,
    })),
    { name: "Settings", icon: Settings, path: "/settings" },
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
        <img src="/placeholder.svg" alt="FounderOS Logo" className="h-8 w-8" />
        <h1 className="text-2xl font-bold text-white">FounderOS</h1>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-2">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const StatusIcon = item.icon;
          let statusColor = '';
          if (item.status === 'active') statusColor = 'bg-fos-green';
          if (item.status === 'idle') statusColor = 'bg-fos-yellow';
          if (item.status === 'error') statusColor = 'bg-fos-red';

          return (
            <Link
              key={item.name}
              to={item.path}
              className={cn(
                "flex items-center gap-3 p-3 rounded-lg text-gray-300 hover:bg-white/20 transition-colors relative",
                isActive && "bg-gradient-to-r from-fos-blue/50 to-transparent text-white shadow-glow-blue"
              )}
            >
              <StatusIcon className="h-5 w-5" />
              <span className="font-medium">{item.name}</span>
              {item.status && (
                <span className={cn("h-2 w-2 rounded-full absolute right-3", statusColor)}></span>
              )}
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