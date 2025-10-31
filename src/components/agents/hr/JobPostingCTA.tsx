import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Briefcase } from 'lucide-react';

interface JobPostingCTAProps {
  onPostJobClick: () => void;
}

const JobPostingCTA: React.FC<JobPostingCTAProps> = ({ onPostJobClick }) => {
  return (
    <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white p-8 text-center max-w-2xl mx-auto my-16">
      <CardHeader className="flex flex-col items-center justify-center space-y-4">
        <Briefcase className="h-20 w-20 text-orange-500 animate-pulse-slow" />
        <CardTitle className="text-3xl font-bold">Ready to expand your team?</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <p className="text-lg text-gray-300">
          I can help you draft and post new job openings across multiple platforms.
        </p>
        <Button
          className="w-full sm:w-auto px-8 py-3 text-lg bg-orange-600 hover:bg-orange-700 text-white rounded-lg shadow-glow-yellow"
          onClick={onPostJobClick}
        >
          Post New Job
        </Button>
      </CardContent>
    </Card>
  );
};

export default JobPostingCTA;