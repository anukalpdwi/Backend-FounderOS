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
    <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white h-full flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-xl font-semibold">Strategic Insights</CardTitle>
        <Lightbulb className="h-6 w-6 text-fos-yellow" />
      </CardHeader>
      <CardContent className="flex-1 flex flex-col justify-between">
        {insights.length > 0 ? (
          <ul className="list-disc list-inside space-y-2 text-gray-300 mb-4">
            {insights.map((insight, index) => (
              <li key={index}>{insight}</li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-400 text-center py-8">No new strategic insights at the moment.</p>
        )}
        {onGenerateMore && (
          <Button
            variant="outline"
            className="w-full mt-auto bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15 hover:text-white rounded-lg"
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