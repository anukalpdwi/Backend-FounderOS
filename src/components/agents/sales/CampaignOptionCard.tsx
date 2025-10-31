import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CampaignOptionCardProps {
  icon: React.ElementType;
  title: string;
  description: string;
  previewContent: string;
  buttonText: string;
  badgeText?: string;
  onClick: () => void;
  colorClass: string; // e.g., 'text-fos-blue'
  gradientClass: string; // e.g., 'from-blue-500 to-blue-700'
}

const CampaignOptionCard: React.FC<CampaignOptionCardProps> = ({
  icon: Icon,
  title,
  description,
  previewContent,
  buttonText,
  badgeText,
  onClick,
  colorClass,
  gradientClass,
}) => {
  return (
    <Card
      className={cn(
        "relative overflow-hidden bg-gradient-to-br p-6 rounded-xl shadow-lg text-white cursor-pointer transition-all duration-300 ease-in-out",
        gradientClass,
        "hover:scale-[1.02] hover:shadow-2xl"
      )}
      onClick={onClick}
    >
      <div className="absolute inset-0 opacity-20">
        <Icon className="h-full w-full object-cover opacity-10" />
      </div>
      <CardHeader className="relative z-10 flex flex-row items-center justify-between space-y-0 pb-2">
        <div className={cn("p-3 rounded-full bg-white/20 backdrop-blur-sm")}>
          <Icon className={cn("h-6 w-6", colorClass)} />
        </div>
        <CardTitle className="text-xl font-semibold text-white">{title}</CardTitle>
        {badgeText && (
          <Badge className="bg-white/20 text-white backdrop-blur-sm">{badgeText}</Badge>
        )}
      </CardHeader>
      <CardContent className="relative z-10 mt-4 space-y-3">
        <p className="text-sm text-gray-200">{description}</p>
        <div className="bg-white/10 border border-white/20 rounded-md p-3 text-xs text-gray-100 font-mono overflow-auto max-h-24 custom-scrollbar">
          <pre>{previewContent}</pre>
        </div>
        <Button
          variant="secondary"
          className="w-full mt-4 bg-white/20 border border-white/30 text-white hover:bg-white/30 rounded-lg flex items-center justify-center gap-2"
          onClick={onClick}
        >
          {buttonText} <ChevronRight className="h-4 w-4" />
        </Button>
      </CardContent>
    </Card>
  );
};

export default CampaignOptionCard;