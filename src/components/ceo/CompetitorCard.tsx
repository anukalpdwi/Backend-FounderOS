import React from 'react';
import { Competitor as CompetitorType } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ExternalLink } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { showSuccess } from '@/utils/toast';

interface CompetitorCardProps {
  competitor: CompetitorType;
}

const CompetitorCard: React.FC<CompetitorCardProps> = ({ competitor }) => {
  const handleViewProfile = () => {
    showSuccess(`Viewing full profile for ${competitor.name}!`);
    // In a real app, this would navigate to a competitor profile page or open a detailed modal
  };

  return (
    <div className="flex items-center justify-between p-4 border border-gray-700 rounded-lg bg-white/5">
      <div className="flex items-center gap-3">
        <img src={competitor.logoUrl} alt={`${competitor.name} logo`} className="h-8 w-8 rounded-md" />
        <div>
          <h3 className="font-semibold text-white">{competitor.name}</h3>
          <p className="text-sm text-gray-300 line-clamp-1">{competitor.recentActivity}</p>
          <p className="text-xs text-gray-400">Updated {formatDistanceToNow(competitor.lastUpdated, { addSuffix: true })}</p>
        </div>
      </div>
      <Button variant="ghost" size="sm" className="text-fos-blue hover:bg-white/10" onClick={handleViewProfile}>
        View Profile <ExternalLink className="h-3 w-3 ml-1" />
      </Button>
    </div>
  );
};

export default CompetitorCard;