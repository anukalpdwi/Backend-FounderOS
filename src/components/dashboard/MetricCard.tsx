"use client";

import React from 'react';
import { Metric } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import SparklineChart from '@/components/charts/SparklineChart';

interface MetricCardProps {
  metric: Metric;
}

const MetricCard: React.FC<MetricCardProps> = ({ metric }) => {
  const TrendIcon = metric.trend === 'up' ? ArrowUpRight : ArrowDownRight;
  const trendColor = metric.trend === 'up' ? 'text-fos-green' : 'text-fos-red';
  const iconBgColor = metric.trend === 'up' ? 'bg-fos-green/20' : (metric.trend === 'down' ? 'bg-fos-red/20' : 'bg-primary/20'); // Fallback to primary/20

  const IconComponent = metric.icon;

  return (
    <Card className="text-card-foreground"> {/* Removed direct bg, border, shadow, text-white */}
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{metric.label}</CardTitle> {/* Using muted-foreground */}
        <div className={cn("p-2 rounded-full", iconBgColor)}>
          <IconComponent className={cn("h-4 w-4", trendColor)} />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold mb-2 text-foreground">{metric.value}</div> {/* Using foreground */}
        {metric.change !== undefined && metric.trend && (
          <div className="flex items-center text-sm">
            <TrendIcon className={cn("h-4 w-4 mr-1", trendColor)} />
            <span className={cn("font-medium", trendColor)}>{Math.abs(metric.change)}%</span>
            <span className="text-muted-foreground ml-1"> {/* Using muted-foreground */}
              {metric.trend === 'up' ? 'increase' : 'decrease'}
            </span>
          </div>
        )}
        {metric.sparkline_data && metric.sparkline_data.length > 0 && (
          <div className="h-[50px] w-full mt-2">
            <SparklineChart
              data={metric.sparkline_data}
              index="name"
              categories={['value']}
              colors={[metric.trend === 'up' ? '#10b981' : '#ef4444']}
              className="h-full w-full"
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default MetricCard;