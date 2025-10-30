import React from 'react';
import { Activity } from '@/types';
import ActivityItem from './ActivityItem';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useAppStore } from '@/lib/store';

const RecentActivityFeed: React.FC = () => {
  const { activities } = useAppStore();

  return (
    <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white h-[450px] flex flex-col">
      <CardHeader>
        <CardTitle className="text-xl font-semibold">Recent Activity</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 p-0">
        <ScrollArea className="h-full px-6 custom-scrollbar">
          {activities.length === 0 ? (
            <div className="flex items-center justify-center h-full text-gray-400">
              No recent activity.
            </div>
          ) : (
            <div className="relative pl-2">
              {activities.map((activity) => (
                <ActivityItem key={activity.id} activity={activity} />
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
};

export default RecentActivityFeed;