import React from 'react';
import { ContentCalendar, ContentPerformanceCharts } from '@/components/agents'; // Keep existing components
import { Button } from '@/components/ui/button';
import { Plus, Share2, CalendarDays, Megaphone } from 'lucide-react';
import Modal from '@/components/common/Modal';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { showSuccess, showError, showLoading } from '@/utils/toast';
import { generateContent } from '@/lib/api'; // Keep if we want a generic content generator later
import { Content, Activity } from '@/types';
import { useAppStore } from '@/lib/store';
import { Card } from '@/components/ui/card'; // Import Card component
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

// New CMO Agent Components
import ContentCreationCTA from '@/components/agents/cmo/ContentCreationCTA';
import ContentCriteriaForm from '@/components/agents/cmo/ContentCriteriaForm';
import ContentGenerationLoading from '@/components/agents/cmo/ContentGenerationLoading';
import ContentPreviewAndSchedule from '@/components/agents/cmo/ContentPreviewAndSchedule';

const CMOAgent: React.FC = () => {
  const navigate = useNavigate();
  const { addContent, cmoWizardStep, setCmoWizardStep, generatedContent, setGeneratedContent, addActivity } = useAppStore();

  const [currentContentCriteria, setCurrentContentCriteria] = React.useState({
    topic: '',
    contentType: 'blog' as Content['content_type'],
    tone: 'professional',
    platform: 'Website',
  });
  const [loadingActivities, setLoadingActivities] = React.useState<Activity[]>([]);

  const handleStartContentCreation = () => {
    setCmoWizardStep(1); // Move to Content Criteria Form
  };

  const handleGenerateContentSubmit = async (topic: string, contentType: Content['content_type'], tone: string, platform: string) => {
    setCurrentContentCriteria({ topic, contentType, tone, platform });
    setCmoWizardStep(2); // Move to Loading State

    try {
      const result = await generateContent(topic, contentType, tone, platform);
      if (result.success && result.data) {
        addContent({
          ...result.data,
          scheduled_date: new Date(result.data.scheduled_date), // Ensure Date object
        });
        setGeneratedContent({
          ...result.data,
          scheduled_date: new Date(result.data.scheduled_date), // Ensure Date object
          fullContent: result.data.fullContent, // Pass full content
          generatedImageUrl: result.generatedImageUrl, // Pass generated image URL
        });
        addActivity({
          id: `cmo-content-gen-${Date.now()}`,
          agent: 'CMO Agent',
          action: `Generated ${contentType} content: "${topic}"`,
          details: `Platform: ${platform} • Tone: ${tone}`,
          status: 'success',
          timestamp: new Date(),
          agentIcon: Megaphone,
          agentColor: 'bg-purple-500',
          actionType: 'post',
        });
        // The onComplete for loading will handle setting step 3
      } else {
        showError("Failed to generate content.");
        setCmoWizardStep(1); // Go back to form on error
      }
    } catch (error) {
      showError("Failed to generate content. Please try again.", error);
      console.error("Content generation error:", error);
      setCmoWizardStep(1); // Go back to form on error
    }
  };

  const handleCancelGeneration = () => {
    showSuccess("Content generation cancelled.");
    setCmoWizardStep(1); // Go back to form
  };

  const handleContentGenerationComplete = (activities: Activity[]) => {
    setLoadingActivities(activities); // Store activities from loading state
    setCmoWizardStep(3); // Move to Content Preview
  };

  const handleSaveContentTemplate = (topic: string, contentType: Content['content_type'], tone: string, platform: string) => {
    showSuccess("Content criteria saved as template!");
    // In a real app, this would save to Supabase or local storage
  };

  const handleGenerateAnotherContent = () => {
    setGeneratedContent(null); // Clear previous content
    setCmoWizardStep(1); // Go back to the criteria form
  };

  const handleEditGeneratedContent = (updatedContent: Content) => {
    setGeneratedContent(updatedContent);
    // In a real app, you'd also update this in Supabase
  };

  const handleScheduleGeneratedContent = (contentId: string, scheduledDate: Date) => {
    // In a real app, update content status and scheduled_date in Supabase
    setGeneratedContent(prev => prev ? { ...prev, status: 'scheduled', scheduled_date: scheduledDate } : null);
    addActivity({
      id: `cmo-content-schedule-${Date.now()}`,
      agent: 'CMO Agent',
      action: `Scheduled content: "${generatedContent?.title}"`,
      details: `For: ${format(scheduledDate, 'MMM dd, yyyy')} on ${generatedContent?.platform}`,
      status: 'success',
      timestamp: new Date(),
      agentIcon: CalendarDays,
      agentColor: 'bg-fos-blue',
      actionType: 'post',
    });
  };

  const handlePublishGeneratedContent = (contentId: string) => {
    // In a real app, update content status to 'published' in Supabase
    setGeneratedContent(prev => prev ? { ...prev, status: 'published', scheduled_date: new Date() } : null);
    addActivity({
      id: `cmo-content-publish-${Date.now()}`,
      agent: 'CMO Agent',
      action: `Published content: "${generatedContent?.title}"`,
      details: `Platform: ${generatedContent?.platform}`,
      status: 'success',
      timestamp: new Date(),
      agentIcon: Send,
      agentColor: 'bg-fos-green',
      actionType: 'post',
    });
  };

  return (
    <div className="min-h-full">
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-4">
          <button onClick={() => navigate('/')} className="text-gray-400 hover:text-white transition-colors">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white flex items-center gap-2">
            CMO Agent Dashboard <Megaphone className="h-8 w-8 text-purple-500" />
          </h1>
        </div>
        <p className="text-gray-300 mb-8">Your CMO Agent helps you automate your marketing efforts.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Main Content Area (Wizard) */}
        <div className="lg:col-span-2 flex flex-col">
          {cmoWizardStep === 0 && (
            <ContentCreationCTA onGenerateContentClick={handleStartContentCreation} />
          )}

          {cmoWizardStep === 1 && (
            <ContentCriteriaForm
              onSubmit={handleGenerateContentSubmit}
              onSaveTemplate={handleSaveContentTemplate}
            />
          )}

          {cmoWizardStep === 2 && (
            <ContentGenerationLoading
              topic={currentContentCriteria.topic}
              contentType={currentContentCriteria.contentType}
              platform={currentContentCriteria.platform}
              onCancel={handleCancelGeneration}
              onComplete={handleContentGenerationComplete}
            />
          )}

          {cmoWizardStep === 3 && generatedContent && (
            <ContentPreviewAndSchedule
              content={generatedContent}
              generatedImageUrl={generatedContent.generatedImageUrl}
              onGenerateAnotherContent={handleGenerateAnotherContent}
              onEditContent={handleEditGeneratedContent}
              onScheduleContent={handleScheduleGeneratedContent}
              onPublishContent={handlePublishGeneratedContent}
            />
          )}
        </div>

        {/* Right Column for Calendar and Performance */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          <ContentCalendar />
          <ContentPerformanceCharts />
          <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white p-6">
            <h3 className="text-lg sm:text-xl font-semibold mb-4">Other Marketing Actions</h3>
            <div className="space-y-4">
              <Button
                variant="outline"
                className="w-full bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15 hover:text-white rounded-lg flex items-center justify-center gap-2"
                onClick={() => showSuccess("Simulating email campaign management...")}
              >
                <Mail className="h-5 w-5" /> Manage Email Campaigns
              </Button>
              <Button
                variant="outline"
                className="w-full bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15 hover:text-white rounded-lg flex items-center justify-center gap-2"
                onClick={() => showSuccess("Simulating ad campaign optimization...")}
              >
                <Megaphone className="h-5 w-5" /> Optimize Ad Campaigns
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default CMOAgent;