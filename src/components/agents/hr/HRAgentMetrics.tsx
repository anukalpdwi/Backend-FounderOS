import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { ArrowDownRight, ArrowUpRight, Briefcase, FileText, UserCheck } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { Metric } from '@/types';

interface HRAgentMetricCardProps {
  label: string;
  value: string | number;
  change?: number; // percentage
  trend?: 'up' | 'down';
  icon: React.ElementType;
}

const HRAgentMetricCard: React.FC<HRAgentMetricCardProps> = ({ label, value, change, trend, icon: IconComponent }) => {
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
      </CardContent>
    </Card>
  );
};

const HRAgentMetrics: React.FC = () => {
  const { jobPostings, applications } = useAppStore();

  const metrics: Metric[] = [
    { label: "Open Positions", value: jobPostings.filter(j => j.status === 'open').length, change: 1, trend: "up", icon: Briefcase },
    { label: "New Applications", value: applications.filter(a => a.status === 'new').length, change: 15, trend: "up", icon: FileText },
    { label: "Interviews Scheduled", value: applications.filter(a => a.status === 'interview').length, change: 5, trend: "up", icon: UserCheck },
  ];

  return (
    <div className="grid gap-6 md:grid-cols-3 mb-8">
      {metrics.map((metric, index) => (
        <HRAgentMetricCard key={index} {...metric} />
      ))}
    </div>
  );
};

export default HRAgentMetrics;