import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, ResponsiveContainer } from 'recharts';
import { cn } from '@/lib/utils';
import { ArrowDownRight, ArrowUpRight, DollarSign, Users, Target, Rocket, TrendingUp } from 'lucide-react';
import { CEOMetric } from '@/types';
import { useNavigate } from 'react-router-dom';

interface CEOMetricCardProps {
  metric: CEOMetric;
}

const iconMap: { [key: string]: React.ElementType } = {
  Runway: Rocket,
  MRR: DollarSign,
  "Team Productivity": Users,
  "Growth Score": TrendingUp,
};

const CEOMetricCard: React.FC<CEOMetricCardProps> = ({ metric }) => {
  const navigate = useNavigate();
  const IconComponent = iconMap[metric.label] || Target; // Fallback icon

  const isUp = metric.trendText.includes('↑');
  const TrendIcon = isUp ? ArrowUpRight : ArrowDownRight;
  const trendColorClass = metric.trendColor;

  const handleClick = () => {
    if (metric.path) {
      navigate(metric.path);
    }
  };

  return (
    <Card
      className={cn(
        "text-card-foreground cursor-pointer transition-all duration-200 hover:scale-[1.02] hover:shadow-md", // Removed direct bg, border, shadow, text-white
        metric.path && "hover:border-primary" // Using primary for hover border
      )}
      onClick={handleClick}
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{metric.label}</CardTitle> {/* Updated text color */}
        <div className={cn("p-2 rounded-full", metric.trendColor.replace('text-', 'bg-') + '/20')}>
          <IconComponent className={cn("h-4 w-4", trendColorClass)} />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold mb-2 text-foreground">{metric.value}</div> {/* Updated text color */}
        <div className="flex items-center text-sm">
          <TrendIcon className={cn("h-4 w-4 mr-1", trendColorClass)} />
          <span className={cn("font-medium", trendColorClass)}>{metric.trendText}</span>
        </div>
        {metric.chartData && metric.chartData.length > 0 && (
          <div className="h-[50px] w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={metric.chartData} margin={{ top: 5, right: 0, left: 0, bottom: 5 }}>
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke={metric.chartColor || "hsl(var(--primary))"} // Using primary as fallback
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default CEOMetricCard;