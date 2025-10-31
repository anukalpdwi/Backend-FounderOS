import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Megaphone } from 'lucide-react';

interface ContentCreationCTAProps {
  onGenerateContentClick: () => void;
}

const ContentCreationCTA: React.FC<ContentCreationCTAProps> = ({ onGenerateContentClick }) => {
  return (
    <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white p-8 text-center max-w-2xl mx-auto my-16">
      <CardHeader className="flex flex-col items-center justify-center space-y-4">
        <Megaphone className="h-20 w-20 text-purple-500 animate-pulse-slow" />
        <CardTitle className="text-3xl font-bold">Ready to create engaging content?</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <p className="text-lg text-gray-300">
          Tell me your topic and I'll draft posts, blogs, or emails for you.
        </p>
        <Button
          className="w-full sm:w-auto px-8 py-3 text-lg bg-purple-600 hover:bg-purple-700 text-white rounded-lg shadow-glow-blue"
          onClick={onGenerateContentClick}
        >
          Generate Content
        </Button>
      </CardContent>
    </Card>
  );
};

export default ContentCreationCTA;