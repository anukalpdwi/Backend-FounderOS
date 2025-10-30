import React from 'react';
import { Metric } from '@/types';
import MetricCard from './MetricCard';
import { useAppStore } from '@/lib/store';

const MetricsBar: React.FC = () => {
  const { metrics } = useAppStore();

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
      {metrics.map((metric, index) => (
        <MetricCard key={index} metric={metric} />
      ))}
    </div>
  );
};

export default MetricsBar;