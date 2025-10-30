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
        "relative overflow-hidden p-6 text-card-foreground cursor-pointer transition-all duration-300 ease-in-out", // Removed direct gradient, using Card's default bg
        "hover:scale-[1.02] hover:shadow-md" // Refined hover effect
      )}
      onClick={handleClick}
    >
      <div className="absolute inset-0 opacity-10"> {/* Reduced opacity for subtle icon background */}
        <AgentIcon className="h-full w-full object-cover opacity-10" />
      </div>
      <CardHeader className="relative z-10 flex flex-row items-center justify-between space-y-0 pb-2">
        <div className={cn("p-3 rounded-full bg-muted")}> {/* Using muted background for icon */}
          <AgentIcon className="h-6 w-6 text-primary" /> {/* Using primary for icon color */}
        </div>
        <CardTitle className="text-lg font-semibold text-foreground">{agentCard.agent}</CardTitle> {/* Using foreground for text */}
      </CardHeader>
      <CardContent className="relative z-10 mt-4 space-y-3">
        <h3 className="text-xl font-bold text-foreground">{agentCard.title}</h3> {/* Using foreground for text */}
        <p className="text-sm text-muted-foreground">{agentCard.description}</p> {/* Using muted-foreground for description */}
        <p className="text-xs text-muted-foreground">
          <span className="font-medium">Last activity:</span> {agentCard.lastActivity} • {formatDistanceToNow(agentCard.lastActivityTime, { addSuffix: true })}
        </p>
        <Button
          variant="secondary"
          className="w-full mt-4 bg-secondary text-secondary-foreground hover:bg-secondary/80 rounded-lg flex items-center justify-center gap-2" // Using secondary button
          onClick={handleClick}
        >
          {agentCard.buttonText} <ChevronRight className="h-4 w-4" />
        </Button>
      </CardContent>
    </Card>
  );
};

export default AgentCard;