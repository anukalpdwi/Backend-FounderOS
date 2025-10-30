import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { useAppStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';

const QuickStatsBar: React.FC = () => {
  const { quickStats } = useAppStore();
  const navigate = useNavigate();

  return (
    <ScrollArea className="w-full whitespace-nowrap rounded-md border bg-card shadow-sm mb-8"> {/* Updated styling */}
      <div className="flex w-max space-x-4 p-4">
        {quickStats.map((stat, index) => {
          const StatIcon = stat.icon;
          return (
            <Card
              key={index}
              className={cn(
                "inline-flex items-center gap-3 p-4 rounded-lg text-card-foreground cursor-pointer transition-all duration-200 hover:scale-[1.03] hover:shadow-md hover:border-primary", // Updated styling
                "min-w-[200px]" // Ensure cards have a minimum width
              )}
              onClick={() => navigate(stat.path)}
            >
              <div className="p-2 rounded-full bg-muted"> {/* Using muted background */}
                <StatIcon className="h-5 w-5 text-primary" /> {/* Using primary for icon color */}
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{stat.label}</p> {/* Using muted-foreground */}
                <p className="text-lg font-bold text-foreground">{stat.value}</p> {/* Using foreground */}
              </div>
            </Card>
          );
        })}
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
};

export default QuickStatsBar;