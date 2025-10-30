import React from 'react';
import CEOReportSummary from '@/components/agents/ceo/CEOReportSummary';
import StrategicInsights from '@/components/agents/ceo/StrategicInsights';
import CriticalActionItems from '@/components/agents/ceo/CriticalActionItems';
import { Button } from '@/components/ui/button';
import { FileText, Lightbulb, ListChecks } from 'lucide-react';
import Modal from '@/components/common/Modal';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { showSuccess, showError, showLoading } from '@/utils/toast';
import { generateCEOReport } from '@/lib/api';
import { useAppStore } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'; // Added Card imports

const CEOAgent: React.FC = () => {
  const { ceoReports, addCEOReport } = useAppStore();
  const [isGenerateReportModalOpen, setIsGenerateReportModalOpen] = React.useState(false);
  const [reportPeriod, setReportPeriod] = React.useState('Quarterly');
  const [reportFocus, setReportFocus] = React.useState('Overall Performance');

  // For now, use the latest report from the store
  const latestReport = ceoReports[0];

  const handleGenerateReport = async () => {
    const toastId = showLoading("Generating CEO report...");
    try {
      const result = await generateCEOReport(reportPeriod, reportFocus);
      if (result.success && result.data) {
        addCEOReport({
          ...result.data,
          created_at: new Date(result.data.created_at), // Convert string to Date
        });
        showSuccess(`CEO ${reportPeriod} report focusing on ${reportFocus} generated!`, toastId);
        setIsGenerateReportModalOpen(false);
      } else {
        showError("Failed to generate report.", toastId);
      }
    } catch (error) {
      showError("Failed to generate report. Please try again.", toastId);
      console.error("CEO report generation error:", error);
    }
  };

  const handleGenerateMoreInsights = () => {
    showSuccess("Generating more strategic insights...");
    // Simulate generating more insights
  };

  const handleAddActionItem = () => {
    showSuccess("Opening modal to add action item...");
    // Open a modal or navigate to a form to add an action item
  };

  const handleMarkActionItemComplete = (item: string) => {
    showSuccess(`Action item "${item}" marked as complete!`);
    // Update state/DB to mark item as complete
  };

  return (
    <div className="min-h-full">
      <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-6">CEO Agent</h1> {/* Updated text color */}
      <p className="text-muted-foreground mb-8">Executive overview and strategic management.</p> {/* Updated text color */}

      {latestReport ? (
        <CEOReportSummary report={latestReport} />
      ) : (
        <Card className="text-card-foreground p-6 mb-8"> {/* Updated styling */}
          <CardHeader>
            <CardTitle className="text-xl font-semibold text-foreground">Latest CEO Report</CardTitle> {/* Updated text color */}
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-center py-8">No CEO reports available. Generate one to get started!</p> {/* Updated text color */}
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8 mb-8">
        <StrategicInsights insights={latestReport?.key_insights || []} onGenerateMore={handleGenerateMoreInsights} />
        <CriticalActionItems actionItems={latestReport?.action_items || []} onMarkComplete={handleMarkActionItemComplete} onAddActionItem={handleAddActionItem} />
      </div>

      <Card className="text-card-foreground p-6 mt-8"> {/* Updated styling */}
        <h3 className="text-lg sm:text-xl font-semibold text-foreground mb-4">CEO Actions</h3> {/* Updated text color */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Button
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg flex items-center justify-center gap-2" // Using primary button
            onClick={() => setIsGenerateReportModalOpen(true)}
          >
            <FileText className="h-5 w-5" /> Generate New Report
          </Button>
          <Button
            variant="outline"
            className="w-full rounded-lg flex items-center justify-center gap-2" // Using default outline button
          >
            <Lightbulb className="h-5 w-5" /> Review Strategic Plan
          </Button>
          <Button
            variant="outline"
            className="w-full rounded-lg flex items-center justify-center gap-2" // Using default outline button
          >
            <ListChecks className="h-5 w-5" /> Delegate Tasks
          </Button>
        </div>
      </Card>

      <Modal
        isOpen={isGenerateReportModalOpen}
        onClose={() => setIsGenerateReportModalOpen(false)}
        title="Generate New CEO Report"
        description="Configure the parameters for your executive report."
      >
        <div>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-4">
              <Label htmlFor="reportPeriod" className="sm:text-right">
                Period
              </Label>
              <Select value={reportPeriod} onValueChange={setReportPeriod}>
                <SelectTrigger className="col-span-3"> {/* Removed direct bg, border, text-white */}
                  <SelectValue placeholder="Select report period" />
                </SelectTrigger>
                <SelectContent> {/* Removed direct bg, border, text-white */}
                    <SelectItem value="Daily">Daily</SelectItem>
                    <SelectItem value="Weekly">Weekly</SelectItem>
                    <SelectItem value="Monthly">Monthly</SelectItem>
                    <SelectItem value="Quarterly">Quarterly</SelectItem>
                    <SelectItem value="Annual">Annual</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-4">
              <Label htmlFor="reportFocus" className="sm:text-right">
                Focus
              </Label>
              <Select value={reportFocus} onValueChange={setReportFocus}>
                <SelectTrigger className="col-span-3"> {/* Removed direct bg, border, text-white */}
                  <SelectValue placeholder="Select report focus" />
                </SelectTrigger>
                <SelectContent> {/* Removed direct bg, border, text-white */}
                    <SelectItem value="Overall Performance">Overall Performance</SelectItem>
                    <SelectItem value="Financial Health">Financial Health</SelectItem>
                    <SelectItem value="Growth Opportunities">Growth Opportunities</SelectItem>
                    <SelectItem value="Operational Efficiency">Operational Efficiency</SelectItem>
                </SelectContent>
              </Select>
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

export default CEOAgent;