import React from 'react';
import { Button } from '@/components/ui/button';
import { Plus, Share2, CalendarDays, Megaphone, ArrowLeft, Send } from 'lucide-react';
import { showSuccess, showError, showLoading } from '@/utils/toast';
import { generateContent } from '@/lib/api';
import { Content, Activity, ContentStyle, ContentTone, ImageStyle, ColorScheme, HashtagOption, EmojiOption, CallToActionType, AudienceType, ContentLibraryItem, ContentTemplate, SocialPostPlatform } from '@/types';
import { useAppStore } from '@/lib/store';
import { Card } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';
import { format, isToday, isThisWeek } from 'date-fns';

// New CMO Agent Components
import CMOAgentHeader from '@/components/agents/cmo/CMOAgentHeader';
import ContentCreationHero from '@/components/agents/cmo/content-creation/ContentCreationHero';
import ContentTypeSelector from '@/components/agents/cmo/content-creation/ContentTypeSelector';
import SocialPostCreatorForm from '@/components/agents/cmo/content-creation/SocialPostCreatorForm';
import ContentGenerationLoading from '@/components/agents/cmo/ContentGenerationLoading';
import ContentPreviewAndSchedule from '@/components/agents/cmo/ContentPreviewAndSchedule';
import CMOSidebar from '@/components/agents/cmo/CMOSidebar';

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
    cmoPerformanceInsights,
  } = useAppStore();

  const [selectedContentType, setSelectedContentType] = React.useState<Content['content_type'] | null>(null);
  const [currentContentCriteria, setCurrentContentCriteria] = React.useState<{
    topic: string;
    contentType: Content['content_type'];
    contentStyle: ContentStyle;
    tone: ContentTone;
    platforms: string[];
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

  // Helper to reset wizard state
  const resetWizard = () => {
    setCmoWizardStep(0);
    setSelectedContentType(null);
    setCurrentContentCriteria(null);
    setGeneratedContent(null);
    setLoadingActivities([]);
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
    platforms: string[],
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
        topic, contentType, tone, platforms[0], // Pass first platform for now, API needs to be multi-platform aware
        contentStyle, imageStyle, colorScheme, hashtagOption, emojiOption, callToAction, audience
      );
      if (result.success && result.data) {
        const newContentItem: ContentLibraryItem = {
          ...result.data,
          scheduled_date: new Date(result.data.scheduled_date),
          fullContent: result.data.fullContent,
          generatedImageUrl: result.generatedImageUrl,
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
      details: `For: ${format(scheduledDate, 'MMM dd, yyyy')} on ${platform}`,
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
    showSuccess("Viewing full calendar (feature coming soon!)");
    // In a real app, this would open a dedicated calendar page/modal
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
  };

  const handleViewPostDetails = (contentId: string) => {
    showSuccess(`Viewing post details for ${contentId} (feature coming soon!)`);
  };

  return (
    <div className="min-h-full flex flex-col">
      <CMOAgentHeader />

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
                onSubmit={handleGenerateContentSubmit}
                onSaveTemplate={() => showSuccess("Template saved! (Future feature)")}
                selectedContentType={selectedContentType}
              />
            ) : (
              // Fallback for other content types (Blog, Email, Video Script)
              <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white p-6 max-w-3xl mx-auto my-8">
                <h2 className="text-2xl font-bold text-center mb-4">Create {selectedContentType.replace(/_/g, ' ').replace(/\b\w/g, char => char.toUpperCase())}</h2>
                <p className="text-gray-300 text-center mb-6">This content type is under development. For now, you can generate a basic draft.</p>
                <Input
                  placeholder="Enter topic..."
                  value={currentContentCriteria?.topic || ''}
                  onChange={(e) => setCurrentContentCriteria(prev => prev ? { ...prev, topic: e.target.value } : {
                    topic: e.target.value,
                    contentType: selectedContentType,
                    contentStyle: 'Educational',
                    tone: 'Professional',
                    platforms: ['Website'],
                    includeImage: 'none',
                  })}
                  className="bg-white/5 border-gray-600 text-white placeholder:text-gray-400 focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
                />
                <Button
                  className="w-full mt-4 bg-purple-600 hover:bg-purple-700 text-white rounded-lg shadow-glow-blue text-lg py-3"
                  onClick={() => handleGenerateContentSubmit(
                    currentContentCriteria?.topic || 'Default Topic',
                    selectedContentType,
                    currentContentCriteria?.contentStyle || 'Educational',
                    currentContentCriteria?.tone || 'Professional',
                    currentContentCriteria?.platforms || ['Website'],
                    currentContentCriteria?.includeImage || 'none',
                  )}
                  disabled={!currentContentCriteria?.topic}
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
        </div>

        {/* Right Sidebar */}
        <div className="lg:col-span-1">
          <CMOSidebar
            contentLibrary={cmoContentLibrary}
            performanceInsights={cmoPerformanceInsights}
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
            </TabsList>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>

          <TabsContent value="published" className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {cmoContentLibrary.filter(c => c.status === 'published').length === 0 ? (
                <p className="text-gray-400 text-center py-8 col-span-full">No published content yet.</p>
              ) : (
                cmoContentLibrary.filter(c => c.status === 'published').map(contentItem => (
                  <Card key={contentItem.id} className="bg-white/10 border border-gray-700 rounded-xl shadow-lg text-white">
                    <CardContent className="p-4">
                      {contentItem.generatedImageUrl && (
                        <img src={contentItem.generatedImageUrl} alt={contentItem.title} className="w-full h-32 object-cover rounded-md mb-3" />
                      )}
                      <h3 className="font-semibold text-white text-lg line-clamp-1">{contentItem.title}</h3>
                      <p className="text-sm text-gray-400 mt-1">
                        {contentItem.platforms?.join(' • ') || contentItem.platform} • {format(contentItem.scheduled_date!, 'MMM dd, yyyy')}
                      </p>
                      <div className="flex items-center justify-between text-sm text-gray-300 mt-3">
                        <span>👁 {contentItem.performance_metrics.views || 0}</span>
                        <span>❤️ {contentItem.performance_metrics.engagement ? (contentItem.performance_metrics.engagement * 100).toFixed(0) : 0} likes</span>
                        <span>💬 {contentItem.performance_metrics.clicks || 0} comments</span>
                      </div>
                      <div className="flex gap-2 mt-4">
                        <Button variant="outline" size="sm" className="bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15">View</Button>
                        <Button variant="outline" size="sm" className="bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15">Repost</Button>
                        <Button variant="destructive" size="sm" className="bg-red-600/20 text-red-400 hover:bg-red-600/30">Delete</Button>
                      </div>
                    </CardContent>
                  </Card>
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
                  <Card key={contentItem.id} className="bg-white/10 border border-gray-700 rounded-xl shadow-lg text-white">
                    <CardContent className="p-4">
                      <h3 className="font-semibold text-white text-lg line-clamp-1">{contentItem.title}</h3>
                      <p className="text-sm text-gray-400 mt-1">
                        {contentItem.platforms?.join(' • ') || contentItem.platform} • Scheduled: {format(contentItem.scheduled_date!, 'MMM dd, hh:mm a')}
                      </p>
                      <div className="flex gap-2 mt-4">
                        <Button variant="outline" size="sm" className="bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15" onClick={() => handleEditScheduledContent(contentItem.id)}>Edit</Button>
                        <Button variant="destructive" size="sm" className="bg-red-600/20 text-red-400 hover:bg-red-600/30" onClick={() => handleCancelScheduledContent(contentItem.id)}>Cancel</Button>
                      </div>
                    </CardContent>
                  </Card>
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
                  <Card key={contentItem.id} className="bg-white/10 border border-gray-700 rounded-xl shadow-lg text-white">
                    <CardContent className="p-4">
                      <h3 className="font-semibold text-white text-lg line-clamp-1">{contentItem.title}</h3>
                      <p className="text-sm text-gray-400 mt-1">
                        {contentItem.platforms?.join(' • ') || contentItem.platform} • Created: {format(contentItem.scheduled_date!, 'MMM dd, yyyy')}
                      </p>
                      <div className="flex gap-2 mt-4">
                        <Button variant="outline" size="sm" className="bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15" onClick={() => handleEditScheduledContent(contentItem.id)}>Continue Editing</Button>
                        <Button variant="destructive" size="sm" className="bg-red-600/20 text-red-400 hover:bg-red-600/30" onClick={() => deleteContentFromLibrary(contentItem.id)}>Delete</Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="templates" className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {useAppStore.getState().cmoContentTemplates.length === 0 ? (
                <p className="text-gray-400 text-center py-8 col-span-full">No templates saved.</p>
              ) : (
                useAppStore.getState().cmoContentTemplates.map(template => (
                  <Card key={template.id} className="bg-white/10 border border-gray-700 rounded-xl shadow-lg text-white">
                    <CardContent className="p-4">
                      <h3 className="font-semibold text-white text-lg line-clamp-1">{template.name}</h3>
                      <p className="text-sm text-gray-400 mt-1">
                        {template.criteria.contentType.replace(/_/g, ' ').replace(/\b\w/g, char => char.toUpperCase())} • Used {template.usedCount} times
                      </p>
                      <div className="flex gap-2 mt-4">
                        <Button variant="outline" size="sm" className="bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15">Use Template</Button>
                        <Button variant="destructive" size="sm" className="bg-red-600/20 text-red-400 hover:bg-red-600/30">Delete</Button>
                      </div>
                    </CardContent>
                  </Card>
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
        </Tabs>
      </div>
    </div>
  );
};

export default CMOAgent;