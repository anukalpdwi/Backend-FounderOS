import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CEOReport } from '@/types';
import { format } from 'date-fns';
import { FileText } from 'lucide-react';

interface CEOReportSummaryProps {
  report: CEOReport;
}

const CEOReportSummary: React.FC<CEOReportSummaryProps> = ({ report }) => {
  return (
    <Card className="text-card-foreground"> {/* Removed direct bg, border, shadow, text-white */}
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-xl font-semibold text-foreground">Latest CEO Report</CardTitle> {/* Updated text color */}
        <FileText className="h-6 w-6 text-muted-foreground" /> {/* Updated text color */}
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground mb-4">Generated: {format(report.created_at, 'MMM dd, yyyy HH:mm')}</p> {/* Updated text color */}
        <p className="text-foreground mb-4">{report.summary}</p> {/* Updated text color */}

        <h3 className="text-lg font-semibold text-foreground mb-2">Key Insights:</h3> {/* Updated text color */}
        <ul className="list-disc list-inside space-y-1 text-muted-foreground mb-4"> {/* Updated text color */}
          {report.key_insights.map((insight, index) => (
            <li key={index}>{insight}</li>
          ))}
        </ul>

        <h3 className="text-lg font-semibold text-foreground mb-2">Critical Action Items:</h3> {/* Updated text color */}
        <ul className="list-disc list-inside space-y-1 text-muted-foreground"> {/* Updated text color */}
          {report.action_items.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
};

export default CEOReportSummary;