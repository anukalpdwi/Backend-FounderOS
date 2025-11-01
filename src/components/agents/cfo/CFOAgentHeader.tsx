import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, DollarSign, TrendingUp, Wallet } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '@/lib/store';
import { formatDistanceToNow } from 'date-fns';

interface CFOAgentHeaderProps {
  currentBalance: string;
  monthlyBurnRate: string;
  mrrGrowth: number;
  agentStatus: { status: 'active' | 'idle' | 'running_campaign'; lastAction: string; lastActionTime: Date; };
}

const CFOAgentHeader: React.FC<CFOAgentHeaderProps> = ({
  currentBalance,
  monthlyBurnRate,
  mrrGrowth,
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
          CFO Agent <DollarSign className="h-8 w-8 text-fos-green" />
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
            <p className="text-2xl font-bold text-fos-green">${currentBalance}</p>
            <p className="text-sm text-gray-300">Current Balance</p>
          </CardContent>
        </Card>
        <Card className="bg-white/5 border border-gray-700 text-white">
          <CardContent className="p-4">
            <p className="text-2xl font-bold text-fos-red">${monthlyBurnRate}</p>
            <p className="text-sm text-gray-300">Monthly Burn Rate</p>
          </CardContent>
        </Card>
        <Card className="bg-white/5 border border-gray-700 text-white">
          <CardContent className="p-4">
            <p className="text-2xl font-bold text-fos-blue">{mrrGrowth}%</p>
            <p className="text-sm text-gray-300">MRR Growth</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CFOAgentHeader;