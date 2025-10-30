import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { mockRecommendations } from '@/config/ceoMockData';
import RecommendationCard from './RecommendationCard';

const AIRecommendations: React.FC = () => {
  return (
    <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white h-full flex flex-col">
      <CardHeader>
        <CardTitle className="text-xl font-semibold">Smart Suggestions 💡</CardTitle>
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