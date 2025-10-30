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
    <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white h-full flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-xl font-semibold">This Week's Wins 🎉</CardTitle>
        <Award className="h-6 w-6 text-fos-yellow" />
      </CardHeader>
      <CardContent className="flex-1 space-y-3">
        {mockWeeklyReportHighlights.length > 0 ? (
          <ul className="list-disc list-inside space-y-2 text-gray-300">
            {mockWeeklyReportHighlights.map((highlight) => (
              <li key={highlight.id}>{highlight.text}</li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-400 text-center py-4">No highlights for this week yet.</p>
        )}
        <Button
          className="w-full mt-4 bg-fos-blue hover:bg-blue-700 text-white rounded-lg shadow-glow-blue flex items-center justify-center gap-2"
          onClick={handleDownloadReport}
        >
          <Download className="h-5 w-5" /> Download Full Report
        </Button>
      </CardContent>
    </Card>
  );
};

export default WeeklyReportSummary;