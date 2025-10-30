import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { mockPriorities } from '@/config/ceoMockData';
import PriorityItem from './PriorityItem';

const TodaysFocusPanel: React.FC = () => {
  return (
    <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white h-full flex flex-col">
      <CardHeader>
        <CardTitle className="text-xl font-semibold">What to Focus On Today 🎯</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 space-y-4">
        {mockPriorities.map((priority) => (
          <PriorityItem key={priority.id} priority={priority} />
        ))}
      </CardContent>
    </Card>
  );
};

export default TodaysFocusPanel;