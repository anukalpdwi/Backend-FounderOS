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
      case 'startup': return 'bg-purple-500/20 text-purple-300';
      case 'tech': return 'bg-blue-500/20 text-blue-300';
      case 'funding': return 'bg-green-500/20 text-green-300';
      case 'ai': return 'bg-indigo-500/20 text-indigo-300';
      case 'market': return 'bg-yellow-500/20 text-yellow-300';
      case 'your_industry': return 'bg-fos-blue/20 text-fos-blue';
      default: return 'bg-gray-500/20 text-gray-300';
    }
  };

  const handleShareClick = () => {
    onShare(news);
    showSuccess("News item shared!");
  };

  return (
    <div className="p-4 border border-gray-700 rounded-lg bg-white/5 space-y-2">
      <Badge className={cn("text-xs font-normal", getCategoryBadgeClass(news.category))}>
        {news.category.replace(/_/g, ' ').replace(/\b\w/g, char => char.toUpperCase())}
      </Badge>
      <h3 className="font-bold text-white text-lg cursor-pointer hover:underline" onClick={() => onReadMore(news)}>
        {news.title}
      </h3>
      <p className="text-xs text-gray-400">
        {news.source} • {formatDistanceToNow(news.publishedAt, { addSuffix: true })}
      </p>
      <p className="text-sm text-gray-300 line-clamp-2">{news.summary}</p>
      <div className="flex items-center justify-between pt-2 border-t border-gray-800 mt-2">
        <Button variant="ghost" size="sm" className="text-fos-blue hover:bg-white/10" onClick={() => onReadMore(news)}>
          Read More <ExternalLink className="h-3 w-3 ml-1" />
        </Button>
        <div className="flex space-x-2">
          <Button variant="ghost" size="icon" className={cn("text-gray-400 hover:text-white", isSaved && "text-fos-blue")} onClick={() => onSave(news.id)}>
            <Bookmark className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white" onClick={handleShareClick}>
            <Share2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default NewsCard;