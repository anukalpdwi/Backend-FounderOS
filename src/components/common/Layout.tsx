import React from 'react';
import { useAppStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import ChatWidget from '../chat/ChatWidget';
import ChatWindow from '../chat/ChatWindow';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { sidebarOpen, chatOpen } = useAppStore();

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-gray-900 to-gray-950 text-white">
      <Sidebar />
      <div
        className={cn(
          "flex-1 flex flex-col transition-all duration-300",
          // On mobile, no left margin. On md+, adjust based on sidebarOpen
          "ml-0 md:ml-[80px] lg:ml-[280px]",
          !sidebarOpen && "lg:ml-[80px]" // Collapsed state for large screens
        )}
      >
        <TopBar />
        <main className="flex-1 p-6 overflow-y-auto custom-scrollbar">
          {children}
        </main>
      </div>
      <ChatWidget />
      {chatOpen && <ChatWindow />}
    </div>
  );
};

export default Layout;