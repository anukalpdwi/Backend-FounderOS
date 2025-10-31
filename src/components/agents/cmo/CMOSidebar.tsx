import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, BarChart2, TrendingUp, Lightbulb, ChevronRight } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Content, ContentLibraryItem, TopPerformingPost } from '@/types';
import { format, isToday, isTomorrow, isThisWeek } from 'date-fns';
import { cn } from '@/lib/utils';
import { showSuccess } from '@/utils/toast';
import { useNavigate } from 'react-router-dom'; // Import useNavigate

interface CMOSidebarProps {
  contentLibrary: ContentLibraryItem[];
  performanceInsights: {
    topPerformingPost: TopPerformingPost | null;
    bestPlatform: { name: string; engagementMultiplier: number } | null;
    bestTimeToPost: string | null;
    suggestedTopics: string[];
  };
  onViewFullCalendar: () => void;
  onEditScheduledContent: (contentId: string) => void;
  onCancelScheduledContent: (contentId: string) => void;
  onViewPostDetails: (contentId: string) => void;
}

const CMOSidebar: React.FC<CMOSidebarProps> = ({
  contentLibrary,
  performanceInsights,
  onViewFullCalendar,
  onEditScheduledContent,
  onCancelScheduledContent,
  onViewPostDetails,
}) => {
  const navigate = useNavigate(); // Initialize useNavigate

  const scheduledPosts = contentLibrary
    .filter(c => c.status === 'scheduled' && c.scheduled_date && new Date(c.scheduled_date) > new Date())
    .sort((a, b) => new Date(a.scheduled_date!).getTime() - new Date(b.scheduled_date!).getTime());

  const getScheduledPostsForDate = (date: Date) => {
    return contentLibrary.filter(content =>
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
                    <div key={content.id} className="p-3 bg-white/5 border border-gray-600 rounded-lg space-y-2">
                      <p className="text-xs text-gray-400">
                        {format(content.scheduled_date!, 'MMM dd, hh:mm a')}
                      </p>
                      <h4 className="font-medium text-white">{content.title}</h4>
                      <p className="text-sm text-gray-300">
                        {content.platforms?.join(' • ') || content.platform}
                      </p>
                      <div className="flex gap-2 mt-2">
                        <Button variant="ghost" size="sm" className="text-purple-400 hover:bg-white/10" onClick={() => onEditScheduledContent(content.id)}>
                          Edit
                        </Button>
                        <Button variant="ghost" size="sm" className="text-fos-red hover:bg-white/10" onClick={() => onCancelScheduledContent(content.id)}>
                          Cancel
                        </Button>
                      </div>
                    </div>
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