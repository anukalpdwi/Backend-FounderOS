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
      <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white h-[350px] flex flex-col items-center justify-center">
        <CardHeader>
          <CardTitle className="text-xl font-semibold">Applications Overview</CardTitle>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col items-center justify-center">
          <p className="text-gray-400">No application data available.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white h-[350px] flex flex-col">
      <CardHeader>
        <CardTitle className="text-xl font-semibold">Applications Overview</CardTitle>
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
            <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

export default ApplicationsOverview;