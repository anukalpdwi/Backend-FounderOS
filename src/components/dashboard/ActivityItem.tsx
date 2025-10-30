import React from 'react';
import { Activity } from '@/types';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface ActivityItemProps {
  activity: Activity;
}

const ActivityItem: React.FC<ActivityItemProps> = ({ activity }) => {
  const [isExpanded, setIsExpanded] = React.useState(false);

  let statusColorClass = '';
  switch (activity.status) {
    case 'success':
      statusColorClass = 'bg-fos-green';
      break;
    case 'pending':
      statusColorClass = 'bg-fos-yellow';
      break;
    case 'failed':
      statusColorClass = 'bg-fos-red';
      break;
  }

  return (
    <div className="flex items-start space-x-4">
      <div className="flex flex-col items-center">
        <div className={cn("h-3 w-3 rounded-full", statusColorClass)}></div>
        <div className="w-0.5 h-full bg-gray-700 my-1"></div>
      </div>
      <div className="flex-1 bg-white/5 backdrop-blur-lg border border-gray-700 rounded-lg p-4 mb-4">
        <div className="flex justify-between items-center">
          <p className="text-gray-200 font-medium">{activity.action}</p>
          <span className="text-xs text-gray-400">
            {formatDistanceToNow(activity.timestamp, { addSuffix: true })}
          </span>
        </div>
        <div className="flex items-center space-x-2 mt-2">
          <Badge
            className={cn(
              "text-xs font-normal",
              activity.status === 'success' && 'bg-fos-green/20 text-fos-green',
              activity.status === 'pending' && 'bg-fos-yellow/20 text-fos-yellow',
              activity.status === 'failed' && 'bg-fos-red/20 text-fos-red'
            )}
          >
            {activity.status.charAt(0).toUpperCase() + activity.status.slice(1)}
          </Badge>
          <span className="text-sm text-gray-400">by {activity.agent}</span>
        </div>
        {activity.details && (
          <div className="mt-2">
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="flex items-center text-sm text-fos-blue hover:underline focus:outline-none"
            >
              {isExpanded ? 'Show Less' : 'Show More'} Details
              {isExpanded ? <ChevronUp className="ml-1 h-4 w-4" /> : <ChevronDown className="ml-1 h-4 w-4" />}
            </button>
            {isExpanded && (
              <p className="text-sm text-gray-300 mt-2">{activity.details}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ActivityItem;