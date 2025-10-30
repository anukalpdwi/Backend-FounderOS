import React from 'react';
import { Mic } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const ChatWidget: React.FC = () => {
  const { chatOpen, setChatOpen } = useAppStore();

  if (chatOpen) return null; // Hide widget if chat window is open

  return (
    <Button
      onClick={() => setChatOpen(true)}
      className={cn(
        "fixed bottom-8 right-8 h-16 w-16 rounded-full bg-fos-blue hover:bg-blue-700 text-white shadow-glow-blue flex items-center justify-center transition-all duration-300",
        "animate-pulse-slow" // Custom animation for gentle pulse
      )}
      aria-label="Open chat with Jarvis"
    >
      <Mic className="h-8 w-8" />
    </Button>
  );
};

export default ChatWidget;