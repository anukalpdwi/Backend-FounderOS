import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ListChecks } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface CriticalActionItemsProps {
  actionItems: string[];
  onMarkComplete?: (item: string) => void;
  onAddActionItem?: () => void;
}

const CriticalActionItems: React.FC<CriticalActionItemsProps> = ({ actionItems, onMarkComplete, onAddActionItem }) => {
  return (
    <Card className="text-card-foreground h-full flex flex-col"> {/* Removed direct bg, border, shadow, text-white */}
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-xl font-semibold text-foreground">Critical Action Items</CardTitle> {/* Updated text color */}
        <ListChecks className="h-6 w-6 text-fos-blue" />
      </CardHeader>
      <CardContent className="flex-1 flex flex-col justify-between">
        {actionItems.length > 0 ? (
          <ul className="list-disc list-inside space-y-2 text-muted-foreground mb-4"> {/* Updated text color */}
            {actionItems.map((item, index) => (
              <li key={index} className="flex items-center justify-between">
                <span>{item}</span>
                {onMarkComplete && (
                  <Button variant="ghost" size="sm" className="text-fos-green hover:bg-accent"> {/* Using accent for hover */}
                    Done
                  </Button>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground text-center py-8">No critical action items at the moment.</p> {/* Updated text color */}
        )}
        {onAddActionItem && (
          <Button
            className="w-full mt-auto bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg" // Using primary button
            onClick={onAddActionItem}
          >
            Add New Action Item
          </Button>
        )}
      </CardContent>
    </Card>
  );
};

export default CriticalActionItems;