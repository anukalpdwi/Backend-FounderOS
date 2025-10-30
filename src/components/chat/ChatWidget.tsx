import React from 'react';
import { MessageSquare } from 'lucide-react'; // Import MessageSquare for chat icon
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
        "fixed bottom-8 left-8 h-14 w-14 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center transition-all duration-300 hover:bg-primary/90", // Updated styling
        "group relative" // For badge positioning
      )}
      aria-label="Open chat with Jarvis"
    >
      <MessageSquare className="h-7 w-7" /> {/* Adjusted icon size */}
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