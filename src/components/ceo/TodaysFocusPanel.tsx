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
    <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white h-full flex flex-col">
      <CardHeader>
        <CardTitle className="text-xl font-semibold">What to Focus On Today 🎯</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 space-y-4">
        {activePriorities.length > 0 ? (
          activePriorities.map((priority) => (
            <PriorityAlert key={priority.id} priority={priority} onDismiss={onDismiss} />
          ))
        ) : (
          <p className="text-gray-400 text-center py-8">No active priorities for today. Great job!</p>
        )}
      </CardContent>
    </Card>
  );
};

export default TodaysFocusPanel;