import React from 'react';
import { useAppStore } from '@/lib/store';
import { format } from 'date-fns';
import { useUser } from '@clerk/clerk-react';
import { AgentCard, QuickStatsBar } from '@/components/dashboard';
import { ActivityTimeline } from '@/components/common';
import { MadeWithDyad } from '@/components/made-with-dyad';
import { Rocket } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

const Index: React.FC = () => {
  const { user } = useUser();
  const { agentActionCards, activities, isLoading } = useAppStore();
  const totalTasksToday = activities.filter(activity => format(activity.timestamp, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd')).length;

  const userName = user?.firstName || user?.username || "Founder";
  const currentDate = format(new Date(), 'EEEE, MMMM dd, yyyy');
  const currentTime = format(new Date(), 'hh:mm a');

  return (
    <div className="min-h-full">
      {/* Welcome Header */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-2"> {/* Updated text color */}
          Hey {userName}, what should we work on today? 👋
        </h1>
        <p className="text-base sm:text-lg text-muted-foreground"> {/* Updated text color */}
          Your AI team completed <span className="font-semibold text-primary">{totalTasksToday} tasks</span> today. {/* Using primary for accent */}
        </p>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1"> {/* Updated text color */}
          {currentDate} • {currentTime}
        </p>
      </div>

      {/* Quick Stats Bar */}
      {isLoading ? (
        <div className="w-full whitespace-nowrap rounded-md border border-border bg-card shadow-sm mb-8 p-4 flex space-x-4 overflow-hidden"> {/* Updated styling */}
          <Skeleton className="h-[80px] w-[150px] sm:w-[200px] rounded-lg bg-muted flex-shrink-0" /> {/* Using muted for skeleton */}
          <Skeleton className="h-[80px] w-[150px] sm:w-[200px] rounded-lg bg-muted flex-shrink-0" />
          <Skeleton className="h-[80px] w-[150px] sm:w-[200px] rounded-lg bg-muted flex-shrink-0" />
          <Skeleton className="h-[80px] w-[150px] sm:w-[200px] rounded-lg bg-muted flex-shrink-0" />
        </div>
      ) : (
        <QuickStatsBar />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Agent Action Grid */}
        <div className="lg:col-span-2">
          <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-6">Your AI Team</h2> {/* Updated text color */}
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-[250px] rounded-xl bg-muted" /> {/* Using muted for skeleton */}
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

        {/* Right Column: Activity Feed */}
        <div className="lg:col-span-1">
          {isLoading ? (
            <div className="bg-card border border-border rounded-xl shadow-sm text-card-foreground h-full flex flex-col"> {/* Updated styling */}
              <div className="p-4 border-b border-border"> {/* Updated border */}
                <Skeleton className="h-6 w-1/2 bg-muted" /> {/* Using muted for skeleton */}
              </div>
              <div className="grid grid-cols-3 gap-4 p-4 border-b border-border"> {/* Updated border */}
                <Skeleton className="h-[60px] bg-muted rounded-lg" />
                <Skeleton className="h-[60px] bg-muted rounded-lg" />
                <Skeleton className="h-[60px] bg-muted rounded-lg" />
              </div>
              <div className="flex-1 px-6 py-4 space-y-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex items-start space-x-4">
                    <div className="flex flex-col items-center pt-1">
                      <Skeleton className="h-3 w-3 rounded-full bg-muted" />
                      <Skeleton className="w-0.5 h-16 bg-border my-1" /> {/* Updated border color */}
                    </div>
                    <div className="flex-1 p-4 bg-muted rounded-lg space-y-2"> {/* Using muted for background */}
                      <Skeleton className="h-4 w-3/4 bg-muted-foreground" /> {/* Using muted-foreground for skeleton */}
                      <Skeleton className="h-3 w-1/2 bg-muted-foreground" />
                      <Skeleton className="h-3 w-1/4 bg-muted-foreground" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <ActivityTimeline activities={activities} />
          )}
        </div>
      </div>
      <MadeWithDyad />
    </div>
  );
};

export default Index;