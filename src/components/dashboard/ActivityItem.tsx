import React from 'react';
import { Activity } from '@/types';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { ChevronDown, ChevronUp, CheckCircle, Clock, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom'; // For navigation on action click

interface ActivityItemProps {
  activity: Activity;
  onActionClick?: (activity: Activity) => void;
}

const ActivityItem: React.FC<ActivityItemProps> = ({ activity, onActionClick }) => {
  const [isExpanded, setIsExpanded] = React.useState(false);
  const navigate = useNavigate();

  const StatusIcon = activity.status === 'success' ? CheckCircle : activity.status === 'pending' ? Clock : XCircle;
  const statusColorClass = activity.status === 'success' ? 'text-fos-green' : activity.status === 'pending' ? 'text-fos-yellow' : 'text-fos-red';
  const statusBadgeClass = activity.status === 'success' ? 'bg-fos-green/20 text-fos-green' : activity.status === 'pending' ? 'bg-fos-yellow/20 text-fos-yellow' : 'bg-fos-red/20 text-fos-red';

  const AgentIcon = activity.agentIcon;

  const handleQuickAction = () => {
    if (onActionClick) {
      onActionClick(activity);
    } else {
      // Default navigation based on actionType
      switch (activity.actionType) {
        case 'post': navigate('/cmoagent'); break;
        case 'lead_gen': navigate('/salesagent'); break;
        case 'email': navigate('/salesagent'); break;
        case 'job_post': navigate('/hragent'); break;
        case 'meeting': navigate('/ceoagent'); break;
        case 'design': navigate('/cmoagent'); break; // Creative agent actions might live under CMO
        case 'finance': navigate('/cfoagent'); break;
        default: console.log('No specific action for this activity type.');
      }
    }
  };

  const getActionButtonText = (actionType: Activity['actionType']) => {
    switch (actionType) {
      case 'post': return 'View Post';
      case 'lead_gen': return 'View Leads';
      case 'email': return 'View Campaign';
      case 'job_post': return 'Review Candidates';
      case 'meeting': return 'View Calendar';
      case 'design': return 'View Designs';
      case 'finance': return 'View Finances';
      default: return 'View Details';
    }
  };

  return (
    <div className="flex items-start space-x-4 group animate-slide-in-from-top"> {/* Apply animation class here */}
      <div className="flex flex-col items-center pt-1">
        <div className={cn("h-3 w-3 rounded-full", activity.agentColor)}></div>
        <div className="w-0.5 h-full bg-border my-1 group-last:h-0"></div> {/* Updated border color */}
      </div>
      <div className="flex-1 bg-card border border-border rounded-lg p-4 mb-4 transition-all duration-200 hover:border-primary hover:shadow-md"> {/* Updated styling */}
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className={cn("p-1 rounded-full", activity.agentColor)}>
              <AgentIcon className="h-4 w-4 text-white" />
            </div>
            <p className="text-foreground font-medium">{activity.agent}</p> {/* Updated text color */}
          </div>
          <span className="text-xs text-muted-foreground"> {/* Updated text color */}
            {formatDistanceToNow(activity.timestamp, { addSuffix: true })}
          </span>
        </div>
        <p className="text-foreground text-base mt-2">{activity.action}</p> {/* Updated text color */}
        {activity.details && (
          <div className="mt-2">
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="flex items-center text-sm text-primary hover:underline focus:outline-none" // Using primary for link
            >
              {isExpanded ? 'Show Less' : 'Show More'} Details
              {isExpanded ? <ChevronUp className="ml-1 h-4 w-4" /> : <ChevronDown className="ml-1 h-4 w-4" />}
            </button>
            {isExpanded && (
              <p className="text-sm text-muted-foreground mt-2">{activity.details}</p> {/* Updated text color */}
            )}
          </div>
        )}
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-border"> {/* Updated border */}
          <Badge
            className={cn(
              "text-xs font-normal flex items-center gap-1",
              statusBadgeClass
            )}
          >
            <StatusIcon className={cn("h-3 w-3", statusColorClass)} />
            {activity.status.charAt(0).toUpperCase() + activity.status.slice(1)}
          </Badge>
          <Button
            variant="ghost"
            size="sm"
            className="text-primary hover:bg-accent hover:text-accent-foreground" // Using primary for ghost button
            onClick={handleQuickAction}
          >
            {getActionButtonText(activity.actionType)}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ActivityItem;