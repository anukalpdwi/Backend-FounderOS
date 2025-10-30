import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'; // Added Cell
import { useAppStore } from '@/lib/store';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444']; // Colors for pipeline stages

const PipelineVisualizer: React.FC = () => {
  const { leads } = useAppStore();

  const pipelineData = React.useMemo(() => {
    const statusCounts: { [key: string]: number } = {
      new: 0,
      contacted: 0,
      qualified: 0,
      meeting_booked: 0,
    };

    leads.forEach(lead => {
      if (statusCounts.hasOwnProperty(lead.status)) {
        statusCounts[lead.status]++;
      }
    });

    return [
      { name: 'New', value: statusCounts.new, color: COLORS[0] },
      { name: 'Contacted', value: statusCounts.contacted, color: COLORS[1] },
      { name: 'Qualified', value: statusCounts.qualified, color: COLORS[2] },
      { name: 'Meeting Booked', value: statusCounts.meeting_booked, color: COLORS[3] },
    ];
  }, [leads]);

  return (
    <Card className="text-card-foreground h-[300px] flex flex-col"> {/* Removed direct bg, border, shadow, text-white */}
      <CardHeader>
        <CardTitle className="text-xl font-semibold text-center text-foreground">Sales Pipeline</CardTitle> {/* Updated text color */}
      </CardHeader>
      <CardContent className="flex-1 flex flex-col items-center justify-center p-0">
        {pipelineData.every(item => item.value === 0) ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground text-center"> {/* Updated text color */}
            <p className="text-muted-foreground text-center">No leads in the pipeline yet.</p> {/* Updated text color */}
            <p className="text-sm text-muted-foreground mt-2">Generate some leads to see the pipeline!</p> {/* Updated text color */}
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={pipelineData}
              margin={{
                top: 20,
                right: 30,
                left: 20,
                bottom: 5,
              }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" /> {/* Using border color */}
              <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" /> {/* Using muted-foreground color */}
              <YAxis stroke="hsl(var(--muted-foreground))" /> {/* Using muted-foreground color */}
              <Tooltip
                cursor={{ fill: 'hsl(var(--accent))' }} // Using accent color for cursor
                contentStyle={{ backgroundColor: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} // Using popover and border colors
                itemStyle={{ color: 'hsl(var(--foreground))' }} // Using foreground color
              />
              <Bar dataKey="value" fill="#8884d8">
                {pipelineData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
};

export default PipelineVisualizer;