import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Settings2 } from 'lucide-react';
import { mockNews } from '@/config/ceoMockData';
import NewsItem from './NewsItem';
import { NewsItem as NewsItemType } from '@/types';
import Modal from '@/components/common/Modal';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { showSuccess } from '@/utils/toast';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'; // Import ScrollBar

const IndustryNewsFeed: React.FC = () => {
  const [filterCategory, setFilterCategory] = React.useState('all');
  const [isNewsModalOpen, setIsNewsModalOpen] = React.useState(false);
  const [selectedNews, setSelectedNews] = React.useState<NewsItemType | null>(null);

  const filteredNews = mockNews.filter(news =>
    filterCategory === 'all' || news.category === filterCategory
  ).sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime());

  const handleReadMore = (news: NewsItemType) => {
    setSelectedNews(news);
    setIsNewsModalOpen(true);
  };

  const handleCustomizeFeed = () => {
    showSuccess("Opening feed customization settings!");
    // In a real app, this would open a settings modal for news feed preferences
  };

  return (
    <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white h-full flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-xl font-semibold">Industry News 📰</CardTitle>
        <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white" onClick={handleCustomizeFeed}>
          <Settings2 className="h-5 w-5" />
        </Button>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col p-0">
        <Tabs value={filterCategory} onValueChange={setFilterCategory} className="w-full p-4 pb-0">
          <ScrollArea className="w-full whitespace-nowrap pb-2">
            <TabsList className="inline-flex h-auto bg-white/5 border border-gray-700 text-gray-300">
              <TabsTrigger value="all" className="data-[state=active]:bg-fos-blue data-[state=active]:text-white">All</TabsTrigger>
              <TabsTrigger value="startup" className="data-[state=active]:bg-fos-blue data-[state=active]:text-white">Startups</TabsTrigger>
              <TabsTrigger value="tech" className="data-[state=active]:bg-fos-blue data-[state=active]:text-white">Tech</TabsTrigger>
              <TabsTrigger value="ai" className="data-[state=active]:bg-fos-blue data-[state=active]:text-white">AI</TabsTrigger>
              <TabsTrigger value="funding" className="data-[state=active]:bg-fos-blue data-[state=active]:text-white">Funding</TabsTrigger>
              <TabsTrigger value="market" className="data-[state=active]:bg-fos-blue data-[state=active]:text-white">Market</TabsTrigger>
              <TabsTrigger value="your_industry" className="data-[state=active]:bg-fos-blue data-[state=active]:text-white">Your Industry</TabsTrigger>
            </TabsList>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </Tabs>
        <ScrollArea className="flex-1 p-4 space-y-4 custom-scrollbar">
          {filteredNews.length > 0 ? (
            filteredNews.map((news) => (
              <NewsItem key={news.id} news={news} onReadMore={handleReadMore} />
            ))
          ) : (
            <p className="text-gray-400 text-center py-8">No news found for this category.</p>
          )}
        </ScrollArea>
      </CardContent>

      <Modal
        isOpen={isNewsModalOpen}
        onClose={() => setIsNewsModalOpen(false)}
        title={selectedNews?.title || "News Article"}
        description={selectedNews?.source ? `${selectedNews.source} • ${formatDistanceToNow(selectedNews.publishedAt, { addSuffix: true })}` : undefined}
      >
        {selectedNews && (
          <div className="space-y-4">
            <p className="text-gray-300 text-sm">{selectedNews.summary}</p>
            <p className="text-gray-400 text-xs">
              *This is a simulated full article view. In a real application, this would fetch the full content.*
            </p>
            <ReactMarkdown remarkPlugins={[remarkGfm]} className="prose prose-invert max-w-none text-gray-200">
              {`
**AI Summary (TL;DR):**
- Key takeaway 1: ${selectedNews.title.substring(0, 20)}...
- Key takeaway 2: Relevant to ${selectedNews.category} sector.
- Key takeaway 3: Published by ${selectedNews.source}.

**Full Article Content (Simulated):**
Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.

[Link to original article](${selectedNews.url})
              `}
            </ReactMarkdown>
            <div className="flex justify-end space-x-2 mt-4">
              <Button variant="outline" className="bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15" onClick={() => showSuccess("Article saved!")}>
                <Bookmark className="h-4 w-4 mr-2" /> Save
              </Button>
              <Button className="bg-fos-blue hover:bg-blue-700 text-white rounded-lg" onClick={() => window.open(selectedNews.url, '_blank')}>
                <ExternalLink className="h-4 w-4 mr-2" /> View Original
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </Card>
  );
};

export default IndustryNewsFeed;