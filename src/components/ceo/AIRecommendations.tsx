import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { mockRecommendations } from '@/config/ceoMockData';
import RecommendationCard from './RecommendationCard';

const AIRecommendations: React.FC = () => {
  return (
    <Card className="text-card-foreground h-full flex flex-col"> {/* Removed direct bg, border, shadow, text-white */}
      <CardHeader>
        <CardTitle className="text-xl font-semibold text-foreground">Smart Suggestions 💡</CardTitle> {/* Updated text color */}
      </CardHeader>
      <CardContent className="flex-1 space-y-4">
        {mockRecommendations.map((rec) => (
          <RecommendationCard key={rec.id} recommendation={rec} />
        ))}
      </CardContent>
    </Card>
  );
};

export default AIRecommendations;