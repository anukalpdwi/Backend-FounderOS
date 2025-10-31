import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText } from 'lucide-react';

interface CEOReportGenerationCTAProps {
  onGenerateReportClick: () => void;
}

const CEOReportGenerationCTA: React.FC<CEOReportGenerationCTAProps> = ({ onGenerateReportClick }) => {
  return (
    <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white p-8 text-center max-w-2xl mx-auto my-16">
      <CardHeader className="flex flex-col items-center justify-center space-y-4">
        <FileText className="h-20 w-20 text-fos-blue animate-pulse-slow" />
        <CardTitle className="text-3xl font-bold">Need an executive report?</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <p className="text-lg text-gray-300">
          I can generate comprehensive CEO reports tailored to your strategic needs.
        </p>
        <Button
          className="w-full sm:w-auto px-8 py-3 text-lg bg-fos-blue hover:bg-blue-700 text-white rounded-lg shadow-glow-blue"
          onClick={onGenerateReportClick}
        >
          Generate CEO Report
        </Button>
      </CardContent>
    </Card>
  );
};

export default CEOReportGenerationCTA;