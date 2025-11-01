"use client";

import React from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Bell, CheckCircle, XCircle, Info, Trash2 } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { showSuccess, showError } from '@/utils/toast';

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  timestamp: Date;
}

const mockNotifications: Notification[] = [
  {
    id: 'notif-1',
    title: 'New Leads Generated!',
    message: 'Your Sales Agent found 20 new prospects in the SaaS industry.',
    type: 'success',
    read: false,
    timestamp: new Date(Date.now() - 1000 * 60 * 5), // 5 minutes ago
  },
  {
    id: 'notif-2',
    title: 'CMO Campaign Scheduled',
    message: 'Social media campaign "Winter Launch" is scheduled for tomorrow.',
    type: 'info',
    read: false,
    timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
  },
  {
    id: 'notif-3',
    title: 'CFO Report Failed',
    message: 'Financial report generation encountered an error. Please check the CFO Agent dashboard.',
    type: 'error',
    read: true,
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
  },
  {
    id: 'notif-4',
    title: 'New Job Application',
    message: 'Candidate John Doe applied for the Senior Software Engineer position.',
    type: 'info',
    read: false,
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5), // 5 hours ago
  },
  {
    id: 'notif-5',
    title: 'Runway Alert',
    message: 'Your projected cash runway is now below 9 months. Review financials urgently.',
    type: 'warning',
    read: true,
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
  },
];

const NotificationPanel: React.FC = () => {
  const { isNotificationPanelOpen, setNotificationPanelOpen } = useAppStore();
  const [notifications, setNotifications] = React.useState<Notification[]>(mockNotifications);

  const handleMarkAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(notif => (notif.id === id ? { ...notif, read: true } : notif))
    );
    showSuccess("Notification marked as read.");
  };

  const handleClearAll = () => {
    setNotifications([]);
    showSuccess("All notifications cleared.");
  };

  const getIconAndColor = (type: Notification['type']) => {
    switch (type) {
      case 'success': return { icon: CheckCircle, color: 'text-fos-green' };
      case 'warning': return { icon: Info, color: 'text-fos-yellow' };
      case 'error': return { icon: XCircle, color: 'text-fos-red' };
      case 'info': return { icon: Bell, color: 'text-fos-blue' };
      default: return { icon: Bell, color: 'text-gray-400' };
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <Sheet open={isNotificationPanelOpen} onOpenChange={setNotificationPanelOpen}>
      <SheetContent className="w-full sm:w-[400px] bg-white/10 backdrop-blur-lg border-l border-gray-700 text-white flex flex-col">
        <SheetHeader className="pb-4 border-b border-gray-700">
          <SheetTitle className="text-2xl font-bold flex items-center gap-2">
            <Bell className="h-6 w-6 text-gray-300" /> Notifications
            {unreadCount > 0 && (
              <span className="ml-2 px-2 py-1 text-xs font-semibold bg-red-500 text-white rounded-full">
                {unreadCount} New
              </span>
            )}
          </SheetTitle>
          <SheetDescription className="text-gray-300">
            Stay updated with your AI agents' activities.
          </SheetDescription>
        </SheetHeader>

        <div className="flex justify-end mb-4">
          <Button
            variant="ghost"
            size="sm"
            className="text-gray-400 hover:text-white hover:bg-white/10"
            onClick={handleClearAll}
            disabled={notifications.length === 0}
          >
            <Trash2 className="h-4 w-4 mr-2" /> Clear All
          </Button>
        </div>

        <ScrollArea className="flex-1 custom-scrollbar pr-2">
          <div className="space-y-4">
            {notifications.length === 0 ? (
              <p className="text-gray-400 text-center py-8">No new notifications.</p>
            ) : (
              notifications.map(notif => {
                const { icon: NotifIcon, color: notifColor } = getIconAndColor(notif.type);
                return (
                  <div
                    key={notif.id}
                    className={cn(
                      "p-4 rounded-lg border transition-all duration-200",
                      notif.read ? "bg-white/5 border-gray-700" : "bg-white/10 border-fos-blue/50 shadow-glow-blue/20"
                    )}
                  >
                    <div className="flex items-start space-x-3">
                      <NotifIcon className={cn("h-5 w-5 flex-shrink-0 mt-1", notifColor)} />
                      <div className="flex-1">
                        <h3 className={cn("font-semibold", notif.read ? "text-gray-200" : "text-white")}>
                          {notif.title}
                        </h3>
                        <p className="text-sm text-gray-300 mt-1">{notif.message}</p>
                        <p className="text-xs text-gray-400 mt-2">
                          {formatDistanceToNow(notif.timestamp, { addSuffix: true })}
                        </p>
                        {!notif.read && (
                          <Button
                            variant="link"
                            size="sm"
                            className="p-0 h-auto text-xs text-fos-blue hover:text-blue-400 mt-2"
                            onClick={() => handleMarkAsRead(notif.id)}
                          >
                            Mark as Read
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
};

export default NotificationPanel;