import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, Award } from 'lucide-react';
import { mockWeeklyReportHighlights } from '@/config/ceoMockData';
import { showSuccess } from '@/utils/toast';

const WeeklyReportSummary: React.FC = () => {
  const handleDownloadReport = () => {
    showSuccess("Downloading full weekly report!");
    // In a real app, this would trigger a report generation and download
  };

  return (
    <Card className="text-card-foreground h-full flex flex-col"> {/* Removed direct bg, border, shadow, text-white */}
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-xl font-semibold text-foreground">This Week's Wins 🎉</CardTitle> {/* Updated text color */}
        <Award className="h-6 w-6 text-fos-yellow" />
      </CardHeader>
      <CardContent className="flex-1 space-y-3">
        {mockWeeklyReportHighlights.length > 0 ? (
          <ul className="list-disc list-inside space-y-2 text-muted-foreground"> {/* Updated text color */}
            {mockWeeklyReportHighlights.map((highlight) => (
              <li key={highlight.id}>{highlight.text}</li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground text-center py-4">No highlights for this week yet.</p> {/* Updated text color */}
        )}
        <Button
          className="w-full mt-4 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg flex items-center justify-center gap-2" // Using primary button
          onClick={handleDownloadReport}
        >
          <Download className="h-5 w-5" /> Download Full Report
        </Button>
      </CardContent>
    </Card>
  );
};

export default WeeklyReportSummary;