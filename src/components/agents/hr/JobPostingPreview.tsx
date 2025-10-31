import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, Share2, Briefcase, ArrowLeft, Users, Edit } from 'lucide-react';
import { JobPosting } from '@/types';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { showSuccess } from '@/utils/toast';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface JobPostingPreviewProps {
  jobPosting: JobPosting;
  onPostAnotherJob: () => void;
  onManageApplicants: (jobId: string) => void;
}

const JobPostingPreview: React.FC<JobPostingPreviewProps> = ({ jobPosting, onPostAnotherJob, onManageApplicants }) => {
  const navigate = useNavigate();

  const handleDownload = () => {
    showSuccess("Downloading job description as PDF!");
    // Simulate PDF download
  };

  const handleShare = () => {
    showSuccess("Job posting shared successfully!");
    // Simulate share modal
  };

  const getStatusBadgeClass = (status: JobPosting['status']) => {
    switch (status) {
      case 'open': return 'bg-green-500/20 text-green-300';
      case 'closed': return 'bg-red-500/20 text-red-300';
      case 'draft': return 'bg-gray-500/20 text-gray-300';
      default: return 'bg-gray-500/20 text-gray-300';
    }
  };

  return (
    <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white p-6 max-w-5xl mx-auto my-8">
      <CardHeader className="text-center">
        <CardTitle className="text-3xl font-bold text-fos-green flex items-center justify-center gap-3">
          <Briefcase className="h-8 w-8" /> Job Posted!
        </CardTitle>
        <p className="text-gray-300 mt-2">Your new job opening is now live.</p>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-center sm:justify-between items-center gap-4">
          <Button
            className="bg-orange-600 hover:bg-orange-700 text-white rounded-lg shadow-glow-yellow"
            onClick={() => onManageApplicants(jobPosting.id)}
          >
            <Users className="h-4 w-4 mr-2" /> Manage Applicants
          </Button>
          <div className="flex gap-3">
            <Button
              variant="outline"
              className="bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15 hover:text-white rounded-lg"
              onClick={handleDownload}
            >
              <Download className="h-4 w-4 mr-2" /> Download PDF
            </Button>
            <Button
              variant="outline"
              className="bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15 hover:text-white rounded-lg"
              onClick={handleShare}
            >
              <Share2 className="h-4 w-4 mr-2" /> Share Posting
            </Button>
          </div>
        </div>

        <div className="bg-white/5 border border-gray-600 rounded-lg p-4 custom-scrollbar max-h-[500px] overflow-y-auto prose prose-invert max-w-none">
          <h2 className="text-2xl font-bold text-white mb-2">{jobPosting.title}</h2>
          <div className="flex items-center gap-2 mb-4">
            <Badge className={cn("text-xs font-normal", getStatusBadgeClass(jobPosting.status))}>
              {jobPosting.status.charAt(0).toUpperCase() + jobPosting.status.slice(1)}
            </Badge>
            <span className="text-sm text-gray-400">• {jobPosting.department}</span>
            <span className="text-sm text-gray-400">• {jobPosting.location}</span>
            <span className="text-sm text-gray-400">• {jobPosting.experience_level.charAt(0).toUpperCase() + jobPosting.experience_level.slice(1)}</span>
          </div>
          <p className="text-gray-300 text-sm mb-4">Posted on: {format(jobPosting.posted_date, 'MMM dd, yyyy')}</p>
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {jobPosting.description}
          </ReactMarkdown>
          <p className="text-gray-400 text-xs mt-4">
            *This is a simulated job posting. In a real application, this would be a live job board entry.*
          </p>
        </div>

        <div className="flex flex-col sm:flex-row justify-center gap-4 mt-8">
          <Button
            variant="outline"
            className="bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15 hover:text-white rounded-lg"
            onClick={onPostAnotherJob}
          >
            Post Another Job
          </Button>
          <Button
            className="bg-fos-blue hover:bg-blue-700 text-white rounded-lg shadow-glow-blue"
            onClick={() => navigate('/')}
          >
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to Dashboard
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default JobPostingPreview;