import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bell, Search, Rocket, Menu } from 'lucide-react'; // Import Menu icon
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import ThemeToggle from './ThemeToggle';
import { UserButton } from '@clerk/clerk-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button'; // Import Button
import { useAppStore } from '@/lib/store'; // Import useAppStore

const TopBar: React.FC = () => {
  const location = useLocation();
  const { setSidebarOpen } = useAppStore(); // Get setSidebarOpen

  return (
    <header className="sticky top-0 z-40 flex items-center justify-between h-16 px-4 md:px-6 bg-background border-b border-border"> {/* Updated background and border */}
      {/* Mobile/Desktop Menu Toggle */}
      <Button
        variant="ghost"
        size="icon"
        className="text-muted-foreground hover:text-foreground hover:bg-accent mr-2" // Updated colors
        onClick={() => setSidebarOpen(true)}
        aria-label="Open sidebar"
      >
        <Menu className="h-5 w-5" />
      </Button>

      {/* Logo */}
      <Link to="/" className="flex items-center gap-2 text-xl md:text-2xl font-bold text-foreground"> {/* Updated text color */}
        <Rocket className="h-6 w-6 text-fos-blue" />
        <span className="hidden sm:inline">FounderOS</span>
      </Link>

      {/* Search Bar (Center) */}
      <div className="relative flex-1 max-w-xs sm:max-w-md mx-auto px-2 sm:px-0">
        <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /> {/* Updated text color */}
        <Input
          type="text"
          placeholder="Search activities, agents..."
          className="w-full pl-9 bg-input border-input text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-1 focus:ring-primary" // Updated colors
        />
      </div>

      {/* Right: Notifications, User, Theme Toggle */}
      <div className="flex items-center space-x-2 sm:space-x-4">
        {/* Notification Bell */}
        <div className="relative">
          <Bell className="h-5 w-5 text-muted-foreground hover:text-foreground cursor-pointer" /> {/* Updated text color */}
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