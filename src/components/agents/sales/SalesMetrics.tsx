import React from 'react';
import { CalendarDays, LineChart, Users } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { Metric } from '@/types';
import MetricCard from '@/components/dashboard/MetricCard'; // Import the general MetricCard component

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
        <MetricCard key={index} metric={metric} />
      ))}
    </div>
  );
};

export default SalesMetrics;