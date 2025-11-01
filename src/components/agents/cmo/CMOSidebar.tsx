import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, BarChart2, TrendingUp, Lightbulb, ChevronRight } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Content, ContentLibraryItem, TopPerformingPost } from '@/types';
import { format, isToday, isTomorrow, isThisWeek, subDays, formatDistanceToNow } from 'date-fns'; // Added formatDistanceToNow
import { cn } from '@/lib/utils';
import { showSuccess } from '@/utils/toast';
import { useNavigate } from 'react-router-dom'; // Import useNavigate
import PostCard from './PostCard'; // Import PostCard
import { useAppStore } from '@/lib/store'; // Import useAppStore

interface CMOSidebarProps {
  onViewFullCalendar: () => void;
  onEditScheduledContent: (contentId: string) => void;
  onCancelScheduledContent: (contentId: string) => void;
  onViewPostDetails: (contentId: string) => void;
}

const CMOSidebar: React.FC<CMOSidebarProps> = ({
  onViewFullCalendar,
  onEditScheduledContent,
  onCancelScheduledContent,
  onViewPostDetails,
}) => {
  const navigate = useNavigate(); // Initialize useNavigate
  const { cmoContentLibrary } = useAppStore(); // Get cmoContentLibrary from store

  const scheduledPosts = cmoContentLibrary
    .filter(c => c.status === 'scheduled' && c.scheduled_date && new Date(c.scheduled_date) > new Date())
    .sort((a, b) => new Date(a.scheduled_date!).getTime() - new Date(b.scheduled_date!).getTime());

  // Group content by date for calendar modifiers
  const contentByDate = React.useMemo(() => {
    const map = new Map<string, ContentLibraryItem[]>();
    cmoContentLibrary.forEach(item => {
      if (item.scheduled_date) {
        const dateKey = format(item.scheduled_date, 'yyyy-MM-dd');
        if (!map.has(dateKey)) {
          map.set(dateKey, []);
        }
        map.get(dateKey)?.push(item);
      }
    });
    return map;
  }, [cmoContentLibrary]);

  const getScheduledPostsForDate = (date: Date) => {
    return cmoContentLibrary.filter(content =>
      content.status === 'scheduled' &&
      content.scheduled_date &&
      format(content.scheduled_date, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
    );
  };

  const modifiers = {
    hasContent: (day: Date) => {
      const dateKey = format(day, 'yyyy-MM-dd');
      return contentByDate.has(dateKey) && contentByDate.get(dateKey)!.length > 0;
    },
  };

  const modifiersClassNames = {
    hasContent: "relative before:absolute before:top-1 before:right-1 before:h-2 before:w-2 before:rounded-full before:bg-purple-500",
  };

  const handleViewFullCalendarClick = () => {
    navigate('/cmoagent/calendar'); // Navigate to the new ContentCalendarPage
    showSuccess("Opening full content calendar!");
  };

  // --- Calculate Performance Insights ---
  const performanceInsights = React.useMemo(() => {
    const publishedContent = cmoContentLibrary.filter(c => c.status === 'published' && c.performance_metrics.engagement !== undefined);

    let topPerformingPost: TopPerformingPost | null = null;
    if (publishedContent.length > 0) {
      const sortedByEngagement = [...publishedContent].sort((a, b) => (b.performance_metrics.engagement || 0) - (a.performance_metrics.engagement || 0));
      const topPost = sortedByEngagement[0];
      topPerformingPost = {
        id: topPost.id,
        title: topPost.title,
        platform: topPost.platform,
        timeAgo: formatDistanceToNow(topPost.scheduled_date!, { addSuffix: true }),
        impressions: (topPost.performance_metrics.views || 0).toLocaleString(),
        engagement: `${((topPost.performance_metrics.engagement || 0) * 100).toFixed(1)}%`,
        thumbnailUrl: topPost.generatedImageUrl,
      };
    }

    const platformEngagement: { [key: string]: { totalEngagement: number; count: number } } = {};
    publishedContent.forEach(item => {
      const platforms = item.platforms && item.platforms.length > 0 ? item.platforms : [item.platform];
      platforms.forEach(platform => {
        if (!platformEngagement[platform]) {
          platformEngagement[platform] = { totalEngagement: 0, count: 0 };
        }
        platformEngagement[platform].totalEngagement += item.performance_metrics.engagement || 0;
        platformEngagement[platform].count += 1;
      });
    });

    let bestPlatform: { name: string; engagementMultiplier: number } | null = null;
    let maxAvgEngagement = 0;
    let overallAvgEngagement = 0;
    const totalPublishedEngagement = publishedContent.reduce((sum, item) => sum + (item.performance_metrics.engagement || 0), 0);
    if (publishedContent.length > 0) {
      overallAvgEngagement = totalPublishedEngagement / publishedContent.length;
    }

    for (const platform in platformEngagement) {
      const avgEngagement = platformEngagement[platform].totalEngagement / platformEngagement[platform].count;
      if (avgEngagement > maxAvgEngagement) {
        maxAvgEngagement = avgEngagement;
        bestPlatform = {
          name: platform,
          engagementMultiplier: overallAvgEngagement > 0 ? parseFloat((avgEngagement / overallAvgEngagement).toFixed(1)) : 1,
        };
      }
    }

    const suggestedTopics = cmoContentLibrary
      .filter(c => c.status === 'published')
      .sort((a, b) => b.scheduled_date!.getTime() - a.scheduled_date!.getTime())
      .slice(0, 5)
      .map(c => c.title);

    return {
      topPerformingPost,
      bestPlatform,
      bestTimeToPost: "Tuesday at 10 AM", // Placeholder, requires more complex data
      suggestedTopics,
    };
  }, [cmoContentLibrary]);


  return (
    <div className="flex flex-col gap-6">
      {/* Content Calendar */}
      <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white h-full flex flex-col">
        <CardHeader>
          <CardTitle className="text-xl font-semibold flex items-center gap-2">
            Content Calendar <Calendar className="h-6 w-6 text-gray-400" />
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 p-0 flex flex-col">
          <div className="flex justify-center items-center p-4">
            {/* Mini Calendar */}
            <Calendar
              mode="single"
              selected={new Date()} // Always show current month
              modifiers={modifiers}
              modifiersClassNames={modifiersClassNames}
              className="rounded-md border-none bg-transparent text-white"
              components={{
                DayContent: ({ date: day, activeModifiers, ...props }) => {
                  const dayContent = getScheduledPostsForDate(day);
                  return (
                    <div className="relative text-center">
                      <span className={cn("text-sm", activeModifiers.selected && "text-white")}>
                        {format(day, 'd')}
                      </span>
                      {dayContent && dayContent.length > 0 && (
                        <div className="absolute bottom-0 left-0 right-0 flex justify-center space-x-1">
                          {dayContent.map((contentItem, index) => (
                            <span
                              key={contentItem.id}
                              className={cn(
                                "h-1 w-1 rounded-full",
                                contentItem.status === 'published' && 'bg-fos-green',
                                contentItem.status === 'scheduled' && 'bg-purple-500',
                                contentItem.status === 'draft' && 'bg-gray-500'
                              )}
                              title={contentItem.title}
                            ></span>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                },
              }}
            />
          </div>

          {/* Upcoming Posts List */}
          <div className="p-4 border-t border-gray-700 flex-1 flex flex-col">
            <h3 className="text-lg font-semibold text-white mb-3">Upcoming Posts</h3>
            {scheduledPosts.length === 0 ? (
              <p className="text-gray-400 text-center text-sm py-4">No upcoming scheduled posts.</p>
            ) : (
              <ScrollArea className="flex-1 custom-scrollbar pr-2">
                <div className="space-y-3">
                  {scheduledPosts.slice(0, 5).map(content => ( // Show next 5 upcoming
                    <PostCard
                      key={content.id}
                      contentItem={content}
                      onView={onViewPostDetails}
                      onEdit={onEditScheduledContent}
                      onDelete={onCancelScheduledContent} // Use onDelete for cancelling scheduled content
                    />
                  ))}
                </div>
              </ScrollArea>
            )}
            <Button
              variant="outline"
              className="w-full mt-4 bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15 hover:text-white rounded-lg flex items-center justify-center gap-2"
              onClick={handleViewFullCalendarClick}
            >
              View Full Calendar <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Performance Insights */}
      <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white">
        <CardHeader>
          <CardTitle className="text-xl font-semibold flex items-center gap-2">
            Performance Insights <BarChart2 className="h-6 w-6 text-gray-400" />
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {performanceInsights.topPerformingPost && (
            <div className="p-3 bg-white/5 border border-gray-600 rounded-lg space-y-2">
              <h3 className="font-semibold text-white flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-fos-green" /> Top Performing Post
              </h3>
              <p className="text-sm text-gray-300">{performanceInsights.topPerformingPost.title}</p>
              <p className="text-xs text-gray-400">
                {performanceInsights.topPerformingPost.platform} • {performanceInsights.topPerformingPost.timeAgo}
              </p>
              <p className="text-xs text-gray-400">
                {performanceInsights.topPerformingPost.impressions} impressions • {performanceInsights.topPerformingPost.engagement} engagement
              </p>
              <Button variant="ghost" size="sm" className="text-purple-400 hover:bg-white/10" onClick={() => onViewPostDetails(performanceInsights.topPerformingPost!.id)}>
                View Details
              </Button>
            </div>
          )}

          {performanceInsights.bestPlatform && (
            <div className="p-3 bg-white/5 border border-gray-600 rounded-lg space-y-1">
              <h3 className="font-semibold text-white">Best Platform: {performanceInsights.bestPlatform.name}</h3>
              <p className="text-sm text-gray-300">
                {performanceInsights.bestPlatform.engagementMultiplier}x more engagement than others. Post more here!
              </p>
            </div>
          )}

          {performanceInsights.bestTimeToPost && (
            <div className="p-3 bg-white/5 border border-gray-600 rounded-lg space-y-1">
              <h3 className="font-semibold text-white">Best Time to Post: {performanceInsights.bestTimeToPost}</h3>
              <p className="text-sm text-gray-300">Based on your audience activity.</p>
            </div>
          )}

          {performanceInsights.suggestedTopics.length > 0 && (
            <div className="p-3 bg-white/5 border border-gray-600 rounded-lg space-y-1">
              <h3 className="font-semibold text-white">Suggested Topics:</h3>
              <ul className="list-disc list-inside text-sm text-gray-300">
                {performanceInsights.suggestedTopics.map((topic, index) => (
                  <li key={index}>{topic}</li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default CMOSidebar;