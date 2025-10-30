import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Briefcase, DollarSign, Megaphone, Target } from 'lucide-react';
import Modal from '@/components/common/Modal';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { showSuccess, showError, showLoading } from '@/utils/toast';
import { generateLeads, generateContent } from '@/lib/api'; // Assuming these API functions exist
import { useAppStore } from '@/lib/store';
import { Content } from '@/types';
import QuickActionButton from '@/components/common/QuickActionButton'; // Import new component

interface QuickAction {
  label: string;
  icon: React.ElementType;
  actionType: 'generateLeads' | 'createContent' | 'checkFinances' | 'postJob';
  description?: string;
  colorClass?: string;
  shadowClass?: string;
}

const quickActions: QuickAction[] = [
  { label: "Generate Leads", icon: Target, actionType: 'generateLeads', description: "Find new prospects", colorClass: 'text-fos-blue' },
  { label: "Create Content", icon: Megaphone, actionType: 'createContent', description: "Draft social posts, blogs", colorClass: 'text-fos-purple' },
  { label: "Check Finances", icon: DollarSign, actionType: 'checkFinances', description: "Review budget & runway", colorClass: 'text-fos-green' },
  { label: "Post Job", icon: Briefcase, actionType: 'postJob', description: "Hire new team members", colorClass: 'text-fos-yellow' },
];

const QuickActionsPanel: React.FC = () => {
  const { addContent, fetchInitialData } = useAppStore();
  const [openModal, setOpenModal] = React.useState<QuickAction['actionType'] | null>(null);
  const [leadIndustry, setLeadIndustry] = React.useState('SaaS');
  const [leadCount, setLeadCount] = React.useState(20);
  const [contentTopic, setContentTopic] = React.useState('');
  const [contentType, setContentType] = React.useState<Content['content_type']>('blog');
  const [isLoadingAction, setIsLoadingAction] = React.useState(false);

  const handleGenerateLeads = async () => {
    setIsLoadingAction(true);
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
    } finally {
      setIsLoadingAction(false);
    }
  };

  const handleCreateContent = async () => {
    setIsLoadingAction(true);
    const toastId = showLoading("Creating content...");
    try {
      const result = await generateContent(contentTopic, contentType);
      if (result.success && result.data) {
        addContent({
          ...result.data,
          scheduled_date: new Date(result.data.scheduled_date), // Convert string to Date
        });
        showSuccess(`Content "${contentTopic}" (${contentType}) created!`, toastId);
      } else {
        showError("Failed to create content.", toastId);
      }
      setOpenModal(null);
      setContentTopic('');
      setContentType('blog');
    } catch (error) {
      showError("Failed to create content.", toastId);
      console.error("Content creation error:", error);
    } finally {
      setIsLoadingAction(false);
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
                <Select value={leadIndustry} onValueChange={(value) => setLeadIndustry(value)} disabled={isLoadingAction}>
                  <SelectTrigger className="col-span-3"> {/* Removed direct bg, border, text-white */}
                    <SelectValue placeholder="Select an industry" />
                  </SelectTrigger>
                  <SelectContent> {/* Removed direct bg, border, text-white */}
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
                  className="col-span-3" // Removed direct bg, border, text-white
                  disabled={isLoadingAction}
                />
              </div>
            </div>
            <Button onClick={handleGenerateLeads} className="w-full"> {/* Using default primary button */}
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
                  className="col-span-3" // Removed direct bg, border, text-white
                  disabled={isLoadingAction}
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="type" className="text-right">
                  Type
                </Label>
                <Select value={contentType} onValueChange={(value) => setContentType(value as Content['content_type'])} disabled={isLoadingAction}>
                  <SelectTrigger className="col-span-3"> {/* Removed direct bg, border, text-white */}
                    <SelectValue placeholder="Select content type" />
                  </SelectTrigger>
                  <SelectContent> {/* Removed direct bg, border, text-white */}
                    <SelectItem value="blog">Blog Post</SelectItem>
                    <SelectItem value="social">Social Media Post</SelectItem>
                    <SelectItem value="email">Email Campaign</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button onClick={handleCreateContent} className="w-full"> {/* Using default primary button */}
              Create Content
            </Button>
          </div>
        );
      case 'checkFinances':
        return (
          <div className="text-center py-8">
            <DollarSign className="h-16 w-16 text-primary mx-auto mb-4" /> {/* Using primary for icon color */}
            <p className="text-lg text-muted-foreground">Navigating to CFO Agent dashboard...</p> {/* Updated text color */}
            <Button onClick={() => setOpenModal(null)} className="mt-4"> {/* Using default primary button */}
              Go to CFO Dashboard
            </Button>
          </div>
        );
      case 'postJob':
        return (
          <div className="text-center py-8">
            <Briefcase className="h-16 w-16 text-primary mx-auto mb-4" /> {/* Using primary for icon color */}
            <p className="text-lg text-muted-foreground">Opening Job Posting form...</p> {/* Updated text color */}
            <Button onClick={() => setOpenModal(null)} className="mt-4"> {/* Using default primary button */}
              Go to HR Dashboard
            </Button>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <Card className="text-card-foreground h-[450px] flex flex-col"> {/* Removed direct bg, border, shadow, text-white */}
      <CardHeader>
        <CardTitle className="text-xl font-semibold text-foreground">Quick Actions</CardTitle> {/* Updated text color */}
      </CardHeader>
      <CardContent className="flex-1 flex flex-col justify-center space-y-4 p-6">
        {quickActions.map((action) => (
          <QuickActionButton
            key={action.label}
            icon={action.icon}
            label={action.label}
            description={action.description}
            onClick={() => setOpenModal(action.actionType)}
            loading={isLoadingAction && openModal === action.actionType}
            colorClass={action.colorClass}
            // Removed shadowClass as global shadows are refined
          />
        ))}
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