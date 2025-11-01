import React from 'react';
import { useAppStore } from '@/lib/store';
import { format } from 'date-fns';
import { useUser } from '@clerk/clerk-react';
import { AgentCard, QuickStatsBar, QuickActionsPanel } from '@/components/dashboard'; // Import QuickActionsPanel
import { ActivityTimeline } from '@/components/common';
import { MadeWithDyad } from '@/components/made-with-dyad';
import { Rocket } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { TodaysFocusPanel } from '@/components/ceo'; // Import TodaysFocusPanel

const Index: React.FC = () => {
  const { user } = useUser();
  const { agentActionCards, activities, isLoading, priorities, dismissPriority } = useAppStore(); // Get priorities and dismissPriority
  const totalTasksToday = activities.filter(activity => format(activity.timestamp, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd')).length;

  const userName = user?.firstName || user?.username || "Founder";
  const currentDate = format(new Date(), 'EEEE, MMMM dd, yyyy');
  const currentTime = format(new Date(), 'hh:mm a');

  return (
    <div className="min-h-full">
      {/* Welcome Header */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-2">
          Hey {userName}, what should we work on today? 👋
        </h1>
        <p className="text-base sm:text-lg text-gray-300">
          Your AI team completed <span className="font-semibold text-fos-blue">{totalTasksToday} tasks</span> today.
        </p>
        <p className="text-xs sm:text-sm text-gray-400 mt-1">
          {currentDate} • {currentTime}
        </p>
      </div>

      {/* Quick Stats Bar */}
      {isLoading ? (
        <div className="w-full whitespace-nowrap rounded-md border border-gray-700 bg-white/5 backdrop-blur-lg shadow-lg mb-8 p-4 flex space-x-4 overflow-hidden">
          <Skeleton className="h-[80px] w-[150px] sm:w-[200px] rounded-lg bg-gray-700 flex-shrink-0" />
          <Skeleton className="h-[80px] w-[150px] sm:w-[200px] rounded-lg bg-gray-700 flex-shrink-0" />
          <Skeleton className="h-[80px] w-[150px] sm:w-[200px] rounded-lg bg-gray-700 flex-shrink-0" />
          <Skeleton className="h-[80px] w-[150px] sm:w-[200px] rounded-lg bg-gray-700 flex-shrink-0" />
        </div>
      ) : (
        <QuickStatsBar />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Agent Action Grid */}
        <div className="lg:col-span-2">
          <h2 className="text-xl sm:text-2xl font-bold text-white mb-6">Your AI Team</h2>
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-[250px] rounded-xl bg-gray-700" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {agentActionCards.map((card) => (
                <AgentCard key={card.agent} agentCard={card} />
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Activity Feed, Today's Focus, Quick Actions */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          {isLoading ? (
            <>
              <div className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white h-[300px] flex flex-col">
                <div className="p-4 border-b border-gray-700">
                  <Skeleton className="h-6 w-1/2 bg-gray-700" />
                </div>
                <div className="flex-1 p-4 space-y-4">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <Skeleton key={i} className="h-[80px] bg-gray-700 rounded-lg" />
                  ))}
                </div>
              </div>
              <div className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white h-[450px] flex flex-col">
                <div className="p-4 border-b border-gray-700">
                  <Skeleton className="h-6 w-1/2 bg-gray-700" />
                </div>
                <div className="flex-1 p-4 space-y-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <Skeleton key={i} className="h-16 bg-gray-700 rounded-lg" />
                  ))}
                </div>
              </div>
              <div className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white h-[400px] flex flex-col">
                <div className="p-4 border-b border-gray-700">
                  <Skeleton className="h-6 w-1/2 bg-gray-700" />
                </div>
                <div className="grid grid-cols-3 gap-4 p-4 border-b border-gray-700">
                  <Skeleton className="h-[60px] bg-gray-700 rounded-lg" />
                  <Skeleton className="h-[60px] bg-gray-700 rounded-lg" />
                  <Skeleton className="h-[60px] bg-gray-700 rounded-lg" />
                </div>
                <div className="flex-1 px-6 py-4 space-y-4">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="flex items-start space-x-4">
                      <div className="flex flex-col items-center pt-1">
                        <Skeleton className="h-3 w-3 rounded-full bg-gray-700" />
                        <Skeleton className="w-0.5 h-16 bg-gray-700 my-1" />
                      </div>
                      <div className="flex-1 p-4 bg-gray-800 rounded-lg space-y-2">
                        <Skeleton className="h-4 w-3/4 bg-gray-700" />
                        <Skeleton className="h-3 w-1/2 bg-gray-700" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <>
              <TodaysFocusPanel priorities={priorities} onDismiss={dismissPriority} />
              <QuickActionsPanel />
              <ActivityTimeline activities={activities} />
            </>
          )}
        </div>
      </div>
      <MadeWithDyad />
    </div>
  );
};

export default Index;