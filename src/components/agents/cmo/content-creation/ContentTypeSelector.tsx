import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ContentTypeCard, Content } from '@/types';
import { PenLine, Megaphone, Mail, Film, MessageSquareText } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

interface ContentTypeSelectorProps {
  onSelectContentType: (type: Content['content_type']) => void;
}

const contentTypeCards: ContentTypeCard[] = [
  {
    type: "blog",
    label: "Write a Blog Post",
    description: "Long-form content for your blog",
    wordCount: "~1,500 words",
    timeEstimate: "Takes 2 minutes",
    icon: PenLine,
  },
  {
    type: "social",
    label: "Create Social Posts",
    description: "Twitter, LinkedIn, Instagram ready",
    wordCount: "Multiple platforms",
    timeEstimate: "Takes 1 minute",
    icon: Megaphone,
    badge: "Most Popular",
  },
  {
    type: "email",
    label: "Write a Newsletter",
    description: "Engage your email subscribers",
    wordCount: "~800 words",
    timeEstimate: "Takes 2 minutes",
    icon: Mail,
  },
  {
    type: "video_script",
    label: "Write Video Script",
    description: "YouTube, TikTok, Reels",
    wordCount: "~500 words",
    timeEstimate: "Takes 1 minute",
    icon: Film,
  },
  {
    type: "twitter_thread",
    label: "Create Twitter Thread",
    description: "Multi-tweet story",
    wordCount: "8-12 tweets",
    timeEstimate: "Takes 1 minute",
    icon: MessageSquareText,
  },
];

const ContentTypeSelector: React.FC<ContentTypeSelectorProps> = ({ onSelectContentType }) => {
  return (
    <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white p-6 max-w-5xl mx-auto my-8">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-bold">Select Content Type</CardTitle>
        <p className="text-gray-300 mt-2">Choose what you want your CMO Agent to create.</p>
      </CardHeader>
      <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
        {contentTypeCards.map((card) => {
          const IconComponent = card.icon;
          return (
            <div
              key={card.type}
              className={cn(
                "relative p-5 border border-gray-700 rounded-xl bg-white/5 hover:bg-white/10 transition-all duration-200 cursor-pointer",
                "hover:scale-[1.02] hover:shadow-lg hover:border-purple-500"
              )}
              onClick={() => onSelectContentType(card.type)}
            >
              {card.badge && (
                <Badge className="absolute top-3 right-3 bg-purple-600 text-white text-xs px-2 py-1 rounded-full">
                  {card.badge}
                </Badge>
              )}
              <div className="flex items-center gap-4 mb-3">
                <IconComponent className="h-8 w-8 text-purple-400" />
                <h3 className="text-xl font-semibold text-white">{card.label}</h3>
              </div>
              <p className="text-sm text-gray-300 mb-2">{card.description}</p>
              <div className="text-xs text-gray-400 space-y-1">
                <p>{card.wordCount}</p>
                <p>{card.timeEstimate}</p>
              </div>
              <Button
                variant="outline"
                className="w-full mt-4 bg-white/10 border-gray-600 text-white hover:bg-white/20 rounded-lg"
              >
                Select
              </Button>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
};

export default ContentTypeSelector;