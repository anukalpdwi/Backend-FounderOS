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
    <Card className="text-card-foreground h-full flex flex-col"> {/* Removed direct bg, border, shadow, text-white */}
      <CardHeader>
        <CardTitle className="text-xl font-semibold text-foreground">Helpful Resources 📚</CardTitle> {/* Updated text color */}
      </CardHeader>
      <CardContent className="flex-1 space-y-4">
        {mockFounderResources.map((resource) => {
          const ResourceIcon = iconMap[resource.category] || Book;
          return (
            <div key={resource.id} className="flex items-start gap-3 p-3 bg-muted border border-border rounded-lg"> {/* Updated styling */}
              <ResourceIcon className="h-5 w-5 text-primary flex-shrink-0 mt-1" /> {/* Using primary for icon color */}
              <div className="flex-1">
                <h3 className="font-medium text-foreground">{resource.title}</h3> {/* Updated text color */}
                <p className="text-sm text-muted-foreground line-clamp-2">{resource.description}</p> {/* Updated text color */}
                <Button variant="link" className="p-0 h-auto text-xs text-primary hover:text-primary/80" onClick={() => window.open(resource.url, '_blank')}> {/* Using primary for link */}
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