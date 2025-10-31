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
  let shadowColorClass = '';

  switch (agent.status) {
    case 'active':
      statusColorClass = 'bg-fos-green';
      statusText = 'Active';
      shadowColorClass = 'shadow-glow-green';
      break;
    case 'idle':
      statusColorClass = 'bg-fos-yellow';
      statusText = 'Idle';
      shadowColorClass = 'shadow-glow-yellow';
      break;
    case 'error':
      statusColorClass = 'bg-fos-red';
      statusText = 'Error';
      shadowColorClass = 'shadow-glow-red';
      break;
  }

  const IconComponent = agent.icon;

  return (
    <Card className={cn("bg-card border border-border rounded-xl shadow-md text-card-foreground", shadowColorClass)}> {/* Updated colors and shadow */}
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div className="flex items-center space-x-3">
          <div className={cn("p-3 rounded-full", statusColorClass)}>
            <IconComponent className="h-6 w-6 text-white" />
          </div>
          <CardTitle className="text-lg font-semibold text-foreground">{agent.name}</CardTitle>
        </div>
        <div className="flex items-center gap-2">
          <span className={cn("h-2.5 w-2.5 rounded-full", statusColorClass)}></span>
          <span className="text-sm text-muted-foreground">{statusText}</span>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground">
          <span className="font-medium text-foreground">Last Action:</span> {agent.lastAction}
        </p>
        <p className="text-xs text-muted-foreground">{agent.lastActionTime}</p>
        <p className="text-sm text-muted-foreground">
          <span className="font-medium text-foreground">Tasks Today:</span> {agent.tasksToday} tasks
        </p>
        <Button variant="outline" className="w-full mt-4 bg-background border-border text-foreground hover:bg-accent hover:text-accent-foreground rounded-lg shadow-sm"> {/* Updated colors and shadow */}
          View Details
        </Button>
      </CardContent>
    </Card>
  );
};

export default AgentStatusCard;