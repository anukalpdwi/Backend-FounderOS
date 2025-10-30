import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bell, Search, Rocket } from 'lucide-react'; // Import Rocket icon
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import ThemeToggle from './ThemeToggle';
import { UserButton } from '@clerk/clerk-react'; // Import UserButton
import { cn } from '@/lib/utils'; // Import cn for utility classes

const TopBar: React.FC = () => {
  const location = useLocation();
  // Removed pathnames and breadcrumb logic as per new design

  return (
    <header className="sticky top-0 z-40 flex items-center justify-between h-16 px-6 bg-white/10 backdrop-blur-lg border-b border-gray-700">
      {/* Logo */}
      <Link to="/" className="flex items-center gap-2 text-2xl font-bold text-white">
        <Rocket className="h-6 w-6 text-fos-blue" />
        FounderOS
      </Link>

      {/* Search Bar (Center) */}
      <div className="relative flex-1 max-w-md mx-auto">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input
          type="text"
          placeholder="Search activities, agents..."
          className="w-full pl-9 bg-white/5 border-gray-600 text-white placeholder:text-gray-400 rounded-lg focus:border-fos-blue focus:ring-1 focus:ring-fos-blue"
        />
      </div>

      {/* Right: Notifications, User, Theme Toggle */}
      <div className="flex items-center space-x-4">
        {/* Notification Bell */}
        <div className="relative">
          <Bell className="h-5 w-5 text-gray-300 hover:text-white cursor-pointer" />
          <Badge variant="destructive" className="absolute -top-1 -right-1 h-4 w-4 flex items-center justify-center p-0 rounded-full text-xs">
            3
          </Badge>
        </div>

        {/* Theme Toggle */}
        <ThemeToggle />

        {/* User Avatar Dropdown (Clerk UserButton) */}
        <UserButton afterSignOutUrl="/sign-in" />
      </div>
    </header>
  );
};

export default TopBar;