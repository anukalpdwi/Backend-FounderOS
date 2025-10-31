import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, Share2, FileText, ArrowLeft } from 'lucide-react';
import { CEOReport } from '@/types';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { showSuccess } from '@/utils/toast';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';

interface CEOReportPreviewProps {
  report: CEOReport;
  onGenerateAnotherReport: () => void;
}

const CEOReportPreview: React.FC<CEOReportPreviewProps> = ({ report, onGenerateAnotherReport }) => {
  const navigate = useNavigate();

  const handleDownloadPDF = () => {
    showSuccess("Downloading CEO report as PDF!");
    // In a real app, this would trigger a PDF generation and download
  };

  const handleShareReport = () => {
    showSuccess("CEO report shared successfully!");
    // In a real app, this would open a share modal
  };

  return (
    <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white p-6 max-w-5xl mx-auto my-8">
      <CardHeader className="text-center">
        <CardTitle className="text-3xl font-bold text-fos-green flex items-center justify-center gap-3">
          <FileText className="h-8 w-8" /> CEO Report Ready!
        </CardTitle>
        <p className="text-gray-300 mt-2">Your comprehensive executive report is ready for review.</p>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-center sm:justify-between items-center gap-4">
          <Button
            className="bg-fos-blue hover:bg-blue-700 text-white rounded-lg shadow-glow-blue"
            onClick={handleDownloadPDF}
          >
            <Download className="h-4 w-4 mr-2" /> Download PDF
          </Button>
          <Button
            variant="outline"
            className="bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15 hover:text-white rounded-lg"
            onClick={handleShareReport}
          >
            <Share2 className="h-4 w-4 mr-2" /> Share Report
          </Button>
        </div>

        <div className="bg-white/5 border border-gray-600 rounded-lg p-4 custom-scrollbar max-h-[500px] overflow-y-auto prose prose-invert max-w-none">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {report.fullContent || report.summary}
          </ReactMarkdown>
          <p className="text-gray-400 text-xs mt-4">
            Report generated on: {format(report.created_at, 'MMM dd, yyyy HH:mm')}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row justify-center gap-4 mt-8">
          <Button
            variant="outline"
            className="bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15 hover:text-white rounded-lg"
            onClick={onGenerateAnotherReport}
          >
            Generate Another Report
          </Button>
          <Button
            className="bg-fos-blue hover:bg-blue-700 text-white rounded-lg shadow-glow-blue"
            onClick={() => navigate('/ceodashboard')}
          >
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to CEO Dashboard
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default CEOReportPreview;