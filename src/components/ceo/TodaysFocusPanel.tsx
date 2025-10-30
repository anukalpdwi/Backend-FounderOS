import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Priority } from '@/types'; // Import Priority type
import PriorityAlert from './PriorityAlert'; // Use new PriorityAlert component

interface TodaysFocusPanelProps {
  priorities: Priority[];
  onDismiss: (id: string) => void;
}

const TodaysFocusPanel: React.FC<TodaysFocusPanelProps> = ({ priorities, onDismiss }) => {
  const activePriorities = priorities.filter(p => !p.isDismissed);

  return (
    <Card className="text-card-foreground h-full flex flex-col"> {/* Removed direct bg, border, shadow, text-white */}
      <CardHeader>
        <CardTitle className="text-xl font-semibold text-foreground">What to Focus On Today 🎯</CardTitle> {/* Updated text color */}
      </CardHeader>
      <CardContent className="flex-1 space-y-4">
        {activePriorities.length > 0 ? (
          activePriorities.map((priority) => (
            <PriorityAlert key={priority.id} priority={priority} onDismiss={onDismiss} />
          ))
        ) : (
          <p className="text-muted-foreground text-center py-8">No active priorities for today. Great job!</p> {/* Updated text color */}
        )}
      </CardContent>
    </Card>
  );
};

export default TodaysFocusPanel;