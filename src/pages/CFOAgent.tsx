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
import { Card } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';

// New CFO Agent Components
import ReportGenerationCTA from '@/components/agents/cfo/ReportGenerationCTA';
import ReportCriteriaForm from '@/components/agents/cfo/ReportCriteriaForm';
import ReportGenerationLoading from '@/components/agents/cfo/ReportGenerationLoading';
import ReportPreview from '@/components/agents/cfo/ReportPreview';
import { Activity } from '@/types'; // Import Activity type

const CFOAgent: React.FC = () => {
  const navigate = useNavigate();
  const { addReport, cfoWizardStep, setCfoWizardStep, generatedReport, setGeneratedReport, addActivity } = useAppStore();

  const [currentReportCriteria, setCurrentReportCriteria] = React.useState({
    reportType: 'Monthly',
    reportPeriod: 'October 2024',
    reportFocus: 'Overall Performance',
  });
  const [loadingActivities, setLoadingActivities] = React.useState<Activity[]>([]);

  const handleStartReportGeneration = () => {
    setCfoWizardStep(1); // Move to Report Criteria Form
  };

  const handleGenerateReportSubmit = async (reportType: string, reportPeriod: string, reportFocus: string) => {
    setCurrentReportCriteria({ reportType, reportPeriod, reportFocus });
    setCfoWizardStep(2); // Move to Loading State

    try {
      const result = await generateReport(reportType, reportPeriod, reportFocus);
      if (result.success && result.data) {
        addReport({
          ...result.data,
          created_at: new Date(result.data.created_at),
        });
        setGeneratedReport({
          ...result.data,
          created_at: new Date(result.data.created_at),
        });
        addActivity({
          id: `cfo-report-gen-${Date.now()}`,
          agent: 'CFO Agent',
          action: `Generated ${reportType} financial report`,
          details: `Period: ${reportPeriod} • Focus: ${reportFocus}`,
          status: 'success',
          timestamp: new Date(),
          agentIcon: FileText,
          agentColor: 'bg-fos-green',
          actionType: 'finance',
        });
        // The onComplete for loading will handle setting step 3
      } else {
        showError("Failed to generate report.");
        setCfoWizardStep(1); // Go back to form on error
      }
    } catch (error) {
      showError("Failed to generate report. Please try again.");
      console.error("Report generation error:", error);
      setCfoWizardStep(1); // Go back to form on error
    }
  };

  const handleCancelGeneration = () => {
    showSuccess("Report generation cancelled.");
    setCfoWizardStep(1); // Go back to form
  };

  const handleReportGenerationComplete = (activities: Activity[]) => {
    setLoadingActivities(activities); // Store activities from loading state
    setCfoWizardStep(3); // Move to Report Preview
  };

  const handleSaveReportTemplate = (reportType: string, reportPeriod: string, reportFocus: string) => {
    showSuccess("Report criteria saved as template!");
    // In a real app, this would save to Supabase or local storage
  };

  const handleGenerateAnotherReport = () => {
    setGeneratedReport(null); // Clear previous report
    setCfoWizardStep(1); // Go back to the criteria form
  };

  return (
    <div className="min-h-full">
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-4">
          <button onClick={() => navigate('/')} className="text-gray-400 hover:text-white transition-colors">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white flex items-center gap-2">
            CFO Agent <DollarSign className="h-8 w-8 text-fos-green" />
          </h1>
        </div>
        <p className="text-gray-300 mb-8">Oversee your company's financials and manage budgets.</p>
      </div>

      <CFOMetrics />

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