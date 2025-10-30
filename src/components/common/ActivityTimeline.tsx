import React from 'react';
import { Activity } from '@/types';
import ActivityItem from '../dashboard/ActivityItem';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useAppStore } from '@/lib/store';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { format, isToday, isThisWeek, isYesterday, isPast, subDays } from 'date-fns';
import { CheckCircle, Clock, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ActivityTimelineProps {
  activities: Activity[];
  filterAgent?: string;
  filterTime?: string;
  onActivityClick?: (activity: Activity) => void;
}

const ActivityTimeline: React.FC<ActivityTimelineProps> = ({
  activities,
  filterAgent: propFilterAgent = 'all',
  filterTime: propFilterTime = 'all',
  onActivityClick,
}) => {
  const { agentActionCards, startActivityRefresh } = useAppStore();
  const [localFilterAgent, setLocalFilterAgent] = React.useState(propFilterAgent);
  const [localFilterTime, setLocalFilterTime] = React.useState(propFilterTime);
  const scrollAreaRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    startActivityRefresh();
    return () => {
      // Cleanup interval on component unmount (handled in store.ts)
    };
  }, [startActivityRefresh]);

  const filteredActivities = React.useMemo(() => {
    let tempActivities = activities;

    if (localFilterAgent !== 'all') {
      tempActivities = tempActivities.filter(activity => activity.agent === localFilterAgent);
    }

    if (localFilterTime !== 'all') {
      const now = new Date();
      tempActivities = tempActivities.filter(activity => {
        if (localFilterTime === 'today') return isToday(activity.timestamp);
        if (localFilterTime === 'yesterday') return isYesterday(activity.timestamp);
        if (localFilterTime === 'this_week') return isThisWeek(activity.timestamp, { weekStartsOn: 1 });
        if (localFilterTime === 'earlier') return isPast(activity.timestamp, { refDate: subDays(now, 7) });
        return true;
      });
    }

    return tempActivities.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }, [activities, localFilterAgent, localFilterTime]);

  const groupedActivities = React.useMemo(() => {
    const groups: { [key: string]: Activity[] } = {
      'Today': [],
      'Yesterday': [],
      'This Week': [],
      'Earlier': [],
    };
    const now = new Date();

    filteredActivities.forEach(activity => {
      if (isToday(activity.timestamp)) {
        groups['Today'].push(activity);
      } else if (isYesterday(activity.timestamp)) {
        groups['Yesterday'].push(activity);
      } else if (isThisWeek(activity.timestamp, { weekStartsOn: 1 })) {
        groups['This Week'].push(activity);
      } else {
        groups['Earlier'].push(activity);
      }
    });

    return groups;
  }, [filteredActivities]);

  const totalTasksToday = activities.filter(activity => isToday(activity.timestamp)).length;
  const totalTasksThisWeek = activities.filter(activity => isThisWeek(activity.timestamp, { weekStartsOn: 1 })).length;
  const successRate = activities.length > 0
    ? ((activities.filter(activity => activity.status === 'success').length / activities.length) * 100).toFixed(0)
    : 0;

  return (
    <Card className="text-card-foreground h-full flex flex-col max-h-[800px]"> {/* Removed direct bg, border, shadow, text-white */}
      <CardHeader className="flex flex-row items-center justify-between p-4 border-b border-border"> {/* Updated border */}
        <CardTitle className="text-xl font-semibold flex items-center gap-2 text-foreground"> {/* Updated text color */}
          Recent Activity <span className="text-muted-foreground">📋</span> {/* Updated text color */}
        </CardTitle>
        <div className="flex items-center space-x-2">
          <Select value={localFilterAgent} onValueChange={setLocalFilterAgent}>
            <SelectTrigger className="w-[140px]"> {/* Removed direct bg, border, text-white */}
              <SelectValue placeholder="All Agents" />
            </SelectTrigger>
            <SelectContent> {/* Removed direct bg, border, text-white */}
              <SelectItem value="all">All Agents</SelectItem>
              {agentActionCards.map(card => (
                <SelectItem key={card.agent} value={card.agent}>{card.agent}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={localFilterTime} onValueChange={setLocalFilterTime}>
            <SelectTrigger className="w-[140px]"> {/* Removed direct bg, border, text-white */}
              <SelectValue placeholder="All Time" />
            </SelectTrigger>
            <SelectContent> {/* Removed direct bg, border, text-white */}
              <SelectItem value="all">All Time</SelectItem>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="yesterday">Yesterday</SelectItem>
              <SelectItem value="this_week">This Week</SelectItem>
              <SelectItem value="earlier">Earlier</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent className="flex-1 p-0 flex flex-col">
        {/* Activity Statistics */}
        <div className="grid grid-cols-3 gap-4 p-4 border-b border-border"> {/* Updated border */}
          <div className="flex flex-col items-center">
            <span className="text-2xl font-bold text-primary">{totalTasksToday}</span> {/* Using primary for accent */}
            <span className="text-sm text-muted-foreground">Tasks Today</span> {/* Updated text color */}
          </div>
          <div className="flex flex-col items-center">
            <span className="text-2xl font-bold text-fos-green">{totalTasksThisWeek}</span>
            <span className="text-sm text-muted-foreground">Tasks This Week</span> {/* Updated text color */}
          </div>
          <div className="flex flex-col items-center">
            <span className="text-2xl font-bold text-fos-yellow">{successRate}%</span>
            <span className="text-sm text-muted-foreground">Success Rate</span> {/* Updated text color */}
          </div>
        </div>

        <ScrollArea className="flex-1 px-6 py-4 custom-scrollbar" ref={scrollAreaRef}>
          {filteredActivities.length === 0 ? (
            <div className="flex items-center justify-center h-full text-muted-foreground"> {/* Updated text color */}
              No activities found for the selected filters.
            </div>
          ) : (
            <div className="relative pl-2">
              {Object.entries(groupedActivities).map(([groupName, groupActivities]) => (
                groupActivities.length > 0 && (
                  <div key={groupName} className="mb-6">
                    <h3 className="text-lg font-semibold text-foreground mb-3 sticky top-0 bg-background z-10 py-2"> {/* Updated text and background color */}
                      {groupName}
                    </h3>
                    {groupActivities.map((activity) => (
                      <ActivityItem key={activity.id} activity={activity} onActionClick={onActivityClick} />
                    ))}
                  </div>
                )
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
};

export default ActivityTimeline;