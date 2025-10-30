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
    <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white h-full flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-xl font-semibold">Critical Action Items</CardTitle>
        <ListChecks className="h-6 w-6 text-fos-blue" />
      </CardHeader>
      <CardContent className="flex-1 flex flex-col justify-between">
        {actionItems.length > 0 ? (
          <ul className="list-disc list-inside space-y-2 text-gray-300 mb-4">
            {actionItems.map((item, index) => (
              <li key={index} className="flex items-center justify-between">
                <span>{item}</span>
                {onMarkComplete && (
                  <Button variant="ghost" size="sm" className="text-fos-green hover:bg-white/10" onClick={() => onMarkComplete(item)}>
                    Done
                  </Button>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-400 text-center py-8">No critical action items at the moment.</p>
        )}
        {onAddActionItem && (
          <Button
            className="w-full mt-auto bg-fos-blue hover:bg-blue-700 text-white rounded-lg shadow-glow-blue"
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