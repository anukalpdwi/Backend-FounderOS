import React from 'react';
import { Briefcase, FileText, UserCheck } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { Metric } from '@/types';
import MetricCard from '@/components/dashboard/MetricCard'; // Import the general MetricCard component

const HRAgentMetrics: React.FC = () => {
  const { jobPostings, applications } = useAppStore();

  const metrics: Metric[] = [
    { label: "Open Positions", value: jobPostings.filter(j => j.status === 'open').length, change: 1, trend: "up", icon_name: "Briefcase", icon: Briefcase, sparkline_data: [] },
    { label: "New Applications", value: applications.filter(a => a.status === 'new').length, change: 15, trend: "up", icon_name: "FileText", icon: FileText, sparkline_data: [] },
    { label: "Interviews Scheduled", value: applications.filter(a => a.status === 'interview').length, change: 5, trend: "up", icon_name: "UserCheck", icon: UserCheck, sparkline_data: [] },
  ];

  return (
    <div className="grid gap-6 md:grid-cols-3 mb-8">
      {metrics.map((metric, index) => (
        <MetricCard key={index} metric={metric} />
      ))}
    </div>
  );
};

export default HRAgentMetrics;