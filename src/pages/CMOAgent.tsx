import React from 'react';
import { Button } from '@/components/ui/button';
import { Plus, Share2, CalendarDays, Megaphone, ArrowLeft, Send, FileText } from 'lucide-react';
import { showSuccess, showError, showLoading } from '@/utils/toast';
import { generateContent } from '@/lib/api';
import { Content, Activity, ContentStyle, ContentTone, ImageStyle, ColorScheme, HashtagOption, EmojiOption, CallToActionType, AudienceType, SocialPostPlatform, ContentTemplate } from '@/types';
import { useAppStore } from '@/lib/store';
import { Card } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';
import { format, isToday, isThisWeek } from 'date-fns';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';

// New CMO Agent Components
import CMOAgentHeader from '@/components/agents/cmo/CMOAgentHeader';
import ContentCreationHero from '@/components/agents/cmo/content-creation/ContentCreationHero';
import ContentTypeSelector from '@/components/agents/cmo/content-creation/ContentTypeSelector';
import SocialPostCreatorForm from '@/components/agents/cmo/content-creation/SocialPostCreatorForm';
import ContentGenerationLoading from '@/components/agents/cmo/ContentGenerationLoading';
import ContentPreviewAndSchedule from '@/components/agents/cmo/ContentPreviewAndSchedule';
import CMOSidebar from '@/components/agents/cmo/CMOSidebar';
import PostCard from '@/components/agents/cmo/PostCard';
import IdeaGenerator from '@/components/agents/cmo/IdeaGenerator';
import ContentTemplateCard from '@/components/agents/cmo/ContentTemplateCard';
import ContentPerformanceCharts from '@/components/agents/cmo/ContentPerformanceCharts'; // Import ContentPerformanceCharts

