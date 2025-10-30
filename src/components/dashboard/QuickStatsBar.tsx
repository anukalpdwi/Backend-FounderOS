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
    <ScrollArea className="w-full whitespace-nowrap rounded-md border border-gray-700 bg-white/5 backdrop-blur-lg shadow-lg mb-8">
      <div className="flex w-max space-x-4 p-4">
        {quickStats.map((stat, index) => {
          const StatIcon = stat.icon;
          return (
            <Card
              key={index}
              className={cn(
                "inline-flex items-center gap-3 p-4 rounded-lg bg-white/10 border border-gray-600 text-white cursor-pointer transition-all duration-200 hover:scale-[1.03] hover:shadow-md hover:border-fos-blue",
                "min-w-[200px]" // Ensure cards have a minimum width
              )}
              onClick={() => navigate(stat.path)}
            >
              <div className="p-2 rounded-full bg-white/20">
                <StatIcon className="h-5 w-5 text-fos-blue" />
              </div>
              <div>
                <p className="text-sm text-gray-300">{stat.label}</p>
                <p className="text-lg font-bold">{stat.value}</p>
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