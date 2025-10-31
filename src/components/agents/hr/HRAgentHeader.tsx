import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, Users, Briefcase, FileText, UserCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '@/lib/store';
import { formatDistanceToNow } from 'date-fns';

const HRAgentHeader: React.FC = () => {
  const navigate = useNavigate();
  const { jobPostings, applications, salesAgentStatus } = useAppStore(); // Reusing salesAgentStatus for generic agent status for now

  // Calculate quick stats
  const openPositions = jobPostings.filter(j => j.status === 'open').length;
  const newApplications = applications.filter(a => a.status === 'new').length;
  const interviewsScheduled = applications.filter(a => a.status === 'interview').length;

  return (
    <div className="mb-8">
      <div className="flex items-center gap-4 mb-4">
        <button onClick={() => navigate('/')} className="text-gray-400 hover:text-white transition-colors">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white flex items-center gap-2">
          HR Agent <Users className="h-8 w-8 text-orange-500" />
        </h1>
      </div>
      <div className="flex items-center gap-2 text-gray-300 text-sm mb-4">
        <span className="h-2.5 w-2.5 rounded-full bg-fos-green animate-pulse"></span>
        <span>{salesAgentStatus.status.replace(/_/g, ' ').replace(/\b\w/g, char => char.toUpperCase())}</span>
        <span className="text-gray-500">•</span>
        <span>Last action {formatDistanceToNow(salesAgentStatus.lastActionTime, { addSuffix: true })}</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="bg-white/5 border border-gray-700 text-white">
          <CardContent className="p-4">
            <p className="text-2xl font-bold text-orange-500">{openPositions}</p>
            <p className="text-sm text-gray-300">Open Positions</p>
          </CardContent>
        </Card>
        <Card className="bg-white/5 border border-gray-700 text-white">
          <CardContent className="p-4">
            <p className="text-2xl font-bold text-fos-blue">{newApplications}</p>
            <p className="text-sm text-gray-300">New Applications</p>
          </CardContent>
        </Card>
        <Card className="bg-white/5 border border-gray-700 text-white">
          <CardContent className="p-4">
            <p className="text-2xl font-bold text-fos-green">{interviewsScheduled}</p>
            <p className="text-sm text-gray-300">Interviews Scheduled</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default HRAgentHeader;