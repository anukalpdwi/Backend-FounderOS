import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Mail } from 'lucide-react';

interface CEOEmailComposerCardProps {
  onComposeEmailClick: () => void;
}

const CEOEmailComposerCard: React.FC<CEOEmailComposerCardProps> = ({ onComposeEmailClick }) => {
  return (
    <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white p-8 text-center max-w-2xl mx-auto">
      <CardHeader className="flex flex-col items-center justify-center space-y-4">
        <Mail className="h-20 w-20 text-purple-500 animate-pulse-slow" />
        <CardTitle className="text-3xl font-bold">Compose Important Email</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <p className="text-lg text-gray-300">
          Draft and send executive communications with AI assistance.
        </p>
        <Button
          className="w-full sm:w-auto px-8 py-3 text-lg bg-purple-600 hover:bg-purple-700 text-white rounded-lg shadow-glow-blue"
          onClick={onComposeEmailClick}
        >
          Compose Email
        </Button>
      </CardContent>
    </Card>
  );
};

export default CEOEmailComposerCard;