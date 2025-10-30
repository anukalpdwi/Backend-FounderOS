import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Book, Podcast, Users, ExternalLink, Wrench } from 'lucide-react'; // Changed Tool to Wrench
import { mockFounderResources } from '@/config/ceoMockData';
import { cn } from '@/lib/utils';

const iconMap: { [key: string]: React.ElementType } = {
  article: Book,
  podcast: Podcast,
  tool: Wrench, // Changed Tool to Wrench
  template: Wrench, // Using Wrench for templates as well
  community: Users,
};

const FounderResources: React.FC = () => {
  return (
    <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white h-full flex flex-col">
      <CardHeader>
        <CardTitle className="text-xl font-semibold">Helpful Resources 📚</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 space-y-4">
        {mockFounderResources.map((resource) => {
          const ResourceIcon = iconMap[resource.category] || Book;
          return (
            <div key={resource.id} className="flex items-start gap-3 p-3 bg-white/5 border border-gray-600 rounded-lg">
              <ResourceIcon className="h-5 w-5 text-fos-blue flex-shrink-0 mt-1" />
              <div className="flex-1">
                <h3 className="font-medium text-white">{resource.title}</h3>
                <p className="text-sm text-gray-400 line-clamp-2">{resource.description}</p>
                <Button variant="link" className="p-0 h-auto text-xs text-fos-blue hover:text-blue-400" onClick={() => window.open(resource.url, '_blank')}>
                  Read More <ExternalLink className="h-3 w-3 ml-1 inline-block" />
                </Button>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
};

export default FounderResources;