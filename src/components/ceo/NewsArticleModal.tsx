import React from 'react';
import Modal from '@/components/common/Modal';
import { NewsItem } from '@/types';
import { Button } from '@/components/ui/button';
import { Bookmark, Share2, ExternalLink } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { formatDistanceToNow } from 'date-fns';
import { showSuccess } from '@/utils/toast';
import { useAppStore } from '@/lib/store'; // Import useAppStore

interface NewsArticleModalProps {
  isOpen: boolean;
  onClose: () => void;
  article: NewsItem | null;
}

const NewsArticleModal: React.FC<NewsArticleModalProps> = ({ isOpen, onClose, article }) => {
  const { saveNews } = useAppStore(); // Get saveNews action

  if (!article) return null;

  const handleSave = () => {
    saveNews(article.id);
  };
  const handleShare = () => showSuccess("Article shared!");

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={article.title}
      description={`${article.source} • ${formatDistanceToNow(article.publishedAt, { addSuffix: true })}`}
    >
      <div className="space-y-4">
        <p className="text-gray-300 text-sm">{article.summary}</p>
        <p className="text-gray-400 text-xs">
          *This is a simulated full article view. In a real application, this would fetch the full content.*
        </p>
        <ReactMarkdown remarkPlugins={[remarkGfm]} className="prose prose-invert max-w-none text-gray-200">
          {article.fullcontent || `
**AI Summary (TL;DR):**
- Key takeaway 1: The article discusses ${article.title.toLowerCase().substring(0, Math.min(article.title.length, 50))}...
- Key takeaway 2: It highlights trends in the ${article.category} sector.
- Key takeaway 3: Published by ${article.source}, offering insights into current market dynamics.

**Full Article Content (Simulated):**
Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.

Proin eget tortor risus. Curabitur non nulla sit amet nisl tempus convallis quis ac lectus. Nulla porttitor accumsan tincidunt. Curabitur non nulla sit amet nisl tempus convallis quis ac lectus. Praesent sapien massa, convallis a sagittis vitae, feugiat sit amet quam.

[Link to original article](${article.url})
          `}
        </ReactMarkdown>
        <div className="flex justify-end space-x-2 mt-4">
          <Button variant="outline" className="bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15" onClick={handleSave}>
            <Bookmark className="h-4 w-4 mr-2" /> {article.isSaved ? 'Unsave' : 'Save'}
          </Button>
          <Button variant="outline" className="bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15" onClick={handleShare}>
            <Share2 className="h-4 w-4 mr-2" /> Share
          </Button>
          <Button className="bg-fos-blue hover:bg-blue-700 text-white rounded-lg" onClick={() => window.open(article.url, '_blank')}>
            <ExternalLink className="h-4 w-4 mr-2" /> View Original
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default NewsArticleModal;