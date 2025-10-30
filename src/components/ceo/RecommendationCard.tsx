import React from 'react';
import { RecommendationItem as RecommendationItemType } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Sparkles } from 'lucide-react';

interface RecommendationCardProps {
  recommendation: RecommendationItemType;
}

const RecommendationCard: React.FC<RecommendationCardProps> = ({ recommendation }) => {
  return (
    <div className="p-4 border border-gray-700 rounded-lg bg-white/5 space-y-2">
      <h3 className="font-semibold text-white flex items-center gap-2">
        <Sparkles className="h-5 w-5 text-purple-400" /> {recommendation.title}
      </h3>
      <p className="text-sm text-gray-300">
        <span className="font-medium">Why:</span> {recommendation.why}
      </p>
      <Button
        className="w-full mt-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg shadow-glow-blue"
        onClick={recommendation.buttonAction}
      >
        {recommendation.buttonText}
      </Button>
    </div>
  );
};

export default RecommendationCard;