import React from 'react';
import { AgentStatus } from '@/types';
import AgentStatusCard from './AgentStatusCard';
import { mockAgentStatuses } from '@/config/mockData'; // Using mock data for now

const AgentStatusGrid: React.FC = () => {
  // In a real app, this would come from a Zustand store or API hook
  const agentStatuses: AgentStatus[] = mockAgentStatuses;

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8">
      {agentStatuses.map((agent) => (
        <AgentStatusCard key={agent.name} agent={agent} />
      ))}
    </div>
  );
};

export default AgentStatusGrid;