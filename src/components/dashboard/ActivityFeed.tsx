import React from 'react';
import { Activity } from '@/types';
import ActivityItem from './ActivityItem';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useAppStore } from '@/lib/store';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { format, isToday, isThisWeek, isPast } from 'date-fns';
import { CheckCircle, Clock, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

const ActivityFeed: React.FC = () => {
  const { activities, agentActionCards, startActivityRefresh } = useAppStore();
  const [filterAgent, setFilterAgent] = React.useState('all');
  const [filterTime, setFilterTime] = React.useState('all');
  const scrollAreaRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    startActivityRefresh(); // Start the activity refresh interval
    return () => {
      // Cleanup interval on component unmount (handled in store.ts)
    };
  }, [startActivityRefresh]);

  const filteredActivities = React.useMemo(() => {
    let tempActivities = activities;

    if (filterAgent !== 'all') {
      tempActivities = tempActivities.filter(activity => activity.agent === filterAgent);
    }

    if (filterTime !== 'all') {
      const now = new Date();
      tempActivities = tempActivities.filter(activity => {
        if (filterTime === 'today') return isToday(activity.timestamp);
        if (filterTime === 'this_week') return isThisWeek(activity.timestamp, { weekStartsOn: 1 }); // Monday as start of week
        if (filterTime === 'past_week') return isPast(activity.timestamp, { refDate: new Date(now.setDate(now.getDate() - 7)) });
        return true;
      });
    }

    return tempActivities.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }, [activities, filterAgent, filterTime]);

  // Calculate activity statistics
  const totalTasksToday = activities.filter(activity => isToday(activity.timestamp)).length;
  const totalTasksThisWeek = activities.filter(activity => isThisWeek(activity.timestamp, { weekStartsOn: 1 })).length;
  const successRate = activities.length > 0
    ? ((activities.filter(activity => activity.status === 'success').length / activities.length) * 100).toFixed(0)
    : 0;

  return (
    <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white h-full flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between p-4 border-b border-gray-700">
        <CardTitle className="text-xl font-semibold flex items-center gap-2">
          Recent Activity <span className="text-gray-400">📋</span>
        </CardTitle>
        <div className="flex items-center space-x-2">
          <Select value={filterAgent} onValueChange={setFilterAgent}>
            <SelectTrigger className="w-[140px] bg-white/5 border-gray-600 text-white">
              <SelectValue placeholder="All Agents" />
            </SelectTrigger>
            <SelectContent className="bg-gray-800 border-gray-700 text-white">
              <SelectItem value="all">All Agents</SelectItem>
              {agentActionCards.map(card => (
                <SelectItem key={card.agent} value={card.agent}>{card.agent}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={filterTime} onValueChange={setFilterTime}>
            <SelectTrigger className="w-[140px] bg-white/5 border-gray-600 text-white">
              <SelectValue placeholder="All Time" />
            </SelectTrigger>
            <SelectContent className="bg-gray-800 border-gray-700 text-white">
              <SelectItem value="all">All Time</SelectItem>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="this_week">This Week</SelectItem>
              <SelectItem value="past_week">Past Week</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent className="flex-1 p-0 flex flex-col">
        {/* Activity Statistics */}
        <div className="grid grid-cols-3 gap-4 p-4 border-b border-gray-700">
          <div className="flex flex-col items-center">
            <span className="text-2xl font-bold text-fos-blue">{totalTasksToday}</span>
            <span className="text-sm text-gray-400">Tasks Today</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-2xl font-bold text-fos-green">{totalTasksThisWeek}</span>
            <span className="text-sm text-gray-400">Tasks This Week</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-2xl font-bold text-fos-yellow">{successRate}%</span>
            <span className="text-sm text-gray-400">Success Rate</span>
          </div>
        </div>

        <ScrollArea className="flex-1 px-6 py-4 custom-scrollbar" ref={scrollAreaRef}>
          {filteredActivities.length === 0 ? (
            <div className="flex items-center justify-center h-full text-gray-400">
              No activities found for the selected filters.
            </div>
          ) : (
            <div className="relative pl-2">
              {filteredActivities.map((activity) => (
                <ActivityItem key={activity.id} activity={activity} />
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
};

export default ActivityFeed;