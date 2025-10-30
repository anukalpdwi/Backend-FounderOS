import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Briefcase, DollarSign, Megaphone, Target, Plus } from 'lucide-react';
import Modal from '@/components/common/Modal';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { showSuccess, showError, showLoading, dismissToast } from '@/utils/toast';
import { generateLeads } from '@/lib/api'; // Assuming these API functions exist
import { useAppStore } from '@/lib/store';
import { Content } from '@/types';

interface QuickAction {
  label: string;
  icon: React.ElementType;
  actionType: 'generateLeads' | 'createContent' | 'checkFinances' | 'postJob';
}

const quickActions: QuickAction[] = [
  { label: "Generate Leads", icon: Target, actionType: 'generateLeads' },
  { label: "Create Content", icon: Megaphone, actionType: 'createContent' },
  { label: "Check Finances", icon: DollarSign, actionType: 'checkFinances' },
  { label: "Post Job", icon: Briefcase, actionType: 'postJob' },
];

const QuickActionsPanel: React.FC = () => {
  const { addContent, fetchInitialData } = useAppStore();
  const [openModal, setOpenModal] = React.useState<QuickAction['actionType'] | null>(null);
  const [leadIndustry, setLeadIndustry] = React.useState('SaaS');
  const [leadCount, setLeadCount] = React.useState(20);
  const [contentTopic, setContentTopic] = React.useState('');
  const [contentType, setContentType] = React.useState<Content['content_type']>('blog');

  const handleGenerateLeads = async () => {
    const toastId = showLoading("Generating leads...");
    try {
      const result = await generateLeads(leadIndustry, leadCount); // This is already integrated with Supabase
      if (result.success) {
        showSuccess(`${leadCount} leads generated for ${leadIndustry} industry!`, toastId);
        fetchInitialData(); // Re-fetch leads to update the table
      } else {
        showError("Failed to generate leads.", toastId);
      }
      setOpenModal(null);
    } catch (error) {
      showError("Failed to generate leads.", toastId);
      console.error("Lead generation error:", error);
    }
  };

  const handleCreateContent = async () => {
    const toastId = showLoading("Creating content...");
    try {
      await addContent({
        title: contentTopic,
        content_type: contentType,
        status: 'draft', // Start as draft
        platform: 'Website', // Default platform
        scheduled_date: new Date(), // Current date as draft date
        performance_metrics: {},
      });
      showSuccess(`Content "${contentTopic}" (${contentType}) created!`, toastId);
      setOpenModal(null);
      setContentTopic('');
      setContentType('blog');
      fetchInitialData(); // Re-fetch content to update the table/calendar
    } catch (error) {
      showError("Failed to create content.", toastId);
      console.error("Content creation error:", error);
    }
  };

  const renderModalContent = () => {
    switch (openModal) {
      case 'generateLeads':
        return (
          <div>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="industry" className="text-right">
                  Industry
                </Label>
                <Select value={leadIndustry} onValueChange={(value) => setLeadIndustry(value)}>
                  <SelectTrigger className="col-span-3 bg-white/5 border-gray-600 text-white">
                    <SelectValue placeholder="Select an industry" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-gray-700 text-white">
                    <SelectItem value="SaaS">SaaS</SelectItem>
                    <SelectItem value="Healthcare">Healthcare</SelectItem>
                    <SelectItem value="E-commerce">E-commerce</SelectItem>
                    <SelectItem value="Fintech">Fintech</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="count" className="text-right">
                  Count
                </Label>
                <Input
                  id="count"
                  type="number"
                  value={leadCount}
                  onChange={(e) => setLeadCount(Number(e.target.value))}
                  className="col-span-3 bg-white/5 border-gray-600 text-white"
                />
              </div>
            </div>
            <Button onClick={handleGenerateLeads} className="w-full bg-fos-blue hover:bg-blue-700 text-white rounded-lg shadow-glow-blue">
              Generate Leads
            </Button>
          </div>
        );
      case 'createContent':
        return (
          <div>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="topic" className="text-right">
                  Topic
                </Label>
                <Input
                  id="topic"
                  value={contentTopic}
                  onChange={(e) => setContentTopic(e.target.value)}
                  className="col-span-3 bg-white/5 border-gray-600 text-white"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="type" className="text-right">
                  Type
                </Label>
                <Select value={contentType} onValueChange={(value) => setContentType(value as Content['content_type'])}>
                  <SelectTrigger className="col-span-3 bg-white/5 border-gray-600 text-white">
                    <SelectValue placeholder="Select content type" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-gray-700 text-white">
                    <SelectItem value="blog">Blog Post</SelectItem>
                    <SelectItem value="social">Social Media Post</SelectItem>
                    <SelectItem value="email">Email Campaign</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button onClick={handleCreateContent} className="w-full bg-fos-blue hover:bg-blue-700 text-white rounded-lg shadow-glow-blue">
              Create Content
            </Button>
          </div>
        );
      case 'checkFinances':
        return (
          <div className="text-center py-8">
            <DollarSign className="h-16 w-16 text-fos-blue mx-auto mb-4" />
            <p className="text-lg text-gray-300">Navigating to CFO Agent dashboard...</p>
            <Button onClick={() => setOpenModal(null)} className="mt-4 bg-fos-blue hover:bg-blue-700 text-white rounded-lg">
              Go to CFO Dashboard
            </Button>
          </div>
        );
      case 'postJob':
        return (
          <div className="text-center py-8">
            <Briefcase className="h-16 w-16 text-fos-blue mx-auto mb-4" />
            <p className="text-lg text-gray-300">Opening Job Posting form...</p>
            <Button onClick={() => setOpenModal(null)} className="mt-4 bg-fos-blue hover:bg-blue-700 text-white rounded-lg">
              Go to HR Dashboard
            </Button>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white h-[450px] flex flex-col">
      <CardHeader>
        <CardTitle className="text-xl font-semibold">Quick Actions</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col justify-center space-y-4 p-6">
        {quickActions.map((action) => {
          const ActionIcon = action.icon;
          return (
            <Button
              key={action.label}
              className="w-full h-16 bg-white/5 border border-gray-600 text-white hover:bg-white/15 rounded-lg flex items-center justify-start gap-4 text-lg shadow-md hover:shadow-glow-blue transition-all duration-200"
              onClick={() => setOpenModal(action.actionType)}
            >
              <ActionIcon className="h-6 w-6 text-fos-blue" />
              {action.label}
              <Plus className="ml-auto h-5 w-5 text-gray-400" />
            </Button>
          );
        })}
      </CardContent>

      <Modal
        isOpen={!!openModal}
        onClose={() => setOpenModal(null)}
        title={openModal ? quickActions.find(a => a.actionType === openModal)?.label || '' : ''}
        description={
          openModal === 'generateLeads' ? 'Configure your lead generation.' :
          openModal === 'createContent' ? 'Specify details for content creation.' :
          undefined
        }
      >
        {renderModalContent()}
      </Modal>
    </Card>
  );
};

export default QuickActionsPanel;