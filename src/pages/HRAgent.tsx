import React from 'react';
import HRAgentMetrics from '@/components/agents/hr/HRAgentMetrics';
import JobPostingsTable from '@/components/agents/hr/JobPostingsTable';
import ApplicationsOverview from '@/components/agents/hr/ApplicationsOverview';
import { Button } from '@/components/ui/button';
import { Plus, Users, FileText, ArrowLeft } from 'lucide-react';
import Modal from '@/components/common/Modal';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { showSuccess, showError, showLoading } from '@/utils/toast';
import { postJob } from '@/lib/api';
import { JobPosting, Activity } from '@/types';
import { useAppStore } from '@/lib/store';
import { Card } from '@/components/ui/card'; // Import Card component
import { useNavigate } from 'react-router-dom';

// New HR Agent Components
import JobPostingCTA from '@/components/agents/hr/JobPostingCTA';
import JobCriteriaForm from '@/components/agents/hr/JobCriteriaForm';
import JobPostingLoading from '@/components/agents/hr/JobPostingLoading'; // Re-import JobPostingLoading
import JobPostingPreview from '@/components/agents/hr/JobPostingPreview';
import HRAgentHeader from '@/components/agents/hr/HRAgentHeader'; // Import new header

const HRAgent: React.FC = () => {
  const navigate = useNavigate();
  const { jobPostings, applications, hrWizardStep, setHrWizardStep, postedJobDetails, setPostedJobDetails, addActivity, salesAgentStatus } = useAppStore(); // Reusing salesAgentStatus for generic agent status for now

  const [currentJobCriteria, setCurrentJobCriteria] = React.useState({
    title: '',
    department: 'Engineering',
    location: 'Remote',
    experience_level: 'mid' as JobPosting['experience_level'],
    description: '',
  });
  const [loadingActivities, setLoadingActivities] = React.useState<Activity[]>([]);

  const handleStartJobPosting = () => {
    setHrWizardStep(1); // Move to Job Criteria Form
    // updateSalesAgentStatus('active', 'Defining job criteria'); // Removed as it's not a sales agent
  };

  const handlePostJobSubmit = async (jobDetails: { title: string; department: string; location: string; experience_level: JobPosting['experience_level']; description: string; }) => {
    setCurrentJobCriteria(jobDetails);
    setHrWizardStep(2); // Move to Loading State
    // updateSalesAgentStatus('active', `Posting job: "${jobDetails.title}"`); // Removed as it's not a sales agent

    try {
      const result = await postJob(jobDetails);
      if (result.success && result.data) {
        addJobPosting({
          ...result.data,
          posted_date: new Date(result.data.posted_date), // Ensure Date object
        });
        setPostedJobDetails({
          ...result.data,
          posted_date: new Date(result.data.posted_date), // Ensure Date object
        });
        // The onComplete for loading will handle setting step 3
      } else {
        showError("Failed to post job.");
        setHrWizardStep(1); // Go back to form on error
        // updateSalesAgentStatus('idle', 'Job posting failed'); // Removed as it's not a sales agent
      }
    } catch (error) {
      showError("Failed to post job. Please try again.", error);
      console.error("Job posting error:", error);
      setHrWizardStep(1); // Go back to form on error
      // updateSalesAgentStatus('idle', 'Job posting failed'); // Removed as it's not a sales agent
    }
  };

  const handleCancelPosting = () => {
    showSuccess("Job posting cancelled.");
    setHrWizardStep(1); // Go back to form
    // updateSalesAgentStatus('idle', 'Job posting cancelled'); // Removed as it's not a sales agent
  };

  const handleJobPostingComplete = (activities: Activity[]) => {
    setLoadingActivities(activities); // Store activities from loading state
    setHrWizardStep(3); // Move to Job Posting Preview
    // updateSalesAgentStatus('active', `Job posted: "${postedJobDetails?.title}"`); // Removed as it's not a sales agent
    addActivity({
      id: `hr-job-post-${Date.now()}`,
      agent: 'HR Agent',
      action: `Posted new job: "${postedJobDetails?.title}"`,
      details: `Department: ${postedJobDetails?.department} • Location: ${postedJobDetails?.location}`,
      status: 'success',
      timestamp: new Date(),
      agentIcon: Briefcase,
      agentColor: 'bg-orange-500',
      actionType: 'job_post',
    });
  };

  const handleSaveJobTemplate = (jobDetails: { title: string; department: string; location: string; experience_level: JobPosting['experience_level']; description: string; }) => {
    showSuccess("Job posting criteria saved as template!");
    // In a real app, this would save to Supabase or local storage
  };

  const handlePostAnotherJob = () => {
    setPostedJobDetails(null); // Clear previous job details
    setHrWizardStep(1); // Go back to the criteria form
  };

  const handleManageApplicants = (jobId: string) => {
    showSuccess(`Navigating to applicant management for job ID: ${jobId}!`);
    // In a real app, this would navigate to a dedicated applicant management page
  };

  // Calculate quick stats for header
  const openPositions = jobPostings.filter(j => j.status === 'open').length;
  const newApplications = applications.filter(a => a.status === 'new').length;
  const interviewsScheduled = applications.filter(a => a.status === 'interview').length;

  // For now, using salesAgentStatus as a generic agent status for HR.
  // In a full app, you'd have a dedicated hrAgentStatus in the store.
  const hrAgentStatus = salesAgentStatus;

  return (
    <div className="min-h-full">
      <HRAgentHeader
        openPositions={openPositions}
        newApplications={newApplications}
        interviewsScheduled={interviewsScheduled}
        agentStatus={hrAgentStatus}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2">
          <JobPostingsTable />
        </div>
        <div className="flex flex-col space-y-6">
          <ApplicationsOverview />
          <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white p-6">
            <h3 className="text-lg sm:text-xl font-semibold mb-4">HR Actions</h3>
            <div className="space-y-4">
              <Button
                className="w-full bg-orange-600 hover:bg-orange-700 text-white rounded-lg shadow-glow-yellow flex items-center justify-center gap-2"
                onClick={handleStartJobPosting}
              >
                <Plus className="h-5 w-5" /> Post New Job
              </Button>
              <Button
                variant="outline"
                className="w-full bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15 hover:text-white rounded-lg flex items-center justify-center gap-2"
                onClick={() => showSuccess("Simulating applicant management interface...")}
              >
                <Users className="h-5 w-5" /> Manage Applicants
              </Button>
              <Button
                variant="outline"
                className="w-full bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15 hover:text-white rounded-lg flex items-center justify-center gap-2"
                onClick={() => showSuccess("Simulating HR report generation...")}
              >
                <FileText className="h-5 w-5" /> Generate HR Report
              </Button>
            </div>
          </Card>
        </div>
      </div>

      {/* HR Job Posting Wizard */}
      {hrWizardStep === 0 && (
        <JobPostingCTA onPostJobClick={handleStartJobPosting} />
      )}

      {hrWizardStep === 1 && (
        <JobCriteriaForm
          onSubmit={handlePostJobSubmit}
          onSaveTemplate={handleSaveJobTemplate}
        />
      )}

      {hrWizardStep === 2 && (
        <JobPostingLoading
          jobTitle={currentJobCriteria.title}
          onCancel={handleCancelPosting}
          onComplete={handleJobPostingComplete}
        />
      )}

      {hrWizardStep === 3 && postedJobDetails && (
        <JobPostingPreview
          jobPosting={postedJobDetails}
          onPostAnotherJob={handlePostAnotherJob}
          onManageApplicants={handleManageApplicants}
        />
      )}
    </div>
  );
};

export default HRAgent;