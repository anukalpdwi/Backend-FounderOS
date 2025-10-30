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
    <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white h-full flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-xl font-semibold">Upcoming Events</CardTitle>
        <Calendar className="h-6 w-6 text-gray-400" />
      </CardHeader>
      <CardContent className="flex-1 space-y-4">
        {mockUpcomingEvents.length > 0 ? (
          mockUpcomingEvents.map((event) => (
            <div key={event.id} className="flex items-center justify-between p-3 bg-white/5 border border-gray-600 rounded-lg">
              <div>
                <p className="text-sm text-gray-300">{event.time}</p>
                <p className="font-medium text-white">{event.title}</p>
                <p className="text-xs text-gray-400">Participants: {event.participants.join(', ')}</p>
              </div>
              {event.isVideoCall && event.joinUrl && (
                <Button variant="ghost" size="sm" className="text-fos-blue hover:bg-white/10" onClick={() => handleJoinCall(event.joinUrl!)}>
                  <Video className="h-4 w-4 mr-1" /> Join
                </Button>
              )}
            </div>
          ))
        ) : (
          <p className="text-gray-400 text-center py-4">No upcoming events.</p>
        )}
        <Button
          variant="outline"
          className="w-full mt-4 bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15 hover:text-white rounded-lg flex items-center justify-center gap-2"
          onClick={handleViewFullCalendar}
        >
          View Full Calendar <ChevronRight className="h-4 w-4" />
        </Button>
      </CardContent>
    </Card>
  );
};

export default UpcomingEventsWidget;