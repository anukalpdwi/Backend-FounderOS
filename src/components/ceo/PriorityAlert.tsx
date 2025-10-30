import React from 'react';
import { Priority, Action } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ChevronDown, ChevronUp, XCircle, AlertTriangle, Lightbulb } from 'lucide-react';
import { showSuccess } from '@/utils/toast';

interface PriorityAlertProps {
  priority: Priority;
  onDismiss?: (id: string) => void;
}

const PriorityAlert: React.FC<PriorityAlertProps> = ({ priority, onDismiss }) => {
  const [isExpanded, setIsExpanded] = React.useState(false);

  const getBadgeClass = (level: Priority['level']) => {
    switch (level) {
      case 'urgent': return 'bg-fos-red/20 text-fos-red';
      case 'important': return 'bg-fos-yellow/20 text-fos-yellow';
      case 'opportunity': return 'bg-primary/20 text-primary'; // Using primary for opportunity
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getIcon = (level: Priority['level']) => {
    switch (level) {
      case 'urgent': return <XCircle className="h-5 w-5 text-fos-red" />;
      case 'important': return <AlertTriangle className="h-5 w-5 text-fos-yellow" />;
      case 'opportunity': return <Lightbulb className="h-5 w-5 text-primary" />; // Using primary for opportunity
      default: return null;
    }
  };

  const handleActionClick = (action: Action) => {
    action.onClick();
    showSuccess(`Action "${action.label}" initiated for priority: ${priority.title}`);
  };

  if (priority.isDismissed) return null;

  return (
    <div className="p-4 border border-border rounded-lg bg-muted space-y-2"> {/* Updated styling */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {getIcon(priority.level)}
          <Badge className={cn("text-xs font-normal", getBadgeClass(priority.level))}>
            {priority.level.charAt(0).toUpperCase() + priority.level.slice(1)}
          </Badge>
        </div>
        {priority.actions.length > 0 && (
          <Button variant="ghost" size="sm" onClick={() => setIsExpanded(!isExpanded)} className="text-muted-foreground hover:text-foreground"> {/* Updated colors */}
            {isExpanded ? 'Hide Details' : 'Show Details'}
            {isExpanded ? <ChevronUp className="ml-1 h-4 w-4" /> : <ChevronDown className="ml-1 h-4 w-4" />}
          </Button>
        )}
      </div>
      <p className="font-semibold text-foreground">{priority.title}</p> {/* Updated text color */}
      {isExpanded && (
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">{priority.description}</p> {/* Updated text color */}
          {priority.actions.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
              {priority.actions.map((action, index) => (
                <Button
                  key={index}
                  variant={action.variant || 'default'}
                  className={cn(
                    "w-full rounded-lg",
                    action.variant === 'destructive' ? "bg-destructive hover:bg-destructive/90" :
                    action.variant === 'outline' ? "bg-secondary hover:bg-secondary/80 text-secondary-foreground" : // Using secondary for outline
                    "bg-primary hover:bg-primary/90 text-primary-foreground" // Using primary
                  )}
                  onClick={() => handleActionClick(action)}
                >
                  {action.icon && <action.icon className="h-4 w-4 mr-2" />}
                  {action.label}
                </Button>
              ))}
            </div>
          )}
        </div>
      )}
      {onDismiss && (
        <Button
          variant="ghost"
          size="sm"
          className="w-full text-muted-foreground hover:text-foreground hover:bg-accent mt-2" // Updated colors
          onClick={() => onDismiss(priority.id)}
        >
          Dismiss
        </Button>
      )}
    </div>
  );
};

export default PriorityAlert;