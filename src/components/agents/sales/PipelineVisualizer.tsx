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
    <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white h-[300px] flex flex-col">
      <CardHeader>
        <CardTitle className="text-xl font-semibold text-center">Sales Pipeline</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col items-center justify-center p-0">
        {pipelineData.every(item => item.value === 0) ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-400 text-center">
            <p className="text-gray-400 text-center">No leads in the pipeline yet.</p>
            <p className="text-sm text-gray-500 mt-2">Generate some leads to see the pipeline!</p>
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
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="name" stroke="rgba(255,255,255,0.7)" />
              <YAxis stroke="rgba(255,255,255,0.7)" />
              <Tooltip
                cursor={{ fill: 'rgba(255,255,255,0.1)' }}
                contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }}
                itemStyle={{ color: '#fff' }}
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