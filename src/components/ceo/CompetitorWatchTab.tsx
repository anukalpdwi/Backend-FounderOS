import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Settings2 } from 'lucide-react';
import { mockCompetitors } from '@/config/ceoMockData';
import CompetitorCard from './CompetitorCard';
import { showSuccess } from '@/utils/toast';

const CompetitorWatchTab: React.FC = () => {
  const handleAddCompetitor = () => {
    showSuccess("Opening modal to add new competitor!");
    // In a real app, this would open a modal to add a new competitor
  };

  const handleCustomizeTracking = () => {
    showSuccess("Opening competitor tracking settings!");
    // In a real app, this would open a settings modal for competitor preferences
  };

  return (
    <div className="space-y-6">
      <Card className="text-card-foreground"> {/* Removed direct bg, border, shadow, text-white */}
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-xl font-semibold text-foreground">Competitor Watch</CardTitle> {/* Updated text color */}
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground" onClick={handleCustomizeTracking}> {/* Updated colors */}
              <Settings2 className="h-5 w-5" />
            </Button>
            <Button
              className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg flex items-center gap-2" // Using primary button
              onClick={handleAddCompetitor}
            >
              <Plus className="h-5 w-5" /> Add Competitor
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {mockCompetitors.length > 0 ? (
            mockCompetitors.map((competitor) => (
              <CompetitorCard key={competitor.id} competitor={competitor} />
            ))
          ) : (
            <p className="text-muted-foreground text-center py-8">No competitors being tracked. Add one to get started!</p> {/* Updated text color */}
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default CompetitorWatchTab;