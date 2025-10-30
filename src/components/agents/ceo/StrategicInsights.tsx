import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Lightbulb } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface StrategicInsightsProps {
  insights: string[];
  onGenerateMore?: () => void;
}

const StrategicInsights: React.FC<StrategicInsightsProps> = ({ insights, onGenerateMore }) => {
  return (
    <Card className="text-card-foreground h-full flex flex-col"> {/* Removed direct bg, border, shadow, text-white */}
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-xl font-semibold text-foreground">Strategic Insights</CardTitle> {/* Updated text color */}
        <Lightbulb className="h-6 w-6 text-fos-yellow" />
      </CardHeader>
      <CardContent className="flex-1 flex flex-col justify-between">
        {insights.length > 0 ? (
          <ul className="list-disc list-inside space-y-2 text-muted-foreground mb-4"> {/* Updated text color */}
            {insights.map((insight, index) => (
              <li key={index}>{insight}</li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground text-center py-8">No new strategic insights at the moment.</p> {/* Updated text color */}
        )}
        {onGenerateMore && (
          <Button
            variant="outline"
            className="w-full mt-auto" // Using default outline button
            onClick={onGenerateMore}
          >
            Generate More Insights
          </Button>
        )}
      </CardContent>
    </Card>
  );
};

export default StrategicInsights;