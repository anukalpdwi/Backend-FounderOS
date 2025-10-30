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
    <div className="p-4 border border-border rounded-lg bg-muted space-y-2"> {/* Updated styling */}
      <h3 className="font-semibold text-foreground flex items-center gap-2"> {/* Updated text color */}
        <Sparkles className="h-5 w-5 text-fos-purple" /> {recommendation.title}
      </h3>
      <p className="text-sm text-muted-foreground"> {/* Updated text color */}
        <span className="font-medium text-foreground">Why:</span> {recommendation.why} {/* Updated strong text color */}
      </p>
      <Button
        className="w-full mt-3 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg" // Using primary button
        onClick={recommendation.buttonAction}
      >
        {recommendation.buttonText}
      </Button>
    </div>
  );
};

export default RecommendationCard;