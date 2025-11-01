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
import ReactMarkdown from 'react-markdown'; // Import ReactMarkdown
import remarkGfm from 'remark-gfm'; // Import remarkGfm
import { format } from 'date-fns'; // Import format

// New CEO Agent Components for the wizard
import CEOReportGenerationCTA from '@/components/agents/ceo/CEOReportGenerationCTA';
import CEOReportCriteriaForm from '@/components/agents/ceo/CEOReportCriteriaForm';
import CEOReportGenerationLoading from '@/components/agents/ceo/CEOReportGenerationLoading';
import CEOReportPreview from '@/components/agents/ceo/CEOReportPreview';
import CEOReportHistory from '@/components/agents/ceo/CEOReportHistory'; // Import the new component
import CEOAgentHeader from '@/components/agents/ceo/CEOAgentHeader'; // Import the new CEOAgentHeader
import { Activity, CEOReport } from '@/types'; // Import Activity and CEOReport types

const CEOAgent: React.FC = () => {
  const navigate = useNavigate();
  const {
    ceoReports,
    addCEOReport,
    ceoWizardStep,
    setCeoWizardStep,
    generatedCEOReport,
    setGeneratedCEOReport,
    addActivity,
    updateCEOAgentStatus, // New action
    ceoAgentStatus, // New state
    metrics, // For runway, mrr, growthScore
    agentStatuses, // Fetch agentStatuses to find CEO Agent's status
  } = useAppStore();

  const [currentReportCriteria, setCurrentReportCriteria] = React.useState({
    reportPeriod: 'Quarterly',
    reportFocus: 'Overall Performance',
  });
  const [loadingActivities, setLoadingActivities] = React.useState<Activity[]>([]);
  const [isReportPreviewModalOpen, setIsReportPreviewModalOpen] = React.useState(false);
  const [selectedReportForPreview, setSelectedReportForPreview] = React.useState<CEOReport | null>(null);


  // For now, use the latest report from the store if no wizard-generated report
  const latestReportFromStore = ceoReports[0]; // Always get the most recent report

  const handleStartReportGeneration = () => {
    setCeoWizardStep(1); // Move to Report Criteria Form
    updateCEOAgentStatus('active', 'Defining report criteria');
  };

  const handleGenerateReportSubmit = async (reportPeriod: string, reportFocus: string) => {
    setCurrentReportCriteria({ reportPeriod, reportFocus });
    setCeoWizardStep(2); // Move to Loading State
    updateCEOAgentStatus('generating_report', `Generating ${reportPeriod} report: ${reportFocus}`);

    try {
      const result = await generateCEOReport(reportPeriod, reportFocus);
      if (result.success && result.data) {
        addCEOReport(result.data); // Add to the list of CEO reports
        setGeneratedCEOReport(result.data); // Set as the currently generated report for preview
        // The onComplete for loading will handle setting step 3
      } else {
        showError("Failed to generate report.");
        setCeoWizardStep(1); // Go back to form on error
        updateCEOAgentStatus('idle', 'Report generation failed');
      }
    } catch (error) {
      showError("Failed to generate report. Please try again.", error);
      console.error("CEO report generation error:", error);
      setCeoWizardStep(1); // Go back to form on error
      updateCEOAgentStatus('idle', 'Report generation failed');
    }
  };

  const handleCancelGeneration = () => {
    showSuccess("CEO report generation cancelled.");
    setCeoWizardStep(1); // Go back to form
    updateCEOAgentStatus('idle', 'Report generation cancelled');
  };

  const handleReportGenerationComplete = (activities: Activity[]) => {
    setLoadingActivities(activities); // Store activities from loading state
    setCeoWizardStep(3); // Move to Report Preview
    updateCEOAgentStatus('active', `CEO report ready`);
    addActivity({
      id: `ceo-report-gen-${Date.now()}`,
      agent: 'CEO Agent',
      action: `Generated ${currentReportCriteria.reportPeriod} report`,
      details: `Focus: ${currentReportCriteria.reportFocus}`,
      status: 'success',
      timestamp: new Date(),
      agentIcon: FileText,
      agentColor: 'bg-fos-blue',
      actionType: 'other', // Or a specific 'report_gen' type if added
    });
  };

  const handleSaveReportTemplate = (reportPeriod: string, reportFocus: string) => {
    showSuccess("CEO report criteria saved as template!");
    // In a real app, this would save to Supabase or local storage
  };

  const handleGenerateAnotherReport = () => {
    setGeneratedCEOReport(null); // Clear previous report
    setCeoWizardStep(1); // Go back to the criteria form
  };

  const handleViewReportFromHistory = (report: CEOReport) => {
    setSelectedReportForPreview(report);
    setIsReportPreviewModalOpen(true);
  };

  // Find the CEO Agent's status from the general agentStatuses array
  const currentCEOAgentStatus = agentStatuses.find(s => s.name === "CEO Agent") || ceoAgentStatus; // Fallback to default if not found

  // Props for CEOAgentHeader
  const currentRunway = `${metrics.runway} months`;
  const currentMrr = `$${metrics.mrr.toLocaleString()}`;
  const currentGrowthScore = `${metrics.growthScore}/100`;

  return (
    <div className="min-h-full">
      <CEOAgentHeader
        runway={currentRunway}
        mrr={currentMrr}
        growthScore={currentGrowthScore}
        agentStatus={currentCEOAgentStatus}
      />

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

      {ceoWizardStep === 0 && (
        <div className="mt-8">
          <CEOReportHistory onViewReport={handleViewReportFromHistory} />
        </div>
      )}

      {/* Modal for viewing historical reports */}
      <Modal
        isOpen={isReportPreviewModalOpen}
        onClose={() => setIsReportPreviewModalOpen(false)}
        title={selectedReportForPreview?.summary || "CEO Report Details"}
        description={`Generated on: ${selectedReportForPreview ? format(selectedReportForPreview.created_at, 'MMM dd, yyyy HH:mm') : ''}`}
      >
        <div className="prose prose-invert max-w-none custom-scrollbar max-h-[60vh] overflow-y-auto">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {selectedReportForPreview?.fullContent || selectedReportForPreview?.summary || "No content available."}
          </ReactMarkdown>
        </div>
        <div className="flex justify-end gap-2 mt-4">
          <Button
            variant="outline"
            className="bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15 hover:text-white rounded-lg"
            onClick={() => selectedReportForPreview && handleDownloadReport(selectedReportForPreview)}
          >
            <Download className="h-4 w-4 mr-2" /> Download PDF
          </Button>
          <Button
            className="bg-fos-blue hover:bg-blue-700 text-white rounded-lg"
            onClick={() => setIsReportPreviewModalOpen(false)}
          >
            Close
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default CEOAgent;