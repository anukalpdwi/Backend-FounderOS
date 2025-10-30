import React from 'react';
import HRAgentMetrics from '@/components/agents/hr/HRAgentMetrics';
import JobPostingsTable from '@/components/agents/hr/JobPostingsTable';
import ApplicationsOverview from '@/components/agents/hr/ApplicationsOverview';
import { Button } from '@/components/ui/button';
import { Plus, Users, FileText } from 'lucide-react';
import Modal from '@/components/common/Modal';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { showSuccess, showError, showLoading } from '@/utils/toast';
import { postJob } from '@/lib/api';
import { JobPosting } from '@/types';
import { useAppStore } from '@/lib/store';
import { Card } from '@/components/ui/card'; // Import Card component

const HRAgent: React.FC = () => {
  const { addJobPosting } = useAppStore();
  const [isPostJobModalOpen, setIsPostJobModalOpen] = React.useState(false);
  const [jobTitle, setJobTitle] = React.useState('');
  const [jobDepartment, setJobDepartment] = React.useState('Engineering');
  const [jobLocation, setJobLocation] = React.useState('Remote');
  const [jobExperienceLevel, setJobExperienceLevel] = React.useState<JobPosting['experience_level']>('mid');
  const [jobDescription, setJobDescription] = React.useState('');

  const handlePostJob = async () => {
    const toastId = showLoading("Posting new job...");
    try {
      const result = await postJob({
        title: jobTitle,
        department: jobDepartment,
        location: jobLocation,
        experience_level: jobExperienceLevel,
        description: jobDescription
      });
      if (result.success && result.data) {
        addJobPosting({
          ...result.data,
          posted_date: new Date(result.data.posted_date), // Convert string to Date
        });
        showSuccess(`Job "${jobTitle}" posted successfully!`, toastId);
        setIsPostJobModalOpen(false);
        setJobTitle('');
        setJobDescription('');
      } else {
        showError("Failed to post job.", toastId);
      }
    } catch (error) {
      showError("Failed to post job. Please try again.", toastId);
      console.error("Job posting error:", error);
    }
  };

  return (
    <div className="min-h-full">
      <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-6">HR Agent</h1> {/* Updated text color */}
      <p className="text-muted-foreground mb-8">Manage your team's talent acquisition and human resources.</p> {/* Updated text color */}

      <HRAgentMetrics />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2">
          <JobPostingsTable />
        </div>
        <div className="flex flex-col space-y-6">
          <ApplicationsOverview />
          <Card className="text-card-foreground p-6"> {/* Removed direct bg, border, shadow, text-white */}
            <h3 className="text-lg sm:text-xl font-semibold text-foreground mb-4">HR Actions</h3> {/* Updated text color */}
            <div className="space-y-4">
              <Button
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg flex items-center justify-center gap-2" // Using primary button
                onClick={() => setIsPostJobModalOpen(true)}
              >
                <Plus className="h-5 w-5" /> Post New Job
              </Button>
              <Button
                variant="outline"
                className="w-full rounded-lg flex items-center justify-center gap-2" // Using default outline button
                onClick={() => showSuccess("Simulating applicant management interface...")}
              >
                <Users className="h-5 w-5" /> Manage Applicants
              </Button>
              <Button
                variant="outline"
                className="w-full rounded-lg flex items-center justify-center gap-2" // Using default outline button
                onClick={() => showSuccess("Simulating HR report generation...")}
              >
                <FileText className="h-5 w-5" /> Generate HR Report
              </Button>
            </div>
          </Card>
        </div>
      </div>

      <Modal
        isOpen={isPostJobModalOpen}
        onClose={() => {
          setIsPostJobModalOpen(false);
          setJobTitle('');
          setJobDescription('');
        }}
        title="Post New Job"
        description="Fill in the details for the new job posting."
      >
        <div>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-4">
              <Label htmlFor="jobTitle" className="sm:text-right">
                Title
              </Label>
              <Input
                id="jobTitle"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                className="col-span-3" // Removed direct bg, border, text-white
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-4">
              <Label htmlFor="jobDepartment" className="sm:text-right">
                Department
              </Label>
              <Select value={jobDepartment} onValueChange={setJobDepartment}>
                <SelectTrigger className="col-span-3"> {/* Removed direct bg, border, text-white */}
                  <SelectValue placeholder="Select department" />
                </SelectTrigger>
                <SelectContent> {/* Removed direct bg, border, text-white */}
                    <SelectItem value="Engineering">Engineering</SelectItem>
                    <SelectItem value="Product">Product</SelectItem>
                    <SelectItem value="Design">Design</SelectItem>
                    <SelectItem value="Marketing">Marketing</SelectItem>
                    <SelectItem value="Sales">Sales</SelectItem>
                    <SelectItem value="HR">HR</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-4">
              <Label htmlFor="jobLocation" className="sm:text-right">
                Location
              </Label>
              <Select value={jobLocation} onValueChange={setJobLocation}>
                <SelectTrigger className="col-span-3"> {/* Removed direct bg, border, text-white */}
                  <SelectValue placeholder="Select location" />
                </SelectTrigger>
                <SelectContent> {/* Removed direct bg, border, text-white */}
                    <SelectItem value="Remote">Remote</SelectItem>
                    <SelectItem value="New York">New York</SelectItem>
                    <SelectItem value="London">London</SelectItem>
                    <SelectItem value="San Francisco">San Francisco</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-4">
              <Label htmlFor="jobExperienceLevel" className="sm:text-right">
                Experience
              </Label>
              <Select value={jobExperienceLevel} onValueChange={(value) => setJobExperienceLevel(value as JobPosting['experience_level'])}>
                <SelectTrigger className="col-span-3"> {/* Removed direct bg, border, text-white */}
                  <SelectValue placeholder="Select experience level" />
                </SelectTrigger>
                <SelectContent> {/* Removed direct bg, border, text-white */}
                    <SelectItem value="junior">Junior</SelectItem>
                    <SelectItem value="mid">Mid</SelectItem>
                    <SelectItem value="senior">Senior</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-4">
              <Label htmlFor="jobDescription" className="sm:text-right">
                Description
              </Label>
              <Textarea
                id="jobDescription"
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                className="col-span-3 h-32" // Removed direct bg, border, text-white
                placeholder="Enter job description..."
              />
            </div>
          </div>
          <Button onClick={handlePostJob} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg"> {/* Using primary button */}
            Post Job
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default HRAgent;