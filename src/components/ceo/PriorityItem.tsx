import React from 'react';
import { PriorityItem as PriorityItemType } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface PriorityItemProps {
  priority: PriorityItemType;
}

const PriorityItem: React.FC<PriorityItemProps> = ({ priority }) => {
  const [isExpanded, setIsExpanded] = React.useState(false);

  const getBadgeClass = (level: PriorityItemType['level']) => {
    switch (level) {
      case 'urgent': return 'bg-fos-red/20 text-fos-red';
      case 'important': return 'bg-fos-yellow/20 text-fos-yellow';
      case 'opportunity': return 'bg-fos-blue/20 text-fos-blue';
      default: return 'bg-gray-500/20 text-gray-300';
    }
  };

  return (
    <div className="p-4 border border-gray-700 rounded-lg bg-white/5 space-y-2">
      <div className="flex items-center justify-between">
        <Badge className={cn("text-xs font-normal", getBadgeClass(priority.level))}>
          {priority.level.charAt(0).toUpperCase() + priority.level.slice(1)}
        </Badge>
        {priority.suggestedActions.length > 0 && (
          <Button variant="ghost" size="sm" onClick={() => setIsExpanded(!isExpanded)} className="text-gray-400 hover:text-white">
            {isExpanded ? 'Hide Actions' : 'Show Actions'}
            {isExpanded ? <ChevronUp className="ml-1 h-4 w-4" /> : <ChevronDown className="ml-1 h-4 w-4" />}
          </Button>
        )}
      </div>
      <p className="font-semibold text-white">{priority.title}</p>
      {isExpanded && priority.suggestedActions.length > 0 && (
        <ul className="list-disc list-inside text-sm text-gray-300 space-y-1 mt-2">
          {priority.suggestedActions.map((action, index) => (
            <li key={index}>{action}</li>
          ))}
        </ul>
      )}
      {priority.buttonText && (
        <Button
          className={cn(
            "w-full mt-3 rounded-lg",
            priority.level === 'urgent' && "bg-fos-red hover:bg-red-700 shadow-glow-red",
            priority.level === 'important' && "bg-fos-yellow hover:bg-yellow-700 shadow-glow-yellow",
            priority.level === 'opportunity' && "bg-fos-blue hover:bg-blue-700 shadow-glow-blue"
          )}
          onClick={priority.buttonAction}
        >
          {priority.buttonText}
        </Button>
      )}
    </div>
  );
};

export default PriorityItem;