import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import GoalProgress from './GoalProgress';
import { Goal as GoalType } from '@/types'; // Import GoalType

interface GoalTrackerTabProps {
  goals: GoalType[];
  onAddGoal: () => void; // Function to open the goal setting modal
}

const GoalTrackerTab: React.FC<GoalTrackerTabProps> = ({ goals, onAddGoal }) => {
  return (
    <div className="space-y-6">
      <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-xl font-semibold">Your Goals</CardTitle>
          <Button
            className="bg-fos-blue hover:bg-blue-700 text-white rounded-lg flex items-center gap-2"
            onClick={onAddGoal}
          >
            <Plus className="h-5 w-5" /> Set New Goal
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {goals.length > 0 ? (
            goals.map((goal) => (
              <GoalProgress key={goal.id} goal={goal} />
            ))
          ) : (
            <p className="text-gray-400 text-center py-8">No goals set yet. Start by setting a new goal!</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default GoalTrackerTab;