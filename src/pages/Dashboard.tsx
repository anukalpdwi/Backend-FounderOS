import React from 'react';
import { MadeWithDyad } from "@/components/made-with-dyad";
import MetricsBar from '@/components/dashboard/MetricsBar';
import AgentStatusGrid from '@/components/dashboard/AgentStatusGrid';
import RecentActivityFeed from '@/components/dashboard/RecentActivityFeed';
import QuickActionsPanel from '@/components/dashboard/QuickActionsPanel';

const Dashboard: React.FC = () => {
  return (
    <div className="min-h-full">
      <h1 className="text-3xl font-bold text-white mb-6">Dashboard Overview</h1>
      
      <MetricsBar />

      <h2 className="text-2xl font-bold text-white mb-6">Agent Status</h2>
      <AgentStatusGrid />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2">
          <h2 className="text-2xl font-bold text-white mb-6">Recent Activity</h2>
          <RecentActivityFeed />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white mb-6">Quick Actions</h2>
          <QuickActionsPanel />
        </div>
      </div>
      <MadeWithDyad />
    </div>
  );
};

export default Dashboard;