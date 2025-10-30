import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Settings2 } from 'lucide-react';
import NewsCard from './NewsCard';
import { NewsItem } from '@/types';
import { showSuccess } from '@/utils/toast';
import AutoScrollingScrollArea from '@/components/common/AutoScrollingScrollArea'; // Import the new component

interface IndustryNewsFeedProps {
  news: NewsItem[];
  onReadMore: (news: NewsItem) => void;
  onSave: (newsId: string) => void;
  onShare: (news: NewsItem) => void;
}

const IndustryNewsFeed: React.FC<IndustryNewsFeedProps> = ({ news, onReadMore, onSave, onShare }) => {
  const [filterCategory, setFilterCategory] = React.useState('all');

  const filteredNews = news.filter(item =>
    filterCategory === 'all' || item.category === filterCategory
  ).sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime());

  const handleCustomizeFeed = () => {
    showSuccess("Opening feed customization settings!");
    // In a real app, this would open a settings modal for news feed preferences
  };

  return (
    <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white h-full flex flex-col min-h-[450px] max-h-[600px]">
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
        <AutoScrollingScrollArea className="flex-1 p-4 space-y-4 custom-scrollbar" scrollSpeed={2}>
          {filteredNews.length > 0 ? (
            filteredNews.map((item) => (
              <NewsCard
                key={item.id}
                news={item}
                onReadMore={onReadMore}
                onSave={onSave}
                onShare={onShare}
                isSaved={item.isSaved}
              />
            ))
          ) : (
            <p className="text-gray-400 text-center py-8">No news found for this category.</p>
          )}
        </AutoScrollingScrollArea>
      </CardContent>
    </Card>
  );
};

export default IndustryNewsFeed;