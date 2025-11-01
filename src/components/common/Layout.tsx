import React from 'react';
import { useAppStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { UniversalChat } from '../chat';
import NotificationPanel from './NotificationPanel'; // Import NotificationPanel

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { sidebarOpen } = useAppStore();

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-gray-900 to-gray-950 text-white">
      <Sidebar />
      <div
        className={cn(
          "flex-1 flex flex-col transition-all duration-300",
          sidebarOpen ? "ml-[280px]" : "ml-0 md:ml-[80px]"
        )}
      >
        <TopBar />
        <main className="flex-1 p-6 overflow-y-auto custom-scrollbar">
          {children}
        </main>
      </div>
      <UniversalChat />
      <NotificationPanel /> {/* Render the NotificationPanel here */}
    </div>
  );
};

export default Layout;