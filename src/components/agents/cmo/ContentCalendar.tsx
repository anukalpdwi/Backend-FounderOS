import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar'; // shadcn/ui calendar
import { Content } from '@/types';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/lib/store';

interface ContentCalendarProps {
  onContentClick?: (content: Content) => void;
}

const ContentCalendar: React.FC<ContentCalendarProps> = ({ onContentClick }) => {
  const { content } = useAppStore();
  const [date, setDate] = React.useState<Date | undefined>(new Date());

  // Group content by date for easy lookup
  const contentByDate = React.useMemo(() => {
    const map = new Map<string, Content[]>();
    content.forEach(item => {
      const dateKey = format(item.scheduled_date, 'yyyy-MM-dd');
      if (!map.has(dateKey)) {
        map.set(dateKey, []);
      }
      map.get(dateKey)?.push(item);
    });
    return map;
  }, [content]);

  const modifiers = {
    hasContent: (day: Date) => {
      const dateKey = format(day, 'yyyy-MM-dd');
      return contentByDate.has(dateKey) && contentByDate.get(dateKey)!.length > 0;
    },
  };

  const modifiersClassNames = {
    hasContent: "relative before:absolute before:top-1 before:right-1 before:h-2 before:w-2 before:rounded-full before:bg-primary", // Using primary for dot
  };

  return (
    <Card className="text-card-foreground h-full flex flex-col"> {/* Removed direct bg, border, shadow, text-white */}
      <CardHeader>
        <CardTitle className="text-xl font-semibold text-foreground">Content Calendar</CardTitle> {/* Updated text color */}
      </CardHeader>
      <CardContent className="flex-1 p-0 flex justify-center items-center">
        <Calendar
          mode="single"
          selected={date}
          onSelect={setDate}
          className="rounded-md border-none bg-transparent text-foreground" // Updated text color
          modifiers={modifiers}
          modifiersClassNames={modifiersClassNames}
          components={{
            DayContent: ({ date: day, activeModifiers, ...props }) => {
              const dateKey = format(day, 'yyyy-MM-dd');
              const dayContent = contentByDate.get(dateKey);
              return (
                <div className="relative text-center">
                  <span className={cn("text-sm text-muted-foreground", activeModifiers.selected && "text-primary")}> {/* Updated text colors */}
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
                            contentItem.status === 'scheduled' && 'bg-fos-blue',
                            contentItem.status === 'draft' && 'bg-muted-foreground' // Using muted-foreground for draft
                          )}
                          title={contentItem.title}
                          onClick={(e) => {
                            e.stopPropagation(); // Prevent calendar day selection
                            onContentClick?.(contentItem);
                          }}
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
  );
};

export default ContentCalendar;