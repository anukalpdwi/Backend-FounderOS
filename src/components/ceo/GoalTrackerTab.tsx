import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { mockGoals } from '@/config/ceoMockData';
import GoalProgress from './GoalProgress';
import Modal from '@/components/common/Modal';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { showSuccess, showError } from '@/utils/toast';
import { Goal as GoalType } from '@/types';

const GoalTrackerTab: React.FC = () => {
  const [isGoalModalOpen, setIsGoalModalOpen] = React.useState(false);
  const [goalName, setGoalName] = React.useState('');
  const [goalTarget, setGoalTarget] = React.useState(0);
  const [goalUnit, setGoalUnit] = React.useState('number');
  const [goalDeadline, setGoalDeadline] = React.useState('');

  const handleSetNewGoal = () => {
    if (!goalName || !goalTarget || !goalDeadline) {
      showError("Please fill all goal fields.");
      return;
    }
    showSuccess(`Goal "${goalName}" set!`);
    setIsGoalModalOpen(false);
    setGoalName('');
    setGoalTarget(0);
    setGoalUnit('number');
    setGoalDeadline('');
    // In a real app, you'd add this to state/DB
  };

  return (
    <div className="space-y-6">
      <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-xl font-semibold">Your Goals</CardTitle>
          <Button
            className="bg-fos-blue hover:bg-blue-700 text-white rounded-lg flex items-center gap-2"
            onClick={() => setIsGoalModalOpen(true)}
          >
            <Plus className="h-5 w-5" /> Set New Goal
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {mockGoals.length > 0 ? (
            mockGoals.map((goal) => (
              <GoalProgress key={goal.id} goal={goal} />
            ))
          ) : (
            <p className="text-gray-400 text-center py-8">No goals set yet. Start by setting a new goal!</p>
          )}
        </CardContent>
      </Card>

      <Modal
        isOpen={isGoalModalOpen}
        onClose={() => setIsGoalModalOpen(false)}
        title="Set a New Goal"
        description="Define your next target for growth."
      >
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-4">
            <Label htmlFor="goalName" className="sm:text-right">
              Goal Name
            </Label>
            <Input
              id="goalName"
              value={goalName}
              onChange={(e) => setGoalName(e.target.value)}
              className="col-span-3 bg-white/5 border-gray-600 text-white"
              placeholder="e.g., Achieve $15k MRR"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-4">
            <Label htmlFor="goalTarget" className="sm:text-right">
              Target
            </Label>
            <Input
              id="goalTarget"
              type="number"
              value={goalTarget}
              onChange={(e) => setGoalTarget(Number(e.target.value))}
              className="col-span-2 bg-white/5 border-gray-600 text-white"
              placeholder="e.g., 15000"
            />
            <Select value={goalUnit} onValueChange={setGoalUnit}>
              <SelectTrigger className="col-span-1 bg-white/5 border-gray-600 text-white">
                <SelectValue placeholder="Unit" />
              </SelectTrigger>
              <SelectContent className="bg-gray-800 border-gray-700 text-white">
                <SelectItem value="number">Number</SelectItem>
                <SelectItem value="$">$</SelectItem>
                <SelectItem value="leads">Leads</SelectItem>
                <SelectItem value="tasks">Tasks</SelectItem>
                <SelectItem value="progress">Progress (%)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-4">
            <Label htmlFor="goalDeadline" className="sm:text-right">
              Deadline
            </Label>
            <Input
              id="goalDeadline"
              type="date"
              value={goalDeadline}
              onChange={(e) => setGoalDeadline(e.target.value)}
              className="col-span-3 bg-white/5 border-gray-600 text-white"
            />
          </div>
        </div>
        <Button onClick={handleSetNewGoal} className="w-full bg-fos-blue hover:bg-blue-700 text-white rounded-lg shadow-glow-blue">
          Create Goal
        </Button>
      </Modal>
    </div>
  );
};

export default GoalTrackerTab;