import React from 'react';
import { format } from 'date-fns';
import { useUser } from '@clerk/clerk-react';
import { useAppStore } from '@/lib/store';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { showSuccess } from '@/utils/toast';

// Import new CEO Dashboard components
import CEOMetricCard from '@/components/ceo/CEOMetricCard';
import TodaysFocusPanel from '@/components/ceo/TodaysFocusPanel';
import CEOQuickActionsPanel from '@/components/ceo/CEOQuickActionsPanel';
import UpcomingEventsWidget from '@/components/ceo/UpcomingEventsWidget';
import IndustryNewsFeed from '@/components/ceo/IndustryNewsFeed';
import MarketInsightsWidget from '@/components/ceo/MarketInsightsWidget';
import AIRecommendations from '@/components/ceo/AIRecommendations';
import FounderResources from '@/components/ceo/FounderResources';
import WeeklyReportSummary from '@/components/ceo/WeeklyReportSummary';

// Import tab content components
import TeamActivityTab from '@/components/ceo/TeamActivityTab';
import GoalTrackerTab from '@/components/ceo/GoalTrackerTab';
import CompetitorWatchTab from '@/components/ceo/CompetitorWatchTab';
import FounderCommunityTab from '@/components/ceo/FounderCommunityTab';

// Import modals
import WeeklyPlannerModal from '@/components/ceo/WeeklyPlannerModal';
import FinancialDeepDiveModal from '@/components/ceo/FinancialDeepDiveModal';
import NewsArticleModal from '@/components/ceo/NewsArticleModal';
import GoalSettingModal from '@/components/ceo/GoalSettingModal';

// Import mock data
import { mockCEOMetrics, mockNews, mockGoals } from '@/config/ceoMockData';
import { NewsItem, Goal } from '@/types';

const CEODashboard: React.FC = () => {
  const { user } = useUser();
  const userName = user?.firstName || user?.username || "Founder";
  const currentDate = format(new Date(), 'EEEE, MMMM dd, yyyy');

  // Modals state
  const [isWeeklyPlannerModalOpen, setIsWeeklyPlannerModalOpen] = React.useState(false);
  const [isFinancialDeepDiveModalOpen, setIsFinancialDeepDiveModalOpen] = React.useState(false);
  const [isNewsArticleModalOpen, setIsNewsArticleModalOpen] = React.useState(false);
  const [selectedNewsArticle, setSelectedNewsArticle] = React.useState<NewsItem | null>(null);
  const [isGoalSettingModalOpen, setIsGoalSettingModalOpen] = React.useState(false);

  // Mock function for saving a new goal (would interact with Zustand/Supabase in real app)
  const handleSaveNewGoal = (newGoal: Omit<Goal, 'id' | 'current' | 'status'>) => {
    console.log("Saving new goal:", newGoal);
    // In a real app, you'd add this to your Zustand store and/or Supabase
    showSuccess(`Goal "${newGoal.name}" created!`);
  };

  return (
    <div className="min-h-full p-4">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-2">
          CEO Dashboard 💼
        </h1>
        <p className="text-base sm:text-lg text-gray-300">Your startup at a glance</p>
        <p className="text-xs sm:text-sm text-gray-400 mt-1">{currentDate}</p>
      </div>

      {/* TOP SECTION - Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {mockCEOMetrics.map((metric) => (
          <CEOMetricCard key={metric.label} metric={metric} />
        ))}
      </div>

      {/* MAIN CONTENT AREA */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* LEFT COLUMN (40%) */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          <TodaysFocusPanel />
          <CEOQuickActionsPanel />
          <UpcomingEventsWidget />
        </div>

        {/* MIDDLE COLUMN (35%) */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          <IndustryNewsFeed />
          <MarketInsightsWidget />
        </div>

        {/* RIGHT COLUMN (25%) */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          <AIRecommendations />
          <FounderResources />
          <WeeklyReportSummary />
        </div>
      </div>

      {/* BOTTOM SECTION - Additional Panels (Tabs) */}
      <div className="mt-8">
        <Tabs defaultValue="team-activity" className="w-full">
          <ScrollArea className="w-full whitespace-nowrap pb-2">
            <TabsList className="inline-flex h-auto bg-white/5 border border-gray-700 text-gray-300">
              <TabsTrigger value="team-activity" className="data-[state=active]:bg-fos-blue data-[state=active]:text-white">Team Activity</TabsTrigger>
              <TabsTrigger value="goal-tracker" className="data-[state=active]:bg-fos-blue data-[state=active]:text-white">Goal Tracker</TabsTrigger>
              <TabsTrigger value="competitor-watch" className="data-[state=active]:bg-fos-blue data-[state=active]:text-white">Competitor Watch</TabsTrigger>
              <TabsTrigger value="founder-community" className="data-[state=active]:bg-fos-blue data-[state=active]:text-white">Founder Community</TabsTrigger>
            </TabsList>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>

          <TabsContent value="team-activity" className="mt-6">
            <TeamActivityTab />
          </TabsContent>
          <TabsContent value="goal-tracker" className="mt-6">
            <GoalTrackerTab />
          </TabsContent>
          <TabsContent value="competitor-watch" className="mt-6">
            <CompetitorWatchTab />
          </TabsContent>
          <TabsContent value="founder-community" className="mt-6">
            <FounderCommunityTab />
          </TabsContent>
        </Tabs>
      </div>

      {/* Modals */}
      <WeeklyPlannerModal
        isOpen={isWeeklyPlannerModalOpen}
        onClose={() => setIsWeeklyPlannerModalOpen(false)}
      />
      <FinancialDeepDiveModal
        isOpen={isFinancialDeepDiveModalOpen}
        onClose={() => setIsFinancialDeepDiveModalOpen(false)}
      />
      <NewsArticleModal
        isOpen={isNewsArticleModalOpen}
        onClose={() => setIsNewsArticleModalOpen(false)}
        article={selectedNewsArticle}
      />
      <GoalSettingModal
        isOpen={isGoalSettingModalOpen}
        onClose={() => setIsGoalSettingModalOpen(false)}
        onSaveGoal={handleSaveNewGoal}
      />
    </div>
  );
};

export default CEODashboard;