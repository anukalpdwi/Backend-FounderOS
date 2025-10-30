import { Home, Settings, LucideIcon } from 'lucide-react';

// Define a type for a navigation item
export interface NavItem {
  name: string;
  path: string;
  icon: LucideIcon;
  isAgent?: boolean; // Optional: indicates if this is an agent-specific route
}

// Define the base navigation structure
export const sidebarNav: NavItem[] = [
  { name: "Dashboard", path: "/", icon: Home },
  // Agent-specific routes will be dynamically inserted here by the Sidebar component
  { name: "Settings", path: "/settings", icon: Settings },
];