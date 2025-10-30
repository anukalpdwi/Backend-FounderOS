import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useAppStore } from '@/lib/store';
import { format, isThisWeek } from 'date-fns';
import { Activity } from '@/types';
import { cn } from '@/lib/utils';
import { CheckCircle, XCircle } from 'lucide-react';

const TeamActivityTab: React.FC = () => {
  const { activities } = useAppStore();

  const thisWeekActivities = activities.filter(activity => isThisWeek(activity.timestamp, { weekStartsOn: 1 }));

  const activityByAgent = React.useMemo(() => {
    const counts: { [key: string]: { total: number; success: number } } = {};
    thisWeekActivities.forEach(activity => {
      if (!counts[activity.agent]) {
        counts[activity.agent] = { total: 0, success: 0 };
      }
      counts[activity.agent].total++;
      if (activity.status === 'success') {
        counts[activity.agent].success++;
      }
    });

    return Object.entries(counts).map(([agent, data]) => ({
      name: agent.replace(' Agent', ''),
      tasks: data.total,
      successRate: data.total > 0 ? parseFloat(((data.success / data.total) * 100).toFixed(1)) : 0,
    }));
  }, [thisWeekActivities]);

  const totalTasksThisWeek = thisWeekActivities.length;
  const totalSuccessTasks = thisWeekActivities.filter(a => a.status === 'success').length;
  const overallSuccessRate = totalTasksThisWeek > 0 ? ((totalSuccessTasks / totalTasksThisWeek) * 100).toFixed(1) : 0;

  return (
    <div className="space-y-6">
      <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white">
        <CardHeader>
          <CardTitle className="text-xl font-semibold">Team Activity Overview (This Week)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
            <div className="p-4 bg-white/5 border border-gray-600 rounded-lg">
              <p className="text-3xl font-bold text-fos-blue">{totalTasksThisWeek}</p>
              <p className="text-sm text-gray-300">Total Tasks</p>
            </div>
            <div className="p-4 bg-white/5 border border-gray-600 rounded-lg">
              <p className="text-3xl font-bold text-fos-green">{totalSuccessTasks}</p>
              <p className="text-sm text-gray-300">Successful Tasks</p>
            </div>
            <div className="p-4 bg-white/5 border border-gray-600 rounded-lg">
              <p className="text-3xl font-bold text-fos-yellow">{overallSuccessRate}%</p>
              <p className="text-sm text-gray-300">Overall Success Rate</p>
            </div>
          </div>

          <h3 className="text-lg font-semibold text-white mt-6 mb-4">Tasks by Agent</h3>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activityByAgent} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="name" stroke="rgba(255,255,255,0.7)" />
                <YAxis stroke="rgba(255,255,255,0.7)" />
                <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }} />
                <Legend />
                <Bar dataKey="tasks" fill="#3b82f6" name="Tasks Completed" />
                <Bar dataKey="successRate" fill="#10b981" name="Success Rate (%)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default TeamActivityTab;