import React from 'react';
import CFOMetrics from '@/components/agents/cfo/CFOMetrics';
import ExpenseBreakdownChart from '@/components/agents/cfo/ExpenseBreakdownChart';
import RecentTransactionsTable from '@/components/agents/cfo/RecentTransactionsTable';
import { Button } from '@/components/ui/button';
import { FileText, DollarSign, TrendingUp, ArrowLeft } from 'lucide-react';
import Modal from '@/components/common/Modal';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { showSuccess, showError, showLoading } from '@/utils/toast';
import { generateReport } from '@/lib/api';
import { useAppStore } from '@/lib/store';
import { Card } from '@/components/ui/card'; // Added Card imports
import { useNavigate } from 'react-router-dom';

// New CFO Agent Components
import ReportGenerationCTA from '@/components/agents/cfo/ReportGenerationCTA';
import ReportCriteriaForm from '@/components/agents/cfo/ReportCriteriaForm';
import ReportGenerationLoading from '@/components/agents/cfo/ReportGenerationLoading'; // Re-import ReportGenerationLoading
import ReportPreview from '@/components/agents/cfo/ReportPreview';
import CFOAgentHeader from '@/components/agents/cfo/CFOAgentHeader'; // Import new header
import { Activity } from '@/types'; // Import Activity type

const CFOAgent: React.FC = () => {
  const navigate = useNavigate();
  const { addReport, cfoWizardStep, setCfoWizardStep, generatedReport, setGeneratedReport, addActivity, salesAgentStatus } = useAppStore(); // Reusing salesAgentStatus for generic agent status for now

  const [currentReportCriteria, setCurrentReportCriteria] = React.useState({
    reportType: 'Monthly',
    reportPeriod: 'October 2024',
    reportFocus: 'Overall Performance',
  });
  const [loadingActivities, setLoadingActivities] = React.useState<Activity[]>([]);

  const handleStartReportGeneration = () => {
    setCfoWizardStep(1); // Move to Report Criteria Form
    // updateSalesAgentStatus('active', 'Defining report criteria'); // Removed as it's not a sales agent
  };

  const handleGenerateReportSubmit = async (reportType: string, reportPeriod: string, reportFocus: string) => {
    setCurrentReportCriteria({ reportType, reportPeriod, reportFocus });
    setCfoWizardStep(2); // Move to Loading State
    // updateSalesAgentStatus('active', `Generating ${reportType} report: ${reportFocus}`); // Removed as it's not a sales agent

    try {
      const result = await generateReport(reportType, reportPeriod, reportFocus);
      if (result.success && result.data) {
        addReport(result.data);
        setGeneratedReport(result.data);
        // The onComplete for loading will handle setting step 3
      } else {
        showError("Failed to generate report.");
        setCfoWizardStep(1); // Go back to form on error
        // updateSalesAgentStatus('idle', 'Report generation failed'); // Removed as it's not a sales agent
      }
    } catch (error) {
      showError("Failed to generate report. Please try again.");
      console.error("Report generation error:", error);
      setCfoWizardStep(1); // Go back to form on error
      // updateSalesAgentStatus('idle', 'Report generation failed'); // Removed as it's not a sales agent
    }
  };

  const handleCancelGeneration = () => {
    showSuccess("Report generation cancelled.");
    setCfoWizardStep(1); // Go back to form
    // updateSalesAgentStatus('idle', 'Report generation cancelled'); // Removed as it's not a sales agent
  };

  const handleReportGenerationComplete = (activities: Activity[]) => {
    setLoadingActivities(activities); // Store activities from loading state
    setCfoWizardStep(3); // Move to Report Preview
    // updateSalesAgentStatus('active', `Financial report ready`); // Removed as it's not a sales agent
    addActivity({
      id: `cfo-report-gen-${Date.now()}`,
      agent: 'CFO Agent',
      action: `Generated ${currentReportCriteria.reportType} financial report`,
      details: `Period: ${currentReportCriteria.reportPeriod} • Focus: ${currentReportCriteria.reportFocus}`,
      status: 'success',
      timestamp: new Date(),
      agentIcon: FileText,
      agentColor: 'bg-fos-green',
      actionType: 'finance',
    });
  };

  const handleSaveReportTemplate = (reportType: string, reportPeriod: string, reportFocus: string) => {
    showSuccess("Report criteria saved as template!");
    // In a real app, this would save to Supabase or local storage
  };

  const handleGenerateAnotherReport = () => {
    setGeneratedReport(null); // Clear previous report
    setCfoWizardStep(1); // Go back to the criteria form
  };

  // Calculate quick stats for header
  const { financials } = useAppStore();
  const latestFinancials = financials[0];

  const currentBalance = latestFinancials?.current_balance.toLocaleString() || 'N/A';
  const monthlyBurnRate = latestFinancials?.monthly_burn_rate.toLocaleString() || 'N/A';
  const mrrGrowth = latestFinancials?.mrr_growth || 0;

  // For now, using salesAgentStatus as a generic agent status for CFO.
  // In a full app, you'd have a dedicated cfoAgentStatus in the store.
  const cfoAgentStatus = salesAgentStatus; 

  return (
    <div className="min-h-full">
      <CFOAgentHeader
        currentBalance={currentBalance}
        monthlyBurnRate={monthlyBurnRate}
        mrrGrowth={mrrGrowth}
        agentStatus={cfoAgentStatus}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2">
          <RecentTransactionsTable />
        </div>
        <div className="flex flex-col space-y-6">
          <ExpenseBreakdownChart />
          <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white p-6">
            <h3 className="text-lg sm:text-xl font-semibold mb-4">Financial Actions</h3>
            <div className="space-y-4">
              <Button
                className="w-full bg-fos-green hover:bg-green-700 text-white rounded-lg shadow-glow-green flex items-center justify-center gap-2"
                onClick={handleStartReportGeneration}
              >
                <FileText className="h-5 w-5" /> Generate Report
              </Button>
              <Button
                variant="outline"
                className="w-full bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15 hover:text-white rounded-lg flex items-center justify-center gap-2"
                onClick={() => showSuccess("Simulating budget adjustment interface...")}
              >
                <DollarSign className="h-5 w-5" /> Adjust Budget
              </Button>
              <Button
                variant="outline"
                className="w-full bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15 hover:text-white rounded-lg flex items-center justify-center gap-2"
                onClick={() => showSuccess("Simulating financial projections view...")}
              >
                <TrendingUp className="h-5 w-5" /> View Projections
              </Button>
            </div>
          </Card>
        </div>
      </div>

      {/* CFO Report Generation Wizard */}
      {cfoWizardStep === 0 && (
        <ReportGenerationCTA onGenerateReportClick={handleStartReportGeneration} />
      )}

      {cfoWizardStep === 1 && (
        <ReportCriteriaForm
          onSubmit={handleGenerateReportSubmit}
          onSaveTemplate={handleSaveReportTemplate}
        />
      )}

      {cfoWizardStep === 2 && (
        <ReportGenerationLoading
          reportType={currentReportCriteria.reportType}
          reportPeriod={currentReportCriteria.reportPeriod}
          reportFocus={currentReportCriteria.reportFocus}
          onCancel={handleCancelGeneration}
          onComplete={handleReportGenerationComplete}
        />
      )}

      {cfoWizardStep === 3 && generatedReport && (
        <ReportPreview
          report={generatedReport}
          onGenerateAnotherReport={handleGenerateAnotherReport}
        />
      )}
    </div>
  );
};

export default CFOAgent;