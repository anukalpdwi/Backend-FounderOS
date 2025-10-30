import React from 'react';
import { Metric } from '@/types';
import MetricCard from './MetricCard';
import { useAppStore } from '@/lib/store';

// Mock data for sparklines (replace with real data from API/store later)
const generateSparklineData = () => {
  return Array.from({ length: 7 }, (_, i) => ({
    name: `Day ${i + 1}`,
    value: Math.floor(Math.random() * 100) + 50,
  }));
};

const MetricsBar: React.FC = () => {
  const { metrics } = useAppStore();

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
      {metrics.map((metric, index) => (
        <MetricCard key={index} metric={metric} data={generateSparklineData()} />
      ))}
    </div>
  );
};

export default MetricsBar;