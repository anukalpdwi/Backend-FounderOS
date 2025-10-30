import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bell, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import ThemeToggle from './ThemeToggle'; // Import the new ThemeToggle component

const TopBar: React.FC = () => {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter((x) => x);

  return (
    <header className="sticky top-0 z-40 flex items-center justify-between h-16 px-6 bg-white/10 backdrop-blur-lg border-b border-gray-700">
      {/* Breadcrumb */}
      <nav className="flex items-center space-x-2 text-sm">
        <Link to="/" className="text-gray-400 hover:text-white">Home</Link>
        {pathnames.map((name, index) => {
          const routeTo = `/${pathnames.slice(0, index + 1).join('/')}`;
          const isLast = index === pathnames.length - 1;
          const displayName = name.charAt(0).toUpperCase() + name.slice(1).replace(/-/g, ' ');
          return (
            <React.Fragment key={name}>
              <span className="text-gray-500">/</span>
              {isLast ? (
                <span className="text-white font-medium">{displayName}</span>
              ) : (
                <Link to={routeTo} className="text-gray-400 hover:text-white">
                  {displayName}
                </Link>
              )}
            </React.Fragment>
          );
        })}
      </nav>

      {/* Search, Notifications, User, Theme Toggle */}
      <div className="flex items-center space-x-4">
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            type="text"
            placeholder="Global search..."
            className="pl-9 bg-white/5 border-gray-600 text-white placeholder:text-gray-400 rounded-lg focus:border-fos-blue focus:ring-1 focus:ring-fos-blue"
          />
        </div>

        {/* Notification Bell */}
        <div className="relative">
          <Bell className="h-5 w-5 text-gray-300 hover:text-white cursor-pointer" />
          <Badge variant="destructive" className="absolute -top-1 -right-1 h-4 w-4 flex items-center justify-center p-0 rounded-full text-xs">
            3
          </Badge>
        </div>

        {/* Theme Toggle */}
        <ThemeToggle />

        {/* User Avatar Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger className="focus:outline-none">
            <Avatar className="h-8 w-8 cursor-pointer border-2 border-transparent hover:border-fos-blue transition-colors">
              <AvatarImage src="https://github.com/shadcn.png" alt="@shadcn" />
              <AvatarFallback>JD</AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56 bg-gray-800 border-gray-700 text-white rounded-lg shadow-lg">
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-gray-700" />
            <DropdownMenuItem className="hover:bg-gray-700 cursor-pointer">Profile</DropdownMenuItem>
            <DropdownMenuItem className="hover:bg-gray-700 cursor-pointer">Billing</DropdownMenuItem>
            <DropdownMenuItem className="hover:bg-gray-700 cursor-pointer">Settings</DropdownMenuItem>
            <DropdownMenuSeparator className="bg-gray-700" />
            <DropdownMenuItem className="hover:bg-gray-700 cursor-pointer text-red-400">Log out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
};

export default TopBar;