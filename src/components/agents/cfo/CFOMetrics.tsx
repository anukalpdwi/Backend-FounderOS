import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { ArrowDownRight, ArrowUpRight, DollarSign, TrendingUp, Wallet } from 'lucide-react';
import { useAppStore } from '@/lib/store';

interface CFOMetricCardProps {
  label: string;
  value: string | number;
  change?: number; // percentage
  trend?: 'up' | 'down';
  icon: React.ElementType;
}

const CFOMetricCard: React.FC<CFOMetricCardProps> = ({ label, value, change, trend, icon: IconComponent }) => {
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

const CFOMetrics: React.FC = () => {
  const { financials } = useAppStore();
  const latestFinancials = financials[0]; // Get the most recent financial record

  if (!latestFinancials) {
    return (
      <div className="grid gap-6 md:grid-cols-3 mb-8 text-gray-400">
        No financial data available.
      </div>
    );
  }

  const metrics = [
    { label: "Current Balance", value: `$${latestFinancials.current_balance.toLocaleString()}`, icon: Wallet },
    { label: "Monthly Burn Rate", value: `$${latestFinancials.monthly_burn_rate.toLocaleString()}`, change: -5, trend: "down", icon: DollarSign },
    { label: "MRR Growth", value: `${latestFinancials.mrr_growth}%`, change: 2, trend: "up", icon: TrendingUp },
  ];

  return (
    <div className="grid gap-6 md:grid-cols-3 mb-8">
      {metrics.map((metric, index) => (
        <CFOMetricCard key={index} {...metric} />
      ))}
    </div>
  );
};

export default CFOMetrics;