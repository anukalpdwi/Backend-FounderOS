import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, Video, ChevronRight } from 'lucide-react';
import { mockUpcomingEvents } from '@/config/ceoMockData';
import { showSuccess } from '@/utils/toast';

const UpcomingEventsWidget: React.FC = () => {
  const handleJoinCall = (url: string) => {
    window.open(url, '_blank');
    showSuccess("Joining video call!");
  };

  const handleViewFullCalendar = () => {
    showSuccess("Opening full calendar!");
    // In a real app, this would navigate to a calendar page or open a large calendar modal
  };

  return (
    <Card className="text-card-foreground h-full flex flex-col"> {/* Removed direct bg, border, shadow, text-white */}
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-xl font-semibold text-foreground">Upcoming Events</CardTitle> {/* Updated text color */}
        <Calendar className="h-6 w-6 text-muted-foreground" /> {/* Updated text color */}
      </CardHeader>
      <CardContent className="flex-1 space-y-4">
        {mockUpcomingEvents.length > 0 ? (
          mockUpcomingEvents.map((event) => (
            <div key={event.id} className="flex items-center justify-between p-3 bg-muted border border-border rounded-lg"> {/* Updated styling */}
              <div>
                <p className="text-sm text-muted-foreground">{event.time}</p> {/* Updated text color */}
                <p className="font-medium text-foreground">{event.title}</p> {/* Updated text color */}
                <p className="text-xs text-muted-foreground">Participants: {event.participants.join(', ')}</p> {/* Updated text color */}
              </div>
              {event.isVideoCall && event.joinUrl && (
                <Button variant="ghost" size="sm" className="text-primary hover:bg-accent" onClick={() => handleJoinCall(event.joinUrl!)}> {/* Using primary for ghost button */}
                  <Video className="h-4 w-4 mr-1" /> Join
                </Button>
              )}
            </div>
          ))
        ) : (
          <p className="text-muted-foreground text-center py-4">No upcoming events.</p> {/* Updated text color */}
        )}
        <Button
          variant="outline"
          className="w-full mt-4" // Using default outline button
          onClick={handleViewFullCalendar}
        >
          View Full Calendar <ChevronRight className="h-4 w-4" />
        </Button>
      </CardContent>
    </Card>
  );
};

export default UpcomingEventsWidget;