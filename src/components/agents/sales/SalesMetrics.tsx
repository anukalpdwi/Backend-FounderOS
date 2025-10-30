import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { ArrowDownRight, ArrowUpRight, CalendarDays, LineChart, Users } from 'lucide-react';
import { SparklineChart } from '@/components/ui/chart'; // Assuming shadcn/ui chart component or similar

interface SalesMetricCardProps {
  label: string;
  value: string | number;
  change?: number; // percentage
  trend?: 'up' | 'down';
  icon: React.ElementType;
  data?: { name: string; value: number }[]; // Data for the sparkline chart
}

const SalesMetricCard: React.FC<SalesMetricCardProps> = ({ label, value, change, trend, icon: IconComponent, data }) => {
  const TrendIcon = trend === 'up' ? ArrowUpRight : ArrowDownRight;
  const trendColor = trend === 'up' ? 'text-fos-green' : 'text-fos-red';
  const iconBgColor = trend === 'up' ? 'bg-fos-green/20' : (trend === 'down' ? 'bg-fos-red/20' : 'bg-fos-blue/20');

  return (
    <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-gray-300">{label}</CardTitle>
        <div className={cn("p-2 rounded-full", iconBgColor)}>
          <IconComponent className={cn("h-4 w-4", trendColor)} />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold mb-2">{value}</div>
        {change !== undefined && trend && (
          <div className="flex items-center text-sm">
            <TrendIcon className={cn("h-4 w-4 mr-1", trendColor)} />
            <span className={cn("font-medium", trendColor)}>{Math.abs(change)}%</span>
            <span className="text-gray-400 ml-1">
              {trend === 'up' ? 'increase' : 'decrease'}
            </span>
          </div>
        )}
        {data && (
          <div className="h-[50px] w-full mt-2">
            <SparklineChart
              data={data}
              index="name"
              categories={['value']}
              colors={[trend === 'up' ? 'green' : 'red']}
              className="h-full w-full"
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
};

const generateSparklineData = () => {
  return Array.from({ length: 7 }, (_, i) => ({
    name: `Day ${i + 1}`,
    value: Math.floor(Math.random() * 100) + 50,
  }));
};

const SalesMetrics: React.FC = () => {
  // Mock data for now
  const metrics = [
    { label: "Leads Generated", value: 120, change: 15, trend: "up", icon: Users, data: generateSparklineData() },
    { label: "Meetings Booked", value: 15, change: 5, trend: "up", icon: CalendarDays, data: generateSparklineData() },
    { label: "Response Rate", value: "68%", change: -2, trend: "down", icon: LineChart, data: generateSparklineData() },
  ];

  return (
    <div className="grid gap-6 md:grid-cols-3 mb-8">
      {metrics.map((metric, index) => (
        <SalesMetricCard key={index} {...metric} />
      ))}
    </div>
  );
};

export default SalesMetrics;