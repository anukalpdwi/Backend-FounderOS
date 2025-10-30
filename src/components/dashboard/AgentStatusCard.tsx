import React from 'react';
import { AgentStatus } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface AgentStatusCardProps {
  agent: AgentStatus;
}

const AgentStatusCard: React.FC<AgentStatusCardProps> = ({ agent }) => {
  let statusColorClass = '';
  let statusText = '';
  let textColorClass = ''; // New: for text color based on status

  switch (agent.status) {
    case 'active':
      statusColorClass = 'bg-fos-green';
      statusText = 'Active';
      textColorClass = 'text-fos-green';
      break;
    case 'idle':
      statusColorClass = 'bg-fos-yellow';
      statusText = 'Idle';
      textColorClass = 'text-fos-yellow';
      break;
    case 'error':
      statusColorClass = 'bg-fos-red';
      statusText = 'Error';
      textColorClass = 'text-fos-red';
      break;
  }

  const IconComponent = agent.icon;

  return (
    <Card className={cn("text-card-foreground")}> {/* Removed direct bg, border, shadow, text-white */}
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div className="flex items-center space-x-3">
          <div className={cn("p-3 rounded-full", statusColorClass)}>
            <IconComponent className="h-6 w-6 text-white" />
          </div>
          <CardTitle className="text-lg font-semibold text-foreground">{agent.name}</CardTitle> {/* Using foreground */}
        </div>
        <div className="flex items-center gap-2">
          <span className={cn("h-2.5 w-2.5 rounded-full", statusColorClass)}></span>
          <span className={cn("text-sm", textColorClass)}>{statusText}</span> {/* Using textColorClass */}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground"> {/* Using muted-foreground */}
          <span className="font-medium text-foreground">Last Action:</span> {agent.lastAction} {/* Using foreground */}
        </p>
        <p className="text-xs text-muted-foreground">{agent.lastActionTime}</p> {/* Using muted-foreground */}
        <p className="text-sm text-muted-foreground"> {/* Using muted-foreground */}
          <span className="font-medium text-foreground">Tasks Today:</span> {agent.tasksToday} tasks {/* Using foreground */}
        </p>
        <Button variant="outline" className="w-full mt-4"> {/* Using default outline button */}
          View Details
        </Button>
      </CardContent>
    </Card>
  );
};

export default AgentStatusCard;