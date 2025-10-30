import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { ArrowDownRight, ArrowUpRight, CalendarDays, LineChart, Users } from 'lucide-react';
import SparklineChart from '@/components/charts/SparklineChart'; // Updated import path
import { useAppStore } from '@/lib/store';
import { Metric } from '@/types'; // Import Metric type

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
              colors={[trend === 'up' ? '#10b981' : '#ef4444']} {/* Use Tailwind colors */}
              className="h-full w-full"
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
};

const SalesMetrics: React.FC = () => {
  const { leads, metrics: allMetrics } = useAppStore();

  // Filter for sales-specific metrics from the general metrics array
  const salesMetrics = allMetrics.filter(metric => 
    metric.label === "Leads Generated" || 
    metric.label === "Meetings Booked" || 
    metric.label === "Response Rate"
  );

  // If no sales-specific metrics are found, provide fallback calculations
  const totalLeads = leads.length;
  const meetingsBooked = leads.filter(lead => lead.status === 'meeting_booked').length;
  const contactedLeads = leads.filter(lead => lead.status === 'contacted' || lead.status === 'qualified' || lead.status === 'meeting_booked').length;
  const responseRate = totalLeads > 0 ? ((contactedLeads / totalLeads) * 100).toFixed(0) : 0;

  // Fallback metrics if not found in Supabase
  const defaultSalesMetrics: Metric[] = [
    { label: "Leads Generated", value: totalLeads, change: 0, trend: "up", icon_name: "Users", icon: Users, sparkline_data: [] },
    { label: "Meetings Booked", value: meetingsBooked, change: 0, trend: "up", icon_name: "CalendarDays", icon: CalendarDays, sparkline_data: [] },
    { label: "Response Rate", value: `${responseRate}%`, change: 0, trend: "up", icon_name: "LineChart", icon: LineChart, sparkline_data: [] },
  ];

  // Combine fetched metrics with fallback values, prioritizing fetched data
  const combinedMetrics = defaultSalesMetrics.map(defaultMetric => {
    const fetchedMetric = salesMetrics.find(m => m.label === defaultMetric.label);
    return fetchedMetric ? { ...fetchedMetric, icon: defaultMetric.icon } : defaultMetric;
  });

  return (
    <div className="grid gap-6 md:grid-cols-3 mb-8">
      {combinedMetrics.map((metric, index) => (
        <SalesMetricCard key={index} {...metric} data={metric.sparkline_data} />
      ))}
    </div>
  );
};

export default SalesMetrics;