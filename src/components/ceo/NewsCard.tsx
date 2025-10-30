import React from 'react';
import { NewsItem } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Bookmark, Share2, ExternalLink, Sparkles } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { showSuccess } from '@/utils/toast';

interface NewsCardProps {
  news: NewsItem;
  onReadMore: (news: NewsItem) => void;
  onSave: (newsId: string) => void;
  onShare: (news: NewsItem) => void;
  isSaved?: boolean;
}

const NewsCard: React.FC<NewsCardProps> = ({ news, onReadMore, onSave, onShare, isSaved = false }) => {
  const getCategoryBadgeClass = (category: NewsItem['category']) => {
    switch (category) {
      case 'startup': return 'bg-fos-purple/20 text-fos-purple';
      case 'tech': return 'bg-fos-blue/20 text-fos-blue';
      case 'funding': return 'bg-fos-green/20 text-fos-green';
      case 'ai': return 'bg-indigo-500/20 text-indigo-300';
      case 'market': return 'bg-fos-yellow/20 text-fos-yellow';
      case 'your_industry': return 'bg-primary/20 text-primary'; // Using primary for 'your_industry'
      default: return 'bg-muted text-muted-foreground'; // Fallback to muted
    }
  };

  const handleShareClick = () => {
    onShare(news);
    showSuccess("News item shared!");
  };

  return (
    <div className="p-4 border border-border rounded-lg bg-muted space-y-2"> {/* Updated styling */}
      <Badge className={cn("text-xs font-normal", getCategoryBadgeClass(news.category))}>
        {news.category.replace(/_/g, ' ').replace(/\b\w/g, char => char.toUpperCase())}
      </Badge>
      <h3 className="font-bold text-foreground text-lg cursor-pointer hover:underline" onClick={() => onReadMore(news)}> {/* Updated text color */}
        {news.title}
      </h3>
      <p className="text-xs text-muted-foreground"> {/* Updated text color */}
        {news.source} • {formatDistanceToNow(news.publishedAt, { addSuffix: true })}
      </p>
      <p className="text-sm text-muted-foreground line-clamp-2">{news.summary}</p> {/* Updated text color */}
      <div className="flex items-center justify-between pt-2 border-t border-border mt-2"> {/* Updated border */}
        <Button variant="ghost" size="sm" className="text-primary hover:bg-accent" onClick={() => onReadMore(news)}> {/* Using primary for link */}
          Read More <ExternalLink className="h-3 w-3 ml-1" />
        </Button>
        <div className="flex space-x-2">
          <Button variant="ghost" size="icon" className={cn("text-muted-foreground hover:text-foreground", isSaved && "text-primary")} onClick={() => onSave(news.id)}> {/* Updated colors */}
            <Bookmark className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground" onClick={handleShareClick}> {/* Updated colors */}
            <Share2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default NewsCard;