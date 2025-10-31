import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AgentActionCard } from '@/types';

interface AgentCardProps {
  agentCard: AgentActionCard;
}

const AgentCard: React.FC<AgentCardProps> = ({ agentCard }) => {
  const navigate = useNavigate();
  const AgentIcon = agentCard.icon;

  const handleClick = () => {
    navigate(agentCard.path);
  };

  return (
    <Card
      className={cn(
        "relative overflow-hidden bg-gradient-to-br p-6 rounded-xl shadow-lg text-white cursor-pointer transition-all duration-300 ease-in-out",
        agentCard.gradient,
        "hover:scale-[1.02] hover:shadow-2xl"
      )}
      onClick={handleClick}
    >
      <div className="absolute inset-0 opacity-20">
        <AgentIcon className="h-full w-full object-cover opacity-10" />
      </div>
      <CardHeader className="relative z-10 flex flex-row items-center justify-between space-y-0 pb-2">
        <div className={cn("p-3 rounded-full bg-white/20 backdrop-blur-sm")}>
          <AgentIcon className="h-6 w-6 text-white" />
        </div>
        <CardTitle className="text-lg font-semibold text-white">{agentCard.agent}</CardTitle>
      </CardHeader>
      <CardContent className="relative z-10 mt-4 space-y-3">
        <h3 className="text-xl font-bold">{agentCard.title}</h3>
        <p className="text-sm text-gray-200">{agentCard.description}</p>
        <p className="text-xs text-gray-300">
          <span className="font-medium">Last activity:</span> {agentCard.lastActivity} • {formatDistanceToNow(agentCard.lastActivityTime, { addSuffix: true })}
        </p>
        <Button
          variant="secondary"
          className="w-full mt-4 bg-white/20 border border-white/30 text-white hover:bg-white/30 rounded-lg flex items-center justify-center gap-2"
          onClick={handleClick}
        >
          {agentCard.buttonText} <ChevronRight className="h-4 w-4" />
        </Button>
      </CardContent>
    </Card>
  );
};

export default AgentCard;