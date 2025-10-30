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
    <Card className={cn("bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white", shadowColorClass)}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div className="flex items-center space-x-3">
          <div className={cn("p-3 rounded-full", statusColorClass)}>
            <IconComponent className="h-6 w-6 text-white" />
          </div>
          <CardTitle className="text-lg font-semibold">{agent.name}</CardTitle>
        </div>
        <div className="flex items-center gap-2">
          <span className={cn("h-2.5 w-2.5 rounded-full", statusColorClass)}></span>
          <span className="text-sm text-gray-300">{statusText}</span>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-gray-300">
          <span className="font-medium">Last Action:</span> {agent.lastAction}
        </p>
        <p className="text-xs text-gray-400">{agent.lastActionTime}</p>
        <p className="text-sm text-gray-300">
          <span className="font-medium">Tasks Today:</span> {agent.tasksToday} tasks
        </p>
        <Button variant="outline" className="w-full mt-4 bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15 hover:text-white rounded-lg">
          View Details
        </Button>
      </CardContent>
    </Card>
  );
};

export default AgentStatusCard;