import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CalendarDays, Plus, Eye, Edit, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { useAppStore } from '@/lib/store';
import { format, isSameDay, isToday } from 'date-fns';
import { ContentLibraryItem } from '@/types';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { showSuccess, showError } from '@/utils/toast';
import Modal from '@/components/common/Modal';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const ContentCalendarPage: React.FC = () => {
  const navigate = useNavigate();
  const { cmoContentLibrary, deleteContentFromLibrary } = useAppStore();
  const [selectedDate, setSelectedDate] = React.useState<Date | undefined>(new Date());
  const [isContentDetailsModalOpen, setIsContentDetailsModalOpen] = React.useState(false);
  const [selectedContentItem, setSelectedContentItem] = React.useState<ContentLibraryItem | null>(null);

  // Group content by date for easy lookup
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

  const modifiers = {
    hasContent: (day: Date) => {
      const dateKey = format(day, 'yyyy-MM-dd');
      return contentByDate.has(dateKey) && contentByDate.get(dateKey)!.length > 0;
    },
  };

  const modifiersClassNames = {
    hasContent: "relative before:absolute before:top-1 before:right-1 before:h-2 before:w-2 before:rounded-full before:bg-purple-500",
  };

  const handleDayClick = (date: Date | undefined) => {
    setSelectedDate(date);
  };

  const handleViewContentDetails = (content: ContentLibraryItem) => {
    setSelectedContentItem(content);
    setIsContentDetailsModalOpen(true);
  };

  const handleEditContent = (contentId: string) => {
    showError("Editing content from calendar is not yet implemented. (Simulated)");
    // In a real app, this would navigate to the content creation form with pre-filled data
  };

  const handleDeleteContent = (contentId: string) => {
    deleteContentFromLibrary(contentId);
    showSuccess("Content deleted successfully!");
    setIsContentDetailsModalOpen(false); // Close modal if the deleted item was being viewed
  };

  const handleAddContent = () => {
    navigate('/cmoagent'); // Navigate to CMO Agent page to start content creation wizard
    showSuccess("Starting new content creation!");
  };

  const contentForSelectedDate = selectedDate
    ? contentByDate.get(format(selectedDate, 'yyyy-MM-dd')) || []
    : [];

  return (
    <div className="min-h-full p-4">
      <div className="flex items-center gap-4 mb-8">
        <button onClick={() => navigate('/cmoagent')} className="text-gray-400 hover:text-white transition-colors">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white flex items-center gap-2">
          Content Calendar <CalendarDays className="h-8 w-8 text-purple-500" />
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar View */}
        <Card className="lg:col-span-2 bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white flex flex-col">
          <CardHeader>
            <CardTitle className="text-xl font-semibold">Monthly Overview</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 p-0 flex justify-center items-center">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={handleDayClick}
              className="rounded-md border-none bg-transparent text-white w-full"
              modifiers={modifiers}
              modifiersClassNames={modifiersClassNames}
              components={{
                DayContent: ({ date: day, activeModifiers, ...props }) => {
                  const dayContent = contentByDate.get(format(day, 'yyyy-MM-dd'));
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
          </CardContent>
        </Card>

        {/* Content for Selected Date */}
        <Card className="lg:col-span-1 bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-xl font-semibold">
              {selectedDate ? `Content for ${format(selectedDate, 'MMM dd, yyyy')}` : 'Select a Date'}
            </CardTitle>
            <Button
              className="bg-purple-600 hover:bg-purple-700 text-white rounded-lg flex items-center gap-2"
              onClick={handleAddContent}
            >
              <Plus className="h-5 w-5" /> Add
            </Button>
          </CardHeader>
          <CardContent className="flex-1 p-4">
            <ScrollArea className="h-full custom-scrollbar pr-2">
              {contentForSelectedDate.length === 0 ? (
                <p className="text-gray-400 text-center py-8">No content scheduled for this date.</p>
              ) : (
                <div className="space-y-4">
                  {contentForSelectedDate.map(contentItem => (
                    <div key={contentItem.id} className="p-3 bg-white/5 border border-gray-600 rounded-lg space-y-1">
                      <p className="text-xs text-gray-400">{format(contentItem.scheduled_date!, 'hh:mm a')} • {contentItem.platforms?.join(', ') || contentItem.platform}</p>
                      <h4 className="font-medium text-white">{contentItem.title}</h4>
                      <div className="flex gap-2 mt-2">
                        <Button variant="ghost" size="sm" className="text-purple-400 hover:bg-white/10" onClick={() => handleViewContentDetails(contentItem)}>
                          <Eye className="h-4 w-4 mr-1" /> View
                        </Button>
                        <Button variant="ghost" size="sm" className="text-fos-blue hover:bg-white/10" onClick={() => handleEditContent(contentItem.id)}>
                          <Edit className="h-4 w-4 mr-1" /> Edit
                        </Button>
                        <Button variant="ghost" size="sm" className="text-fos-red hover:bg-white/10" onClick={() => handleDeleteContent(contentItem.id)}>
                          <Trash2 className="h-4 w-4 mr-1" /> Delete
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {/* Content Details Modal */}
      <Modal
        isOpen={isContentDetailsModalOpen}
        onClose={() => setIsContentDetailsModalOpen(false)}
        title={selectedContentItem?.title || "Content Details"}
        description={selectedContentItem ? `Scheduled for ${format(selectedContentItem.scheduled_date!, 'MMM dd, yyyy hh:mm a')} on ${selectedContentItem.platforms?.join(', ') || selectedContentItem.platform}` : ""}
      >
        {selectedContentItem && (
          <div className="space-y-4">
            {selectedContentItem.generatedImageUrl && (
              <img src={selectedContentItem.generatedImageUrl} alt={selectedContentItem.title} className="w-full h-48 object-cover rounded-md" />
            )}
            <div className="prose prose-invert max-w-none custom-scrollbar max-h-[40vh] overflow-y-auto">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {selectedContentItem.fullContent || selectedContentItem.title}
              </ReactMarkdown>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <Button
                variant="outline"
                className="bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15 hover:text-white rounded-lg"
                onClick={() => handleEditContent(selectedContentItem.id)}
              >
                <Edit className="h-4 w-4 mr-2" /> Edit
              </Button>
              <Button
                variant="destructive"
                className="bg-red-600 hover:bg-red-700 text-white rounded-lg"
                onClick={() => handleDeleteContent(selectedContentItem.id)}
              >
                <Trash2 className="h-4 w-4 mr-2" /> Delete
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ContentCalendarPage;