import React from 'react';
import { AgentStatus } from '@/types';
import AgentStatusCard from './AgentStatusCard';
import { useAppStore } from '@/lib/store';

const AgentStatusGrid: React.FC = () => {
  const { agentStatuses } = useAppStore();

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8">
      {agentStatuses.map((agent) => (
        <AgentStatusCard key={agent.name} agent={agent} />
      ))}
    </div>
  );
};

export default AgentStatusGrid;