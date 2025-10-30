import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { mockMarketInsights } from '@/config/ceoMockData';
import { cn } from '@/lib/utils';
import { BarChart } from 'lucide-react';

const MarketInsightsWidget: React.FC = () => {
  return (
    <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white h-full flex flex-col min-h-[300px] max-h-[400px]">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-xl font-semibold">Your Industry Trends 📊</CardTitle>
        <BarChart className="h-6 w-6 text-gray-400" />
      </CardHeader>
      <CardContent className="flex-1 space-y-6 overflow-y-auto custom-scrollbar">
        {mockMarketInsights.map((insight) => (
          <div key={insight.id} className="space-y-2">
            <h3 className="font-semibold text-white">{insight.title}</h3>
            <p className="text-sm text-gray-300">{insight.description}</p>
            {insight.chartData && insight.chartData.length > 0 && (
              <div className="h-[100px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={insight.chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis dataKey="name" stroke="rgba(255,255,255,0.7)" tickLine={false} axisLine={false} />
                    <YAxis stroke="rgba(255,255,255,0.7)" tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }} />
                    <Line type="monotone" dataKey="value" stroke={insight.chartColor || "#3b82f6"} strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
            <p className="text-xs text-gray-500 mt-1">Source: {insight.source}</p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

export default MarketInsightsWidget;