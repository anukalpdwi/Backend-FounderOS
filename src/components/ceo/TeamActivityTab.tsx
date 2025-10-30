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
      <Card className="text-card-foreground"> {/* Removed direct bg, border, shadow, text-white */}
        <CardHeader>
          <CardTitle className="text-xl font-semibold text-foreground">Team Activity Overview (This Week)</CardTitle> {/* Updated text color */}
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
            <div className="p-4 bg-muted border border-border rounded-lg"> {/* Updated styling */}
              <p className="text-3xl font-bold text-primary">{totalTasksThisWeek}</p> {/* Using primary for accent */}
              <p className="text-sm text-muted-foreground">Total Tasks</p> {/* Updated text color */}
            </div>
            <div className="p-4 bg-muted border border-border rounded-lg"> {/* Updated styling */}
              <p className="text-3xl font-bold text-fos-green">{totalSuccessTasks}</p>
              <p className="text-sm text-muted-foreground">Successful Tasks</p> {/* Updated text color */}
            </div>
            <div className="p-4 bg-muted border border-border rounded-lg"> {/* Updated styling */}
              <p className="text-3xl font-bold text-fos-yellow">{overallSuccessRate}%</p>
              <p className="text-sm text-muted-foreground">Overall Success Rate</p> {/* Updated text color */}
            </div>
          </div>

          <h3 className="text-lg font-semibold text-foreground mt-6 mb-4">Tasks by Agent</h3> {/* Updated text color */}
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activityByAgent} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" /> {/* Using border color */}
                <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" /> {/* Using muted-foreground color */}
                <YAxis stroke="hsl(var(--muted-foreground))" /> {/* Using muted-foreground color */}
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} /> {/* Updated colors */}
                <Legend />
                <Bar dataKey="tasks" fill="hsl(var(--primary))" name="Tasks Completed" /> {/* Using primary color */}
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