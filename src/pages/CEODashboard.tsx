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
import {
  CEOMetricCard,
  TodaysFocusPanel,
  CEOQuickActionsPanel,
  UpcomingEventsWidget,
  IndustryNewsFeed,
  AIRecommendations,
  FounderResources,
  WeeklyReportSummary,
  TeamActivityTab,
  GoalTrackerTab,
  CompetitorWatchTab,
  FounderCommunityTab,
  NewsArticleModal,
  GoalSettingModal,
  WeeklyPlannerModal, // Imported the new component
  FinancialDeepDiveModal, // Imported the new component
  CEOEmailComposerModal, // New: Imported the CEOEmailComposerModal
  CEOEmailComposerCard, // New: Imported the CEOEmailComposerCard
} from '@/components/ceo';

// Import mock data (only for initial structure, actual data from store)
import { mockCEOMetrics } from '@/config/mockData'; // Use mockCEOMetrics for structure
import { NewsItem, Goal } from '@/types';

const CEODashboard: React.FC = () => {
  const { user } = useUser();
  const { metrics, priorities, news, goals, addGoal, dismissPriority, saveNews } = useAppStore();
  const userName = user?.firstName || user?.username || "Founder";
  const currentDate = format(new Date(), 'EEEE, MMMM dd, yyyy');

  // Modals state
  const [isWeeklyPlannerModalOpen, setIsWeeklyPlannerModalOpen] = React.useState(false);
  const [isFinancialDeepDiveModalOpen, setIsFinancialDeepDiveModalOpen] = React.useState(false);
  const [isNewsArticleModalOpen, setIsNewsArticleModalOpen] = React.useState(false);
  const [selectedNewsArticle, setSelectedNewsArticle] = React.useState<NewsItem | null>(null);
  const [isGoalSettingModalOpen, setIsGoalSettingModalOpen] = React.useState(false);
  const [isCEOEmailComposerModalOpen, setIsCEOEmailComposerModalOpen] = React.useState(false); // New state for email composer

  // Mock function for saving a new goal (now uses store action)
  const handleSaveNewGoal = (newGoal: Omit<Goal, 'id' | 'current' | 'status'>) => {
    addGoal(newGoal);
  };

  const handleReadNewsArticle = (article: NewsItem) => {
    setSelectedNewsArticle(article);
    setIsNewsArticleModalOpen(true);
  };

  const handleShareNewsArticle = (article: NewsItem) => {
    // Implement actual share logic here
    console.log("Sharing news article:", article.title);
    showSuccess(`Shared "${article.title}"!`);
  };

  // Map store metrics to CEOMetricCard format
  const dashboardMetrics = React.useMemo(() => {
    return mockCEOMetrics.map(mockMetric => {
      if (mockMetric.label === "Runway") {
        return { ...mockMetric, value: `${metrics.runway} months` };
      }
      if (mockMetric.label === "MRR") {
        return { ...mockMetric, value: `$${metrics.mrr.toLocaleString()}` };
      }
      if (mockMetric.label === "Team Productivity") {
        return { ...mockMetric, value: `${metrics.tasksCompleted} tasks completed` };
      }
      if (mockMetric.label === "Growth Score") {
        return { ...mockMetric, value: `${metrics.growthScore}/100` };
      }
      return mockMetric;
    });
  }, [metrics]);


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
        {dashboardMetrics.map((metric) => (
          <CEOMetricCard key={metric.label} metric={metric} />
        ))}
      </div>

      {/* MAIN CONTENT AREA */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8 h-full">
        {/* LEFT COLUMN (40%) */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          <TodaysFocusPanel priorities={priorities} onDismiss={dismissPriority} />
          <CEOEmailComposerCard onComposeEmailClick={() => setIsCEOEmailComposerModalOpen(true)} /> {/* New: Render the email composer card */}
          <CEOQuickActionsPanel
            onOpenWeeklyPlanner={() => setIsWeeklyPlannerModalOpen(true)}
            onOpenFinancialDeepDive={() => setIsFinancialDeepDiveModalOpen(true)}
            onOpenCEOEmailComposer={() => setIsCEOEmailComposerModalOpen(true)}
          />
          <UpcomingEventsWidget />
        </div>

        {/* MIDDLE COLUMN (35%) */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          <IndustryNewsFeed news={news} onReadMore={handleReadNewsArticle} onSave={saveNews} onShare={handleShareNewsArticle} />
          {/* MarketInsightsWidget removed */}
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
            <GoalTrackerTab goals={goals} onAddGoal={() => setIsGoalSettingModalOpen(true)} />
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
      <CEOEmailComposerModal // New: Render the email composer modal
        isOpen={isCEOEmailComposerModalOpen}
        onClose={() => setIsCEOEmailComposerModalOpen(false)}
      />
    </div>
  );
};

export default CEODashboard;