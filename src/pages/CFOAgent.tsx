import React from 'react';
import CFOMetrics from '@/components/agents/cfo/CFOMetrics';
import ExpenseBreakdownChart from '@/components/agents/cfo/ExpenseBreakdownChart';
import RecentTransactionsTable from '@/components/agents/cfo/RecentTransactionsTable';
import { Button } from '@/components/ui/button';
import { FileText, DollarSign, TrendingUp } from 'lucide-react';
import Modal from '@/components/common/Modal';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { showSuccess, showError, showLoading } from '@/utils/toast';
import { generateReport } from '@/lib/api'; // Assuming this API function exists
import { useAppStore } from '@/lib/store';
import { Card } from '@/components/ui/card'; // Import Card component

const CFOAgent: React.FC = () => {
  const { addReport } = useAppStore();
  const [isGenerateReportModalOpen, setIsGenerateReportModalOpen] = React.useState(false);
  const [reportType, setReportType] = React.useState('monthly');
  const [reportPeriod, setReportPeriod] = React.useState('October 2024'); // Example

  const handleGenerateReport = async () => {
    const toastId = showLoading("Generating financial report...");
    try {
      const result = await generateReport(reportType, reportPeriod);
      if (result.success && result.data) {
        addReport({
          ...result.data,
          created_at: new Date(result.data.created_at), // Convert string to Date
        });
        showSuccess(`${reportType} report for ${reportPeriod} generated!`, toastId);
        setIsGenerateReportModalOpen(false);
      } else {
        showError("Failed to generate report.", toastId);
      }
    } catch (error) {
      showError("Failed to generate report. Please try again.", toastId);
      console.error("Report generation error:", error);
    }
  };

  return (
    <div className="min-h-full">
      <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-6">CFO Agent</h1> {/* Updated text color */}
      <p className="text-muted-foreground mb-8">Oversee your company's financials and manage budgets.</p> {/* Updated text color */}

      <CFOMetrics />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2">
          <RecentTransactionsTable />
        </div>
        <div className="flex flex-col space-y-6">
          <ExpenseBreakdownChart />
          <Card className="text-card-foreground p-6"> {/* Removed direct bg, border, shadow, text-white */}
            <h3 className="text-lg sm:text-xl font-semibold text-foreground mb-4">Financial Actions</h3> {/* Updated text color */}
            <div className="space-y-4">
              <Button
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg flex items-center justify-center gap-2" // Using primary button
                onClick={() => setIsGenerateReportModalOpen(true)}
              >
                <FileText className="h-5 w-5" /> Generate Report
              </Button>
              <Button
                variant="outline"
                className="w-full rounded-lg flex items-center justify-center gap-2" // Using default outline button
                onClick={() => showSuccess("Simulating budget adjustment interface...")}
              >
                <DollarSign className="h-5 w-5" /> Adjust Budget
              </Button>
              <Button
                variant="outline"
                className="w-full rounded-lg flex items-center justify-center gap-2" // Using default outline button
                onClick={() => showSuccess("Simulating financial projections view...")}
              >
                <TrendingUp className="h-5 w-5" /> View Projections
              </Button>
            </div>
          </Card>
        </div>
      </div>

      <Modal
        isOpen={isGenerateReportModalOpen}
        onClose={() => setIsGenerateReportModalOpen(false)}
        title="Generate Financial Report"
        description="Select the type and period for your financial report."
      >
        <div>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-4">
              <Label htmlFor="reportType" className="sm:text-right">
                Report Type
              </Label>
              <Select value={reportType} onValueChange={setReportType}>
                <SelectTrigger className="col-span-3"> {/* Removed direct bg, border, text-white */}
                  <SelectValue placeholder="Select report type" />
                </SelectTrigger>
                <SelectContent> {/* Removed direct bg, border, text-white */}
                    <SelectItem value="monthly">Monthly</SelectItem>
                    <SelectItem value="quarterly">Quarterly</SelectItem>
                    <SelectItem value="annual">Annual</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-4">
              <Label htmlFor="reportPeriod" className="sm:text-right">
                Period
              </Label>
              <Input
                id="reportPeriod"
                value={reportPeriod}
                onChange={(e) => setReportPeriod(e.target.value)}
                className="col-span-3" // Removed direct bg, border, text-white
              />
            </div>
          </div>
          <Button onClick={handleGenerateReport} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg"> {/* Using primary button */}
            Generate Report
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default CFOAgent;