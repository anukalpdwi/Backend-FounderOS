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
    <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-xl font-semibold">Latest CEO Report</CardTitle>
        <FileText className="h-6 w-6 text-gray-400" />
      </CardHeader>
      <CardContent>
        <p className="text-sm text-gray-400 mb-4">Generated: {format(report.created_at, 'MMM dd, yyyy HH:mm')}</p>
        <p className="text-gray-200 mb-4">{report.summary}</p>

        <h3 className="text-lg font-semibold text-white mb-2">Key Insights:</h3>
        <ul className="list-disc list-inside space-y-1 text-gray-300 mb-4">
          {report.key_insights.map((insight, index) => (
            <li key={index}>{insight}</li>
          ))}
        </ul>

        <h3 className="text-lg font-semibold text-white mb-2">Critical Action Items:</h3>
        <ul className="list-disc list-inside space-y-1 text-gray-300">
          {report.action_items.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
};

export default CEOReportSummary;