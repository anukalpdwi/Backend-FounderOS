import React from 'react';
import Modal from '@/components/common/Modal';
import { Calendar } from '@/components/ui/calendar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Sparkles } from 'lucide-react';
import { showSuccess, showError } from '@/utils/toast';
import { format, addDays } from 'date-fns';
import { ScrollArea } from '@/components/ui/scroll-area'; // Import ScrollArea

interface WeeklyPlannerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Task {
  id: string;
  text: string;
  date: Date;
  isScheduled: boolean;
}

const WeeklyPlannerModal: React.FC<WeeklyPlannerModalProps> = ({ isOpen, onClose }) => {
  const [date, setDate] = React.useState<Date | undefined>(new Date());
  const [newTaskText, setNewTaskText] = React.useState('');
  const [tasks, setTasks] = React.useState<Task[]>([
    { id: 't1', text: 'Finalize Q4 budget review', date: addDays(new Date(), 1), isScheduled: true },
    { id: 't2', text: 'Prepare investor deck for next week', date: addDays(new Date(), 2), isScheduled: false },
    { id: 't3', text: 'Review marketing campaign performance', date: addDays(new Date(), 3), isScheduled: true },
    { id: 't4', text: 'Research new market opportunities', date: addDays(new Date(), 4), isScheduled: false },
  ]);

  const handleAddTask = () => {
    if (newTaskText.trim() && date) {
      setTasks([...tasks, { id: Date.now().toString(), text: newTaskText, date, isScheduled: false }]);
      setNewTaskText('');
      showSuccess("Task added!");
    } else {
      showError("Please enter a task and select a date.");
    }
  };

  const handleAutoSchedule = () => {
    showSuccess("AI is optimizing your schedule!");
    // Simulate AI scheduling
    setTasks(tasks.map(task => ({ ...task, isScheduled: true })));
  };

  const tasksForSelectedDate = date ? tasks.filter(task => format(task.date, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')) : [];
  const unscheduledTasks = tasks.filter(task => !task.isScheduled);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Weekly Planner" description="Organize your week and prioritize tasks.">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Calendar Section */}
        <div className="flex flex-col items-center bg-white/5 border border-gray-600 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-white mb-4">Schedule</h3>
          <Calendar
            mode="single"
            selected={date}
            onSelect={setDate}
            className="rounded-md border-none bg-transparent text-white"
          />
          <div className="w-full mt-4 space-y-2">
            <h4 className="text-md font-semibold text-white">Tasks for {date ? format(date, 'MMM dd') : 'Selected Date'}:</h4>
            {tasksForSelectedDate.length > 0 ? (
              <ul className="space-y-1 text-gray-300 text-sm">
                {tasksForSelectedDate.map(task => (
                  <li key={task.id} className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-fos-blue"></span> {task.text}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-400 text-sm">No tasks scheduled for this day.</p>
            )}
          </div>
        </div>

        {/* Task List Section */}
        <div className="flex flex-col bg-white/5 border border-gray-600 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-white mb-4">Task List</h3>
          <div className="flex gap-2 mb-4">
            <Input
              placeholder="Add a new task..."
              value={newTaskText}
              onChange={(e) => setNewTaskText(e.target.value)}
              className="flex-1 bg-white/5 border-gray-600 text-white"
            />
            <Button onClick={handleAddTask} className="bg-fos-blue hover:bg-blue-700 text-white rounded-lg">
              <Plus className="h-5 w-5" />
            </Button>
          </div>

          <ScrollArea className="flex-1 custom-scrollbar pr-2">
            <div className="space-y-3">
              {tasks.length === 0 ? (
                <p className="text-gray-400 text-center py-8">No tasks added yet.</p>
              ) : (
                tasks.map(task => (
                  <div key={task.id} className="flex items-center justify-between p-3 bg-white/10 border border-gray-700 rounded-md">
                    <span className="text-gray-200">{task.text}</span>
                    <span className="text-xs text-gray-400">
                      {task.isScheduled ? format(task.date, 'MMM dd') : 'Unscheduled'}
                    </span>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>

          <Button
            className="w-full mt-6 bg-purple-600 hover:bg-purple-700 text-white rounded-lg shadow-glow-blue flex items-center justify-center gap-2"
            onClick={handleAutoSchedule}
          >
            <Sparkles className="h-5 w-5" /> Auto-schedule based on priorities
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default WeeklyPlannerModal;