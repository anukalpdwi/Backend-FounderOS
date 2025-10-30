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
      <Card className="text-card-foreground"> {/* Removed direct bg, border, shadow, text-white */}
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-xl font-semibold text-foreground">Your Goals</CardTitle> {/* Updated text color */}
          <Button
            className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg flex items-center gap-2" // Using primary button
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
            <p className="text-muted-foreground text-center py-8">No goals set yet. Start by setting a new goal!</p> {/* Updated text color */}
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default GoalTrackerTab;