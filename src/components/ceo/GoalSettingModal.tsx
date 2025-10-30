import React from 'react';
import Modal from '@/components/common/Modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sparkles } from 'lucide-react';
import { showSuccess, showError } from '@/utils/toast';
import { Goal as GoalType } from '@/types';

interface GoalSettingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveGoal: (goal: Omit<GoalType, 'id' | 'current' | 'status'>) => void;
}

const GoalSettingModal: React.FC<GoalSettingModalProps> = ({ isOpen, onClose, onSaveGoal }) => {
  const [goalName, setGoalName] = React.useState('');
  const [goalTarget, setGoalTarget] = React.useState(0);
  const [goalUnit, setGoalUnit] = React.useState('number');
  const [goalDeadline, setGoalDeadline] = React.useState('');

  const handleCreateGoal = () => {
    if (!goalName.trim() || goalTarget <= 0 || !goalDeadline) {
      showError("Please fill all required fields and ensure target is positive.");
      return;
    }
    onSaveGoal({
      name: goalName,
      target: goalTarget,
      unit: goalUnit,
      deadline: new Date(goalDeadline),
    });
    showSuccess(`Goal "${goalName}" created!`);
    onClose();
    setGoalName('');
    setGoalTarget(0);
    setGoalUnit('number');
    setGoalDeadline('');
  };

  const handleSuggestTargets = () => {
    showSuccess("AI is suggesting realistic targets!");
    // Simulate AI suggestion
    setGoalTarget(Math.floor(Math.random() * 5000) + 10000); // Example suggestion
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Set a New Goal" description="Define your next target for growth.">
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
        <Button
          variant="outline"
          className="w-full mt-4 bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15 hover:text-white rounded-lg flex items-center justify-center gap-2"
          onClick={handleSuggestTargets}
        >
          <Sparkles className="h-5 w-5" /> AI Suggest Targets
        </Button>
      </div>
      <Button onClick={handleCreateGoal} className="w-full bg-fos-blue hover:bg-blue-700 text-white rounded-lg shadow-glow-blue">
        Create Goal
      </Button>
    </Modal>
  );
};

export default GoalSettingModal;