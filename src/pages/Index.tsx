import React from 'react';
import { useAppStore } from '@/lib/store';
import { format } from 'date-fns';
import { useUser } from '@clerk/clerk-react';
import { AgentCard, ActivityFeed, QuickStatsBar } from '@/components/dashboard';
import { MadeWithDyad } from '@/components/made-with-dyad';
import { Rocket } from 'lucide-react'; // For the logo

const Index: React.FC = () => {
  const { user } = useUser();
  const { agentActionCards, activities } = useAppStore();
  const totalTasksToday = activities.filter(activity => format(activity.timestamp, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd')).length;

  const userName = user?.firstName || user?.username || "Founder";
  const currentDate = format(new Date(), 'EEEE, MMMM dd, yyyy');
  const currentTime = format(new Date(), 'hh:mm a');

  return (
    <div className="min-h-full">
      {/* Welcome Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white mb-2">
          Hey {userName}, what should we work on today? 👋
        </h1>
        <p className="text-lg text-gray-300">
          Your AI team completed <span className="font-semibold text-fos-blue">{totalTasksToday} tasks</span> today.
        </p>
        <p className="text-sm text-gray-400 mt-1">
          {currentDate} • {currentTime}
        </p>
      </div>

      {/* Quick Stats Bar */}
      <QuickStatsBar />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Agent Action Grid */}
        <div className="lg:col-span-2">
          <h2 className="text-2xl font-bold text-white mb-6">Your AI Team</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {agentActionCards.map((card) => (
              <AgentCard key={card.agent} agentCard={card} />
            ))}
          </div>
        </div>

        {/* Right Column: Activity Feed */}
        <div className="lg:col-span-1">
          <ActivityFeed />
        </div>
      </div>
      <MadeWithDyad />
    </div>
  );
};

export default Index;