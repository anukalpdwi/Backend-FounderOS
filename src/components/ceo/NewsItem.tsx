import React from 'react';
import { NewsItem as NewsItemType } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Bookmark, Share2, ExternalLink } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { showSuccess } from '@/utils/toast';

interface NewsItemProps {
  news: NewsItemType;
  onReadMore: (news: NewsItemType) => void;
}

const NewsItem: React.FC<NewsItemProps> = ({ news, onReadMore }) => {
  const getCategoryBadgeClass = (category: NewsItemType['category']) => {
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

  const handleSave = () => showSuccess("News item saved!");
  const handleShare = () => showSuccess("News item shared!");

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
          <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white" onClick={handleSave}>
            <Bookmark className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white" onClick={handleShare}>
            <Share2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default NewsItem;