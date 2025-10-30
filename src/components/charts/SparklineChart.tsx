import React from 'react';
import { LineChart, Line, ResponsiveContainer } from 'recharts';
import { cn } from '@/lib/utils';

interface SparklineChartProps {
  data: { name: string; value: number }[];
  index: string;
  categories: string[];
  colors: string[];
  className?: string;
}

const SparklineChart: React.FC<SparklineChartProps> = ({
  data,
  index,
  categories,
  colors,
  className,
}) => {
  return (
    <div className={cn("h-full w-full", className)}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 5, right: 0, left: 0, bottom: 5 }}>
          {categories.map((category, i) => (
            <Line
              key={category}
              type="monotone"
              dataKey="value" // Assuming 'value' is the data key for sparklines
              stroke={colors[i % colors.length]}
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default SparklineChart;