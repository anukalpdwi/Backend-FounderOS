import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { MoreHorizontal, Download, Eye, Trash2 } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { format } from 'date-fns';
import { showSuccess, showError } from '@/utils/toast';
import { CEOReport } from '@/types';

interface CEOReportHistoryProps {
  onViewReport: (report: CEOReport) => void;
}

const CEOReportHistory: React.FC<CEOReportHistoryProps> = ({ onViewReport }) => {
  const { ceoReports } = useAppStore();

  const handleDownloadReport = (report: CEOReport) => {
    showSuccess(`Downloading "${report.summary.substring(0, 30)}..." as PDF!`);
    // Simulate PDF download
    const filename = `CEO_Report_${report.id}.pdf`;
    const element = document.createElement('a');
    const file = new Blob([report.fullcontent || report.summary], { type: 'application/pdf' });
    element.href = URL.createObjectURL(file);
    element.download = filename;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleDeleteReport = (reportId: string) => {
    showError("Report deletion is not yet implemented. (Simulated)");
    // In a real app, this would trigger a Supabase delete action
    // For now, just show an error toast
  };

  return (
    <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between p-4 border-b border-gray-700">
        <CardTitle className="text-xl font-semibold">CEO Report History</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 p-0 overflow-auto custom-scrollbar">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-white/5">
              <TableHead className="text-gray-300">Report Summary</TableHead>
              <TableHead className="text-gray-300">Period</TableHead>
              <TableHead className="text-gray-300">Generated On</TableHead>
              <TableHead className="text-right text-gray-300">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {ceoReports.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="h-24 text-center text-gray-400">
                  No CEO reports generated yet.
                </TableCell>
              </TableRow>
            ) : (
              ceoReports.map((report) => (
                <TableRow key={report.id} className="hover:bg-white/5 border-gray-800">
                  <TableCell className="font-medium max-w-[200px] truncate">{report.summary}</TableCell>
                  <TableCell>{report.summary.includes('Daily') ? 'Daily' : report.summary.includes('Weekly') ? 'Weekly' : report.summary.includes('Monthly') ? 'Monthly' : report.summary.includes('Quarterly') ? 'Quarterly' : report.summary.includes('Annual') ? 'Annual' : 'N/A'}</TableCell>
                  <TableCell>{format(report.created_at, 'MMM dd, yyyy HH:mm')}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0 text-gray-400 hover:text-white">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="bg-gray-800 border-gray-700 text-white">
                        <DropdownMenuItem className="hover:bg-gray-700 cursor-pointer" onClick={() => onViewReport(report)}>
                          <Eye className="h-4 w-4 mr-2" /> View Report
                        </DropdownMenuItem>
                        <DropdownMenuItem className="hover:bg-gray-700 cursor-pointer" onClick={() => handleDownloadReport(report)}>
                          <Download className="h-4 w-4 mr-2" /> Download PDF
                        </DropdownMenuItem>
                        <DropdownMenuItem className="hover:bg-gray-700 cursor-pointer text-red-400" onClick={() => handleDeleteReport(report.id)}>
                          <Trash2 className="h-4 w-4 mr-2" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export default CEOReportHistory;