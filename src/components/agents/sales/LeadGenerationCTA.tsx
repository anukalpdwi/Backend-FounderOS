import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Target } from 'lucide-react';

interface LeadGenerationCTAProps {
  onGenerateLeadsClick: () => void;
}

const LeadGenerationCTA: React.FC<LeadGenerationCTAProps> = ({ onGenerateLeadsClick }) => {
  return (
    <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white p-8 text-center max-w-2xl mx-auto my-16">
      <CardHeader className="flex flex-col items-center justify-center space-y-4">
        <Target className="h-20 w-20 text-fos-blue animate-pulse-slow" />
        <CardTitle className="text-3xl font-bold">Ready to find your next customers?</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <p className="text-lg text-gray-300">
          Tell me what you're looking for and I'll handle the rest.
        </p>
        <Button
          className="w-full sm:w-auto px-8 py-3 text-lg bg-fos-blue hover:bg-blue-700 text-white rounded-lg shadow-glow-blue"
          onClick={onGenerateLeadsClick}
        >
          Generate Leads
        </Button>
      </CardContent>
    </Card>
  );
};

export default LeadGenerationCTA;