import React from 'react';
import { MessageSquare, Mic } from 'lucide-react'; // Import MessageSquare for chat icon
import { useAppStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge'; // Import Badge

const ChatWidget: React.FC = () => {
  const { chatOpen, setChatOpen } = useAppStore();

  if (chatOpen) return null; // Hide widget if chat window is open

  return (
    <Button
      onClick={() => setChatOpen(true)}
      className={cn(
        "fixed bottom-8 left-8 h-16 w-16 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center transition-all duration-300", // Updated colors and shadow
        "animate-pulse-slow group relative" // Custom animation for gentle pulse, and relative for badge positioning
      )}
      aria-label="Open chat with Jarvis"
    >
      <MessageSquare className="h-8 w-8" /> {/* Changed icon to MessageSquare */}
      <Badge
        variant="secondary"
        className="absolute -top-2 -right-2 px-2 py-1 text-xs font-semibold bg-secondary text-secondary-foreground rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-300" // Updated colors
      >
        Ask Jarvis
      </Badge>
    </Button>
  );
};

export default ChatWidget;