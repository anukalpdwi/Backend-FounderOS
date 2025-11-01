import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, Target } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '@/lib/store';
import { formatDistanceToNow } from 'date-fns';

interface SalesHeaderProps {
  leadsToday: number;
  meetingsThisWeek: number;
  responseRate: number;
  agentStatus: { status: 'active' | 'idle' | 'running_campaign'; lastAction: string; lastActionTime: Date; };
}

const SalesHeader: React.FC<SalesHeaderProps> = ({ leadsToday, meetingsThisWeek, responseRate, agentStatus }) => {
  const navigate = useNavigate();

  return (
    <div className="mb-8">
      <div className="flex items-center gap-4 mb-4">
        <button onClick={() => navigate('/')} className="text-gray-400 hover:text-white transition-colors">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white flex items-center gap-2">
          Sales Agent <Target className="h-8 w-8 text-fos-blue" />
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
            <p className="text-2xl font-bold text-fos-blue">{leadsToday}</p>
            <p className="text-sm text-gray-300">Leads Today</p>
          </CardContent>
        </Card>
        <Card className="bg-white/5 border border-gray-700 text-white">
          <CardContent className="p-4">
            <p className="text-2xl font-bold text-fos-green">{meetingsThisWeek}</p>
            <p className="text-sm text-gray-300">Meetings Booked This Week</p>
          </CardContent>
        </Card>
        <Card className="bg-white/5 border border-gray-700 text-white">
          <CardContent className="p-4">
            <p className="text-2xl font-bold text-fos-yellow">{responseRate}%</p>
            <p className="text-sm text-gray-300">Response Rate</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SalesHeader;