import React from 'react';
import { X, Minimize2, Volume2, Settings, Mic, Send, Trash2 } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import MessageDisplay from './MessageDisplay';
import { sendAIQuery } from '@/lib/api'; // Import the API function

const ChatWindow: React.FC = () => {
  const { chatOpen, setChatOpen, chatMessages, addChatMessage, clearChatMessages } = useAppStore();
  const [messageInput, setMessageInput] = React.useState('');
  const [isRecording, setIsRecording] = React.useState(false);
  const [isTyping, setIsTyping] = React.useState(false);

  const handleSendMessage = async () => {
    if (messageInput.trim()) {
      const userMessage = messageInput;
      addChatMessage({
        id: Date.now().toString(),
        role: 'user',
        content: userMessage,
        timestamp: new Date(),
      });
      setMessageInput('');
      setIsTyping(true);

      try {
        const aiResponse = await sendAIQuery(userMessage);
        addChatMessage({
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: aiResponse.response || "I'm still under development, but I'm listening!",
          timestamp: new Date(),
        });
      } catch (error) {
        console.error("Error sending AI query:", error);
        addChatMessage({
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: "I'm sorry, I couldn't process your request at the moment. Please try again.",
          timestamp: new Date(),
        });
      } finally {
        setIsTyping(false);
      }
    }
  };

  const handleVoiceInput = async () => {
    setIsRecording(!isRecording);
    if (!isRecording) {
      console.log("Starting voice recording...");
      // Placeholder for Web Speech API integration
      // For now, simulate transcription and send to AI
      setIsTyping(true);
      try {
        const transcribedText = "This is a simulated voice input."; // Replace with actual speech-to-text
        addChatMessage({
          id: Date.now().toString(),
          role: 'user',
          content: transcribedText,
          timestamp: new Date(),
        });

        const aiResponse = await sendAIQuery(transcribedText);
        addChatMessage({
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: aiResponse.response || `I heard: "${transcribedText}". How can I help further?`,
          timestamp: new Date(),
        });
      } catch (error) {
        console.error("Error processing voice input:", error);
        addChatMessage({
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: "I'm sorry, I couldn't process your voice input. Please try again.",
          timestamp: new Date(),
        });
      } finally {
        setIsRecording(false);
        setIsTyping(false);
      }
    } else {
      console.log("Stopping voice recording.");
    }
  };

  return (
    <div
      className={cn(
        "fixed bottom-8 left-8 h-[600px] bg-card border border-border rounded-xl shadow-2xl flex flex-col transition-all duration-300 z-50", // Updated styling
        "w-[calc(100vw-2rem)] max-w-sm md:w-[400px]", // Responsive width: full width minus padding on small screens, max-w-sm, then fixed 400px on md+
        "right-1/2 translate-x-1/2 md:right-auto md:translate-x-0", // Center on small, left on md+
        !chatOpen && "scale-0 opacity-0"
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border"> {/* Updated border */}
        <h3 className="text-lg font-semibold text-foreground">Jarvis AI Assistant</h3> {/* Updated text color */}
        <div className="flex items-center space-x-2">
          <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground hover:bg-accent" aria-label="Toggle voice output"> {/* Updated colors */}
            <Volume2 className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground hover:bg-accent" aria-label="Chat settings"> {/* Updated colors */}
            <Settings className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground hover:bg-accent" onClick={() => setChatOpen(false)} aria-label="Minimize chat"> {/* Updated colors */}
            <Minimize2 className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground hover:bg-accent" onClick={() => setChatOpen(false)} aria-label="Close chat"> {/* Updated colors */}
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Message Area */}
      <ScrollArea className="flex-1 p-4 space-y-4 custom-scrollbar">
        {chatMessages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground text-center"> {/* Updated text color */}
            <Mic className="h-12 w-12 mb-4" />
            <p>Start a conversation with Jarvis!</p>
            <p className="text-sm">Try "What's my MRR?" or "Generate 10 leads."</p>
          </div>
        )}
        {chatMessages.map((msg) => (
          <MessageDisplay key={msg.id} message={msg} />
        ))}
        {isTyping && (
          <div className="flex items-center space-x-2 text-muted-foreground text-sm"> {/* Updated text color */}
            <span className="animate-pulse">Jarvis is typing...</span>
          </div>
        )}
      </ScrollArea>

      {/* Input Area */}
      <div className="p-4 border-t border-border flex items-center space-x-2"> {/* Updated border */}
        <Button
          variant="ghost"
          size="icon"
          className={cn(
            "text-muted-foreground hover:text-foreground hover:bg-accent", // Updated colors
            isRecording && "text-destructive animate-pulse" // Using destructive for recording
          )}
          onClick={handleVoiceInput}
          aria-label={isRecording ? "Stop recording" : "Start voice input"}
        >
          <Mic className="h-5 w-5" />
        </Button>
        <Input
          type="text"
          placeholder="Type your message..."
          className="flex-1 bg-input border-input text-foreground placeholder:text-muted-foreground rounded-lg focus:border-primary focus:ring-1 focus:ring-primary" // Updated colors
          value={messageInput}
          onChange={(e) => setMessageInput(e.target.value)}
          onKeyPress={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSendMessage();
            }
          }}
        />
        <Button
          variant="ghost"
          size="icon"
          className="text-muted-foreground hover:text-foreground hover:bg-accent" // Updated colors
          onClick={handleSendMessage}
          aria-label="Send message"
        >
          <Send className="h-5 w-5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="text-muted-foreground hover:text-destructive hover:bg-accent" // Updated colors
          onClick={clearChatMessages}
          aria-label="Clear conversation"
        >
          <Trash2 className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
};

export default ChatWindow;