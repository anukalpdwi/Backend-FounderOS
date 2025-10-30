import React from 'react';
import { DollarSign, TrendingUp, Wallet } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { Metric } from '@/types';
import MetricCard from '@/components/dashboard/MetricCard'; // Import the general MetricCard component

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

  const metrics: Metric[] = [
    { label: "Current Balance", value: `$${latestFinancials.current_balance.toLocaleString()}`, change: 0, trend: "up", icon_name: "Wallet", icon: Wallet, sparkline_data: [] },
    { label: "Monthly Burn Rate", value: `$${latestFinancials.monthly_burn_rate.toLocaleString()}`, change: -5, trend: "down", icon_name: "DollarSign", icon: DollarSign, sparkline_data: [] },
    { label: "MRR Growth", value: `${latestFinancials.mrr_growth}%`, change: 2, trend: "up", icon_name: "TrendingUp", icon: TrendingUp, sparkline_data: [] },
  ];

  return (
    <div className="grid gap-6 md:grid-cols-3 mb-8">
      {metrics.map((metric, index) => (
        <MetricCard key={index} metric={metric} />
      ))}
    </div>
  );
};

export default CFOMetrics;