const CMOAgent: React.FC = () => {
  const navigate = useNavigate();
  const {
    cmoWizardStep,
    setCmoWizardStep,
    generatedContent,
    setGeneratedContent,
    addActivity,
    updateCMOAgentStatus,
    cmoAgentStatus,
    cmoContentLibrary,
    addContentToLibrary,
    updateContentInLibrary,
    deleteContentFromLibrary,
    cmoPerformanceInsights, // Now from store
    cmoContentTemplates,
    addContentTemplate,
    deleteContentTemplate,
  } = useAppStore();

  const [selectedContentType, setSelectedContentType] = React.useState<Content['content_type'] | null>(null);
  const [currentContentCriteria, setCurrentContentCriteria] = React.useState<{
    topic: string;
    contentType: Content['content_type'];
    contentStyle: ContentStyle;
    tone: ContentTone;
    platforms: string[]; // Now an array with one item
    includeImage: 'ai' | 'upload' | 'none';
    imageStyle?: ImageStyle;
    colorScheme?: ColorScheme;
    hashtagOption?: HashtagOption;
    emojiOption?: EmojiOption;
    callToAction?: CallToActionType;
    audience?: AudienceType;
    customHashtags?: string;
    customCallToActionLink?: string;
  } | null>(null);
  const [loadingActivities, setLoadingActivities] = React.useState<Activity[]>([]);
  const [prefilledTopic, setPrefilledTopic] = React.useState<string>('');
  const [prefilledTemplateCriteria, setPrefilledTemplateCriteria] = React.useState<ContentTemplate['criteria'] | null>(null);

  // Helper to reset wizard state
  const resetWizard = () => {
    setCmoWizardStep(0);
    setSelectedContentType(null);
    setCurrentContentCriteria(null);
    setGeneratedContent(null);
    setLoadingActivities([]);
    setPrefilledTopic('');
    setPrefilledTemplateCriteria(null);
    updateCMOAgentStatus('idle', 'Awaiting instructions');
  };

  // Step 0: Hero CTA
  const handleStartContentCreation = () => {
    setCmoWizardStep(1); // Move to Content Type Selection
    updateCMOAgentStatus('active', 'Selecting content type');
  };

  // Step 1: Content Type Selection
  const handleSelectContentType = (type: Content['content_type']) => {
    setSelectedContentType(type);
    setCmoWizardStep(2); // Move to Content Creator Form
    updateCMOAgentStatus('active', `Creating ${type} content`);
  };

  // Step 2: Content Creator Form (SocialPostCreatorForm for social, generic for others)
  const handleGenerateContentSubmit = async (
    topic: string,
    contentType: Content['content_type'],
    contentStyle: ContentStyle,
    tone: ContentTone,
    platforms: string[], // Now an array with one item
    includeImage: 'ai' | 'upload' | 'none',
    imageStyle?: ImageStyle,
    colorScheme?: ColorScheme,
    hashtagOption?: HashtagOption,
    emojiOption?: EmojiOption,
    callToAction?: CallToActionType,
    audience?: AudienceType,
    customHashtags?: string,
    customCallToActionLink?: string,
  ) => {
    setCurrentContentCriteria({
      topic, contentType, contentStyle, tone, platforms, includeImage,
      imageStyle, colorScheme, hashtagOption, emojiOption, callToAction, audience,
      customHashtags, customCallToActionLink,
    });
    setCmoWizardStep(3); // Move to Loading State
    updateCMOAgentStatus('generating_content', `Generating ${contentType} content: "${topic}"`);

    try {
      const result = await generateContent(
        topic, contentType, tone, platforms, // Pass the platforms array (now with one item)
        contentStyle, imageStyle, colorScheme, hashtagOption, emojiOption, callToAction, audience
      );
      if (result.success && result.data) {
        const newContentItem: Content = {
          ...result.data,
          scheduled_date: new Date(result.data.scheduled_date),
          fullcontent: result.data.fullcontent,
          generatedImageUrl: result.data.generatedImageUrl,
          contentStyle, tone, platforms, imageStyle, colorScheme, hashtagOption, emojiOption, callToAction, audience,
        };
        setGeneratedContent(newContentItem);
        // The onComplete for loading will handle setting step 4
      } else {
        showError("Failed to generate content.");
        setCmoWizardStep(2); // Go back to form on error
        updateCMOAgentStatus('idle', 'Content generation failed');
      }
    } catch (error) {
      showError("Failed to generate content. Please try again.", error);
      console.error("Content generation error:", error);
      setCmoWizardStep(2); // Go back to form on error
      updateCMOAgentStatus('idle', 'Content generation failed');
    }
  };

  // Step 3: Content Generation Loading
  const handleCancelGeneration = () => {
    showSuccess("Content generation cancelled.");
    setCmoWizardStep(2); // Go back to form
    updateCMOAgentStatus('idle', 'Content generation cancelled');
  };

  const handleContentGenerationComplete = (activities: Activity[]) => {
    setLoadingActivities(activities); // Store activities from loading state
    setCmoWizardStep(4); // Move to Content Preview
    updateCMOAgentStatus('active', `Content draft ready: "${generatedContent?.title}"`);
    addActivity({
      id: `cmo-content-created-${Date.now()}`,
      agent: 'CMO Agent',
      action: `Created ${generatedContent?.content_type} content`,
      details: `Topic: ${generatedContent?.title} • Platforms: ${generatedContent?.platforms?.join(', ')}`,
      status: 'success',
      timestamp: new Date(),
      agentIcon: Megaphone,
      agentColor: 'bg-purple-500',
      actionType: 'post',
    });
  };

  // Step 4: Content Preview & Edit
  const handleGenerateAnotherContent = () => {
    resetWizard();
    setCmoWizardStep(1); // Go back to content type selection
  };

  const handleEditGeneratedContent = (updatedContent: Content) => {
    setGeneratedContent(updatedContent);
    // In a real app, you'd also update this in Supabase
    updateContentInLibrary(updatedContent.id, updatedContent);
  };

  const handleScheduleGeneratedContent = (contentId: string, scheduledDate: Date, platform: string) => {
    if (!generatedContent) return;

    const updatedContent = {
      ...generatedContent,
      status: 'scheduled' as Content['status'],
      scheduled_date: scheduledDate,
      platforms: generatedContent.platforms?.includes(platform) ? generatedContent.platforms : [...(generatedContent.platforms || []), platform],
    };
    setGeneratedContent(updatedContent);
    addContentToLibrary(updatedContent); // Add to library if not already there, or update
    updateContentInLibrary(contentId, updatedContent);

    addActivity({
      id: `cmo-content-schedule-${Date.now()}`,
      agent: 'CMO Agent',
      action: `Scheduled content: "${generatedContent?.title}"`,
      details: `For: ${format(scheduledDate, 'MMM dd, yyyy HH:mm')} on ${platform}`,
      status: 'success',
      timestamp: new Date(),
      agentIcon: CalendarDays,
      agentColor: 'bg-fos-blue',
      actionType: 'post',
    });
    updateCMOAgentStatus('active', `Scheduled content for ${format(scheduledDate, 'MMM dd')}`);
  };

  const handlePublishGeneratedContent = (contentId: string, platform: string) => {
    if (!generatedContent) return;

    const updatedContent = {
      ...generatedContent,
      status: 'published' as Content['status'],
      scheduled_date: new Date(), // Set published date to now
      performance_metrics: { // Simulate some performance metrics on publish
        views: Math.floor(Math.random() * 1000) + 500,
        clicks: Math.floor(Math.random() * 50) + 20,
        engagement: parseFloat((Math.random() * 0.03 + 0.02).toFixed(3)), // 2-5% engagement
      },
      platforms: generatedContent.platforms?.includes(platform) ? generatedContent.platforms : [...(generatedContent.platforms || []), platform],
    };
    setGeneratedContent(updatedContent);
    addContentToLibrary(updatedContent); // Add to library if not already there, or update
    updateContentInLibrary(contentId, updatedContent);

    addActivity({
      id: `cmo-content-publish-${Date.now()}`,
      agent: 'CMO Agent',
      action: `Published content: "${generatedContent?.title}"`,
      details: `Platform: ${platform}`,
      status: 'success',
      timestamp: new Date(),
      agentIcon: Send,
      agentColor: 'bg-fos-green',
      actionType: 'post',
    });
    updateCMOAgentStatus('posting_content', `Published content on ${platform}`);
  };

  const handleBackToForm = () => {
    setCmoWizardStep(2); // Go back to the content creation form
  };

  // Sidebar actions
  const handleViewFullCalendar = () => {
    navigate('/cmoagent/calendar'); // Navigate to the new ContentCalendarPage
    showSuccess("Opening full content calendar!");
  };

  const handleEditScheduledContent = (contentId: string) => {
    const contentToEdit = cmoContentLibrary.find(item => item.id === contentId);
    if (contentToEdit) {
      setGeneratedContent(contentToEdit);
      setSelectedContentType(contentToEdit.content_type);
      setCmoWizardStep(4); // Go to preview/edit step
      showSuccess(`Editing scheduled content: "${contentToEdit.title}"`);
    } else {
      showError("Content not found in library.");
    }
  };

  const handleCancelScheduledContent = (contentId: string) => {
    deleteContentFromLibrary(contentId);
    showSuccess("Scheduled content cancelled and removed from library.");
    addActivity({
      id: `cmo-content-cancel-${Date.now()}`,
      agent: 'CMO Agent',
      action: `Cancelled scheduled content`,
      details: `Content ID: ${contentId}`,
      status: 'success',
      timestamp: new Date(),
      agentIcon: CalendarDays,
      agentColor: 'bg-fos-red',
      actionType: 'post',
    });
  };

  const handleViewPostDetails = (contentId: string) => {
    showSuccess(`Viewing post details for ${contentId} (feature coming soon!)`);
  };

  const handleUseIdeaForContent = (idea: string) => {
    setPrefilledTopic(idea);
    setCmoWizardStep(1); // Go to content type selection, then form will pick up prefilled topic
    showSuccess(`Starting content creation with idea: "${idea}"`);
  };

  const handleUseTemplate = (template: ContentTemplate) => {
    setPrefilledTemplateCriteria(template.criteria);
    setSelectedContentType(template.criteria.contentType);
    setCmoWizardStep(2); // Go to content creation form
    addActivity({
      id: `cmo-template-use-${Date.now()}`,
      agent: 'CMO Agent',
      action: `Used content template: "${template.name}"`,
      details: `Topic: ${template.criteria.topic} • Type: ${template.criteria.contentType}`,
      status: 'success',
      timestamp: new Date(),
      agentIcon: FileText,
      agentColor: 'bg-purple-500',
      actionType: 'other',
    });
  };

  const handleDeleteTemplate = (templateId: string) => {
    // Assuming you have a deleteContentTemplate action in your store
    // deleteContentTemplate(templateId);
    showError("Template deletion is not yet implemented. (Simulated)");
  };

  // Calculate quick stats for header
  const publishedContentThisWeek = cmoContentLibrary.filter(
    (content) => content.status === 'published' && content.scheduled_date &&
      isThisWeek(content.scheduled_date, { weekStartsOn: 1 })
  );
  const postsThisWeek = publishedContentThisWeek.length;

  const totalImpressions = cmoContentLibrary.reduce((sum, content) =>
    sum + (content.performance_metrics.views || 0), 0
  );

  const totalEngagement = cmoContentLibrary.reduce((sum, content) =>
    sum + (content.performance_metrics.engagement || 0), 0
  );
  const publishedContentCount = cmoContentLibrary.filter(c => c.status === 'published').length;
  const averageEngagementRate = publishedContentCount > 0
    ? ((totalEngagement / publishedContentCount) * 100).toFixed(1)
    : '0.0';

  return (
    <div className="min-h-full flex flex-col">
      <CMOAgentHeader
        postsThisWeek={postsThisWeek}
        totalImpressions={totalImpressions}
        averageEngagementRate={parseFloat(averageEngagementRate)}
        agentStatus={cmoAgentStatus}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1">
        {/* Main Content Area (Wizard) */}
        <div className="lg:col-span-2 flex flex-col">
          {cmoWizardStep === 0 && (
            <ContentCreationHero onStartCreation={handleStartContentCreation} />
          )}

          {cmoWizardStep === 1 && (
            <ContentTypeSelector onSelectContentType={handleSelectContentType} />
          )}

          {cmoWizardStep === 2 && selectedContentType && (
            // Render specific form based on selectedContentType
            selectedContentType === 'social' || selectedContentType === 'twitter_thread' ? (
              <SocialPostCreatorForm
                key={selectedContentType + (prefilledTopic || '') + (prefilledTemplateCriteria?.topic || '')} // Changed key prop
                onSubmit={handleGenerateContentSubmit}
                onSaveTemplate={(topic, contentType, contentStyle, tone, platforms, includeImage, imageStyle, colorScheme, hashtagOption, emojiOption, callToAction, audience, customHashtags, customCallToActionLink) => {
                  addContentTemplate({
                    id: `tpl-${Date.now()}`,
                    name: `${topic} (${contentType})`,
                    usedCount: 0,
                    criteria: { topic, contentType, contentStyle, tone, platforms, imageStyle, colorScheme, hashtagOption, emojiOption, callToAction, audience, customHashtags, customCallToActionLink },
                    createdAt: new Date(),
                  });
                  showSuccess("Template saved!");
                }}
                selectedContentType={selectedContentType}
                initialTopic={prefilledTopic}
                initialData={prefilledTemplateCriteria || undefined}
              />
            ) : (
              // Fallback for other content types (Blog, Email, Video Script)
              <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white p-6 max-w-3xl mx-auto my-8">
                <h2 className="text-2xl font-bold text-center mb-4">Create {selectedContentType.replace(/_/g, ' ').replace(/\b\w/g, char => char.toUpperCase())}</h2>
                <p className="text-gray-300 text-center mb-6">This content type is under development. For now, you can generate a basic draft.</p>
                <Input
                  placeholder="Enter topic..."
                  value={currentContentCriteria?.topic || prefilledTopic || prefilledTemplateCriteria?.topic || ''}
                  onChange={(e) => setCurrentContentCriteria(prev => prev ? { ...prev, topic: e.target.value } : {
                    topic: e.target.value,
                    contentType: selectedContentType,
                    contentStyle: 'Educational',
                    tone: 'Professional',
                    platforms: ['Website'], // Default platform for non-social
                    includeImage: 'none',
                  })}
                  className="bg-white/5 border-gray-600 text-white placeholder:text-gray-400 focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
                />
                <Button
                  className="w-full mt-4 bg-purple-600 hover:bg-purple-700 text-white rounded-lg shadow-glow-blue text-lg py-3"
                  onClick={() => handleGenerateContentSubmit(
                    currentContentCriteria?.topic || prefilledTopic || prefilledTemplateCriteria?.topic || 'Default Topic',
                    selectedContentType,
                    currentContentCriteria?.contentStyle || prefilledTemplateCriteria?.contentStyle || 'Educational',
                    currentContentCriteria?.tone || prefilledTemplateCriteria?.tone || 'Professional',
                    currentContentCriteria?.platforms || prefilledTemplateCriteria?.platforms || ['Website'], // Default platform for non-social
                    currentContentCriteria?.includeImage || 'none',
                  )}
                  disabled={!currentContentCriteria?.topic && !prefilledTopic && !prefilledTemplateCriteria?.topic}
                >
                  Generate Draft
                </Button>
                <Button
                  variant="link"
                  className="w-full mt-4 text-gray-400 hover:text-white"
                  onClick={() => setCmoWizardStep(1)}
                >
                  <ArrowLeft className="h-4 w-4 mr-2" /> Back to Content Type Selection
                </Button>
              </Card>
            )
          )}

          {cmoWizardStep === 3 && currentContentCriteria && (
            <ContentGenerationLoading
              topic={currentContentCriteria.topic}
              contentType={currentContentCriteria.contentType}
              platforms={currentContentCriteria.platforms}
              onCancel={handleCancelGeneration}
              onComplete={handleContentGenerationComplete}
            />
          )}

          {cmoWizardStep === 4 && generatedContent && (
            <ContentPreviewAndSchedule
              content={generatedContent}
              onGenerateAnotherContent={handleGenerateAnotherContent}
              onEditContent={handleEditGeneratedContent}
              onScheduleContent={handleScheduleGeneratedContent}
              onPublishContent={handlePublishGeneratedContent}
              onBackToForm={handleBackToForm}
            />
          )}

          {/* Content Performance Charts - Display when not in wizard mode */}
          {cmoWizardStep === 0 && (
            <div className="mt-8">
              <h2 className="text-2xl font-bold text-white mb-6">Content Performance</h2>
              <ContentPerformanceCharts />
            </div>
          )}
        </div>

        {/* Right Sidebar */}
        <div className="lg:col-span-1">
          <CMOSidebar
            onViewFullCalendar={handleViewFullCalendar}
            onEditScheduledContent={handleEditScheduledContent}
            onCancelScheduledContent={handleCancelScheduledContent}
            onViewPostDetails={handleViewPostDetails}
          />
        </div>
      </div>

      {/* Bottom Section: Content Library (Tabs) */}
      <div className="mt-12">
        <h2 className="text-2xl font-bold text-white mb-6">Content Library</h2>
        <Tabs defaultValue="published" className="w-full">
          <ScrollArea className="w-full whitespace-nowrap pb-2">
            <TabsList className="inline-flex h-auto bg-white/5 border border-gray-700 text-gray-300">
              <TabsTrigger value="published" className="data-[state=active]:bg-purple-500 data-[state=active]:text-white">Published</TabsTrigger>
              <TabsTrigger value="scheduled" className="data-[state=active]:bg-purple-500 data-[state=active]:text-white">Scheduled</TabsTrigger>
              <TabsTrigger value="drafts" className="data-[state=active]:bg-purple-500 data-[state=active]:text-white">Drafts</TabsTrigger>
              <TabsTrigger value="templates" className="data-[state=active]:bg-purple-500 data-[state=active]:text-white">Templates</TabsTrigger>
              <TabsTrigger value="ideas" className="data-[state=active]:bg-purple-500 data-[state=active]:text-white">Content Ideas</TabsTrigger>
            </TabsList>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>

          <TabsContent value="published" className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {cmoContentLibrary.filter(c => c.status === 'published').length === 0 ? (
                <p className="text-gray-400 text-center py-8 col-span-full">No published content yet.</p>
              ) : (
                cmoContentLibrary.filter(c => c.status === 'published').map(contentItem => (
                  <PostCard
                    key={contentItem.id}
                    contentItem={contentItem}
                    onView={handleViewPostDetails}
                    onRepost={handleGenerateAnotherContent}
                    onDelete={deleteContentFromLibrary}
                  />
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="scheduled" className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {cmoContentLibrary.filter(c => c.status === 'scheduled').length === 0 ? (
                <p className="text-gray-400 text-center py-8 col-span-full">No content scheduled yet.</p>
              ) : (
                cmoContentLibrary.filter(c => c.status === 'scheduled').map(contentItem => (
                  <PostCard
                    key={contentItem.id}
                    contentItem={contentItem}
                    onView={handleViewPostDetails}
                    onEdit={handleEditScheduledContent}
                    onDelete={deleteContentFromLibrary}
                  />
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="drafts" className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {cmoContentLibrary.filter(c => c.status === 'draft').length === 0 ? (
                <p className="text-gray-400 text-center py-8 col-span-full">No drafts saved.</p>
              ) : (
                cmoContentLibrary.filter(c => c.status === 'draft').map(contentItem => (
                  <PostCard
                    key={contentItem.id}
                    contentItem={contentItem}
                    onView={handleViewPostDetails}
                    onEdit={handleEditScheduledContent}
                    onPublishNow={handlePublishGeneratedContent}
                    onSchedule={handleScheduleGeneratedContent}
                    onDelete={deleteContentFromLibrary}
                  />
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="templates" className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {cmoContentTemplates.length === 0 ? (
                <p className="text-gray-400 text-center py-8 col-span-full">No templates saved. Create one from the content form!</p>
              ) : (
                cmoContentTemplates.map(template => (
                  <ContentTemplateCard
                    key={template.id}
                    template={template}
                    onUseTemplate={handleUseTemplate}
                    onDeleteTemplate={handleDeleteTemplate}
                  />
                ))
              )}
              <Button
                className="w-full bg-purple-600 hover:bg-purple-700 text-white rounded-lg shadow-glow-blue text-lg py-3 col-span-full"
                onClick={() => showSuccess("Opening template creation form! (Future feature)")}
              >
                <Plus className="h-5 w-5 mr-2" /> Create New Template
              </Button>
            </div>
          </TabsContent>

          {/* Content Ideas Tab */}
          <TabsContent value="ideas" className="mt-6">
            <IdeaGenerator onUseIdea={handleUseIdeaForContent} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default CMOAgent;
