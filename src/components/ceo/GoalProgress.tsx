import React from 'react';
import { Goal as GoalType } from '@/types';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { CheckCircle, AlertTriangle, XCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface GoalProgressProps {
  goal: GoalType;
}

const GoalProgress: React.FC<GoalProgressProps> = ({ goal }) => {
  const progress = (goal.current / goal.target) * 100;

  const getStatusIcon = (status: GoalType['status']) => {
    switch (status) {
      case 'on_track': return <CheckCircle className="h-4 w-4 text-fos-green" />;
      case 'at_risk': return <AlertTriangle className="h-4 w-4 text-fos-yellow" />;
      case 'behind': return <XCircle className="h-4 w-4 text-fos-red" />;
      default: return null;
    }
  };

  const getProgressColor = (status: GoalType['status']) => {
    switch (status) {
      case 'on_track': return 'bg-fos-green';
      case 'at_risk': return 'bg-fos-yellow';
      case 'behind': return 'bg-fos-red';
      default: return 'bg-gray-500';
    }
  };

  const isPastDeadline = new Date() > goal.deadline;

  return (
    <div className="p-4 border border-gray-700 rounded-lg bg-white/5 space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-white">{goal.name}</h3>
        <div className="flex items-center gap-2">
          {getStatusIcon(goal.status)}
          <span className={cn(
            "text-sm",
            goal.status === 'on_track' && "text-fos-green",
            goal.status === 'at_risk' && "text-fos-yellow",
            goal.status === 'behind' && "text-fos-red"
          )}>
            {goal.status.replace(/_/g, ' ').replace(/\b\w/g, char => char.toUpperCase())}
          </span>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Progress value={progress} className="flex-1 h-2" indicatorColor={getProgressColor(goal.status)} />
        <span className="text-sm text-gray-300">{progress.toFixed(0)}%</span>
      </div>
      <p className="text-xs text-gray-400">
        {goal.current}{goal.unit} / {goal.target}{goal.unit} • Deadline: {isPastDeadline ? 'Overdue' : formatDistanceToNow(goal.deadline, { addSuffix: true })}
      </p>
    </div>
  );
};

export default GoalProgress;