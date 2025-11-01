import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, Rocket, DollarSign, TrendingUp, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';

interface CEOAgentHeaderProps {
  runway: string;
  mrr: string;
  growthScore: string;
  agentStatus: { status: 'active' | 'idle' | 'generating_report'; lastAction: string; lastActionTime: Date; };
}

const CEOAgentHeader: React.FC<CEOAgentHeaderProps> = ({
  runway,
  mrr,
  growthScore,
  agentStatus,
}) => {
  const navigate = useNavigate();

  return (
    <div className="mb-8">
      <div className="flex items-center gap-4 mb-4">
        <button onClick={() => navigate('/')} className="text-gray-400 hover:text-white transition-colors">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white flex items-center gap-2">
          CEO Agent <Rocket className="h-8 w-8 text-fos-blue" />
        </h1>
      </div>
      <div className="flex items-center gap-2 text-gray-300 text-sm mb-4">
        <span className="h-2.5 w-2.5 rounded-full bg-fos-green animate-pulse"></span>
        <span>{agentStatus.status.replace(/_/g, ' ').replace(/\b\w/g, char => char.toUpperCase())}</span>
        <span className="text-gray-500">•</span>
        <span>Last action {formatDistanceToNow(agentStatus.lastActionTime, { addSuffix: true })}</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="bg-white/5 border border-gray-700 text-white">
          <CardContent className="p-4">
            <p className="text-2xl font-bold text-fos-yellow">{runway}</p>
            <p className="text-sm text-gray-300">Runway</p>
          </CardContent>
        </Card>
        <Card className="bg-white/5 border border-gray-700 text-white">
          <CardContent className="p-4">
            <p className="text-2xl font-bold text-fos-green">{mrr}</p>
            <p className="text-sm text-gray-300">MRR</p>
          </CardContent>
        </Card>
        <Card className="bg-white/5 border border-gray-700 text-white">
          <CardContent className="p-4">
            <p className="text-2xl font-bold text-purple-500">{growthScore}</p>
            <p className="text-sm text-gray-300">Growth Score</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CEOAgentHeader;