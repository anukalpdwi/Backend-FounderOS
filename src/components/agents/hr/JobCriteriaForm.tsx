import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Briefcase, Building, MapPin, Award, FileText } from 'lucide-react';
import { JobPosting } from '@/types';
import { showSuccess, showError } from '@/utils/toast';

interface JobCriteriaFormProps {
  onSubmit: (jobDetails: { title: string; department: string; location: string; experience_level: JobPosting['experience_level']; description: string; }) => void;
  onSaveTemplate: (jobDetails: { title: string; department: string; location: string; experience_level: JobPosting['experience_level']; description: string; }) => void;
  initialData?: Partial<JobPosting>;
}

const departments = ["Engineering", "Product", "Design", "Marketing", "Sales", "HR", "Operations", "Customer Support"];
const locations = ["Remote", "New York", "London", "San Francisco", "Berlin", "Sydney"];
const experienceLevels: { label: string; value: JobPosting['experience_level'] }[] = [
  { label: "Junior (0-2 years)", value: "junior" },
  { label: "Mid-Level (2-5 years)", value: "mid" },
  { label: "Senior (5+ years)", value: "senior" },
];

const JobCriteriaForm: React.FC<JobCriteriaFormProps> = ({ onSubmit, onSaveTemplate, initialData }) => {
  const [jobTitle, setJobTitle] = React.useState(initialData?.title || '');
  const [jobDepartment, setJobDepartment] = React.useState(initialData?.department || departments[0]);
  const [jobLocation, setJobLocation] = React.useState(initialData?.location || locations[0]);
  const [jobExperienceLevel, setJobExperienceLevel] = React.useState<JobPosting['experience_level']>(initialData?.experience_level || 'mid');
  const [jobDescription, setJobDescription] = React.useState(initialData?.description || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobTitle.trim() || !jobDescription.trim()) {
      showError("Please fill in the job title and description.");
      return;
    }
    onSubmit({ title: jobTitle, department: jobDepartment, location: jobLocation, experience_level: jobExperienceLevel, description: jobDescription });
  };

  const handleSave = () => {
    if (!jobTitle.trim()) {
      showError("Please enter a job title to save as a template.");
      return;
    }
    onSaveTemplate({ title: jobTitle, department: jobDepartment, location: jobLocation, experience_level: jobExperienceLevel, description: jobDescription });
    showSuccess("Job posting criteria saved as template!");
  };

  return (
    <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white p-6 max-w-3xl mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-center">Define Your New Job Opening</CardTitle>
        <p className="text-gray-300 text-center mt-2">Provide the details for the position you want to fill.</p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Job Title */}
          <div className="grid gap-2">
            <Label htmlFor="jobTitle" className="text-gray-300 flex items-center gap-2">
              <Briefcase className="h-4 w-4" /> Job Title
            </Label>
            <Input
              id="jobTitle"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              placeholder="e.g., Senior Software Engineer"
              className="bg-white/5 border-gray-600 text-white placeholder:text-gray-400 focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
            />
          </div>

          {/* Department */}
          <div className="grid gap-2">
            <Label htmlFor="jobDepartment" className="text-gray-300 flex items-center gap-2">
              <Building className="h-4 w-4" /> Department
            </Label>
            <Select value={jobDepartment} onValueChange={setJobDepartment}>
              <SelectTrigger className="bg-white/5 border-gray-600 text-white">
                <SelectValue placeholder="Select department" />
              </SelectTrigger>
              <SelectContent className="bg-gray-800 border-gray-700 text-white">
                {departments.map(dept => (
                  <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Location */}
          <div className="grid gap-2">
            <Label htmlFor="jobLocation" className="text-gray-300 flex items-center gap-2">
              <MapPin className="h-4 w-4" /> Location
            </Label>
            <Select value={jobLocation} onValueChange={setJobLocation}>
              <SelectTrigger className="bg-white/5 border-gray-600 text-white">
                <SelectValue placeholder="Select location" />
              </SelectTrigger>
              <SelectContent className="bg-gray-800 border-gray-700 text-white">
                {locations.map(loc => (
                  <SelectItem key={loc} value={loc}>{loc}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Experience Level */}
          <div className="grid gap-2">
            <Label htmlFor="jobExperienceLevel" className="text-gray-300 flex items-center gap-2">
              <Award className="h-4 w-4" /> Experience Level
            </Label>
            <Select value={jobExperienceLevel} onValueChange={(value: JobPosting['experience_level']) => setJobExperienceLevel(value)}>
              <SelectTrigger className="bg-white/5 border-gray-600 text-white">
                <SelectValue placeholder="Select experience level" />
              </SelectTrigger>
              <SelectContent className="bg-gray-800 border-gray-700 text-white">
                {experienceLevels.map(level => (
                  <SelectItem key={level.value} value={level.value}>{level.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Job Description */}
          <div className="grid gap-2">
            <Label htmlFor="jobDescription" className="text-gray-300 flex items-center gap-2">
              <FileText className="h-4 w-4" /> Job Description
            </Label>
            <Textarea
              id="jobDescription"
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Provide a detailed description of the role, responsibilities, and qualifications."
              className="bg-white/5 border-gray-600 text-white h-32 resize-y placeholder:text-gray-400 focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
            />
          </div>

          <div className="flex justify-between items-center text-sm text-gray-400 mt-6">
            <span>Estimated posting time: ~1 minute</span>
            <Button variant="ghost" className="text-orange-500 hover:bg-white/10" onClick={handleSave} type="button">
              Save as Template
            </Button>
          </div>

          <Button type="submit" className="w-full mt-4 bg-orange-600 hover:bg-orange-700 text-white rounded-lg shadow-glow-yellow text-lg py-3">
            Post Job
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default JobCriteriaForm;