import React from 'react';
import CEOReportSummary from '@/components/agents/ceo/CEOReportSummary';
import StrategicInsights from '@/components/agents/ceo/StrategicInsights';
import CriticalActionItems from '@/components/agents/ceo/CriticalActionItems';
import { Button } from '@/components/ui/button';
import { FileText, Lightbulb, ListChecks, ArrowLeft } from 'lucide-react';
import Modal from '@/components/common/Modal';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { showSuccess, showError, showLoading } from '@/utils/toast';
import { generateCEOReport } from '@/lib/api';
import { useAppStore } from '@/lib/store';
import { Card } from '@/components/ui/card'; // Added Card imports
import { useNavigate } from 'react-router-dom';

// New CEO Agent Components for the wizard
import CEOReportGenerationCTA from '@/components/agents/ceo/CEOReportGenerationCTA';
import CEOReportCriteriaForm from '@/components/agents/ceo/CEOReportCriteriaForm';
import CEOReportGenerationLoading from '@/components/agents/ceo/CEOReportGenerationLoading';
import CEOReportPreview from '@/components/agents/ceo/CEOReportPreview';
import { Activity } from '@/types'; // Import Activity type

const CEOAgent: React.FC = () => {
  const navigate = useNavigate();
  const { ceoReports, addCEOReport, ceoWizardStep, setCeoWizardStep, generatedCEOReport, setGeneratedCEOReport, addActivity } = useAppStore();

  const [currentReportCriteria, setCurrentReportCriteria] = React.useState({
    reportPeriod: 'Quarterly',
    reportFocus: 'Overall Performance',
  });
  const [loadingActivities, setLoadingActivities] = React.useState<Activity[]>([]);

  // For now, use the latest report from the store if no wizard-generated report
  const latestReportFromStore = ceoReports[0];

  const handleStartReportGeneration = () => {
    setCeoWizardStep(1); // Move to Report Criteria Form
  };

  const handleGenerateReportSubmit = async (reportPeriod: string, reportFocus: string) => {
    setCurrentReportCriteria({ reportPeriod, reportFocus });
    setCeoWizardStep(2); // Move to Loading State

    try {
      const result = await generateCEOReport(reportPeriod, reportFocus);
      if (result.success && result.data) {
        addCEOReport(result.data); // Add to the list of CEO reports
        setGeneratedCEOReport(result.data); // Set as the currently generated report for preview
        addActivity({
          id: `ceo-report-gen-${Date.now()}`,
          agent: 'CEO Agent',
          action: `Generated ${reportPeriod} report`,
          details: `Focus: ${reportFocus}`,
          status: 'success',
          timestamp: new Date(),
          agentIcon: FileText,
          agentColor: 'bg-fos-blue',
          actionType: 'other', // Or a specific 'report_gen' type if added
        });
        // The onComplete for loading will handle setting step 3
      } else {
        showError("Failed to generate report.");
        setCeoWizardStep(1); // Go back to form on error
      }
    } catch (error) {
      showError("Failed to generate report. Please try again.", error);
      console.error("CEO report generation error:", error);
      setCeoWizardStep(1); // Go back to form on error
    }
  };

  const handleCancelGeneration = () => {
    showSuccess("CEO report generation cancelled.");
    setCeoWizardStep(1); // Go back to form
  };

  const handleReportGenerationComplete = (activities: Activity[]) => {
    setLoadingActivities(activities); // Store activities from loading state
    setCeoWizardStep(3); // Move to Report Preview
  };

  const handleSaveReportTemplate = (reportPeriod: string, reportFocus: string) => {
    showSuccess("CEO report criteria saved as template!");
    // In a real app, this would save to Supabase or local storage
  };

  const handleGenerateAnotherReport = () => {
    setGeneratedCEOReport(null); // Clear previous report
    setCeoWizardStep(1); // Go back to the criteria form
  };

  return (
    <div className="min-h-full">
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-4">
          <button onClick={() => navigate('/')} className="text-gray-400 hover:text-white transition-colors">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white flex items-center gap-2">
            CEO Agent <FileText className="h-8 w-8 text-fos-blue" />
          </h1>
        </div>
        <p className="text-gray-300 mb-8">Executive overview and strategic management.</p>
      </div>

      {/* CEO Report Generation Wizard */}
      {ceoWizardStep === 0 && (
        <>
          {latestReportFromStore && (
            <CEOReportSummary report={latestReportFromStore} />
          )}
          <CEOReportGenerationCTA onGenerateReportClick={handleStartReportGeneration} />
        </>
      )}

      {ceoWizardStep === 1 && (
        <CEOReportCriteriaForm
          onSubmit={handleGenerateReportSubmit}
          onSaveTemplate={handleSaveReportTemplate}
        />
      )}

      {ceoWizardStep === 2 && (
        <CEOReportGenerationLoading
          reportPeriod={currentReportCriteria.reportPeriod}
          reportFocus={currentReportCriteria.reportFocus}
          onCancel={handleCancelGeneration}
          onComplete={handleReportGenerationComplete}
        />
      )}

      {ceoWizardStep === 3 && generatedCEOReport && (
        <CEOReportPreview
          report={generatedCEOReport}
          onGenerateAnotherReport={handleGenerateAnotherReport}
        />
      )}

      {/* Existing sections, only show if not in wizard mode */}
      {ceoWizardStep === 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8 mb-8">
          <StrategicInsights insights={latestReportFromStore?.key_insights || []} onGenerateMore={() => showSuccess("Generating more strategic insights...")} />
          <CriticalActionItems actionItems={latestReportFromStore?.action_items || []} onMarkComplete={(item) => showSuccess(`Action item "${item}" marked as complete!`)} onAddActionItem={() => showSuccess("Opening modal to add action item...")} />
        </div>
      )}

      {ceoWizardStep === 0 && (
        <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white p-6 mt-8">
          <h3 className="text-lg sm:text-xl font-semibold mb-4">CEO Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button
              className="w-full bg-fos-blue hover:bg-blue-700 text-white rounded-lg shadow-glow-blue flex items-center justify-center gap-2"
              onClick={handleStartReportGeneration}
            >
              <FileText className="h-5 w-5" /> Generate New Report
            </Button>
            <Button
              variant="outline"
              className="w-full bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15 hover:text-white rounded-lg flex items-center justify-center gap-2"
              onClick={() => showSuccess("Simulating strategic plan review...")}
            >
              <Lightbulb className="h-5 w-5" /> Review Strategic Plan
            </Button>
            <Button
              variant="outline"
              className="w-full bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15 hover:text-white rounded-lg flex items-center justify-center gap-2"
              onClick={() => showSuccess("Simulating task delegation interface...")}
            >
              <ListChecks className="h-5 w-5" /> Delegate Tasks
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
};

export default CEOAgent;