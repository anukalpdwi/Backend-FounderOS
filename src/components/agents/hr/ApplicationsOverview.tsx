import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useAppStore } from '@/lib/store';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#6366f1', '#a855f7'];

const ApplicationsOverview: React.FC = () => {
  const { applications } = useAppStore();

  const applicationStatusData = React.useMemo(() => {
    const statusCounts = new Map<string, number>();
    applications.forEach(app => {
      const statusName = app.status.charAt(0).toUpperCase() + app.status.slice(1);
      statusCounts.set(statusName, (statusCounts.get(statusName) || 0) + 1);
    });
    return Array.from(statusCounts.entries()).map(([name, value]) => ({ name, value }));
  }, [applications]);

  if (applicationStatusData.length === 0) {
    return (
      <Card className="text-card-foreground h-[350px] flex flex-col items-center justify-center"> {/* Updated styling */}
        <CardHeader>
          <CardTitle className="text-xl font-semibold text-foreground">Applications Overview</CardTitle> {/* Updated text color */}
        </CardHeader>
        <CardContent className="flex-1 flex flex-col items-center justify-center">
          <p className="text-muted-foreground">No application data available.</p> {/* Updated text color */}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="text-card-foreground h-[350px] flex flex-col"> {/* Updated styling */}
      <CardHeader>
        <CardTitle className="text-xl font-semibold text-foreground">Applications Overview</CardTitle> {/* Updated text color */}
      </CardHeader>
      <CardContent className="flex-1 flex justify-center items-center p-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={applicationStatusData}
              cx="50%"
              cy="50%"
              labelLine={false}
              outerRadius={100}
              fill="#8884d8"
              dataKey="value"
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
            >
              {applicationStatusData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} /> {/* Updated colors */}
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

export default ApplicationsOverview;