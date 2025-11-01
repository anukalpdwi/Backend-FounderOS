import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, Share2, Edit, CalendarDays, Send, ArrowLeft, Twitter, Linkedin, Instagram, Facebook, MessageSquareText, Sparkles, ChevronDown, ChevronUp, CalendarCheck } from 'lucide-react'; // Added CalendarCheck
import { Content, ContentStyle, ContentTone, ImageStyle, ColorScheme, HashtagOption, EmojiOption, CallToActionType, AudienceType, SocialPostPlatform } from '@/types';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { showSuccess, showError } from '@/utils/toast';
import { useNavigate } from 'react-router-dom';
import { Textarea } from '@/components/ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon } from 'lucide-react';
import { format, setHours, setMinutes } from 'date-fns'; // Added setHours, setMinutes
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input'; // Added Input for time
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'; // Added Collapsible
import { postContentToTwitter } from '@/lib/api'; // Import the new API function
import { useAppStore } from '@/lib/store'; // Import useAppStore

interface ContentPreviewAndScheduleProps {
  content: Content;
  onGenerateAnotherContent: () => void;
  onEditContent: (updatedContent: Content) => void;
  onScheduleContent: (contentId: string, scheduledDate: Date, platform: string) => void;
  onPublishContent: (contentId: string, platform: string) => void;
  onBackToForm: () => void;
}

const socialPlatforms: SocialPostPlatform[] = [
  {
    name: "Twitter/X",
    icon: Twitter,
    characterLimit: 280,
    bestTimeToPost: "Today at 10:30 AM",
    expectedReach: "~800-1,200 impressions",
  },
  {
    name: "LinkedIn",
    icon: Linkedin,
    recommendedLength: "1,200 chars",
    bestTimeToPost: "Tomorrow at 8:00 AM",
    expectedReach: "~500-800 impressions",
  },
  {
    name: "Instagram",
    icon: Instagram,
    requiresImage: true,
    bestTimeToPost: "Today at 6:00 PM",
    expectedReach: "~300-500 impressions",
  },
  {
    name: "Facebook",
    icon: Facebook,
    bestTimeToPost: "Today at 1:00 PM",
    expectedReach: "~400-700 impressions",
  },
  {
    name: "Threads",
    icon: MessageSquareText,
    bestTimeToPost: "Today at 11:00 AM",
    expectedReach: "~200-400 impressions",
  },
];

const ContentPreviewAndSchedule: React.FC<ContentPreviewAndScheduleProps> = ({
  content,
  onGenerateAnotherContent,
  onEditContent,
  onScheduleContent,
  onPublishContent,
  onBackToForm,
}) => {
  const navigate = useNavigate();
  const { updateContentInLibrary, addActivity } = useAppStore(); // Get updateContentInLibrary and addActivity
  const [isEditing, setIsEditing] = React.useState(false);
  const [editableContent, setEditableContent] = React.useState(content.fullContent || content.title);
  const [scheduledDate, setScheduledDate] = React.useState<Date | undefined>(content.scheduled_date || new Date());
  const [scheduledTime, setScheduledTime] = React.useState<string>(format(content.scheduled_date || new Date(), 'HH:mm'));
  const [activePlatformTab, setActivePlatformTab] = React.useState(content.platforms?.[0] || content.platform || 'Twitter/X');
  const [isAdvancedEditOpen, setIsAdvancedEditOpen] = React.useState(false);
  const [selectedVersion, setSelectedVersion] = React.useState('Version 1'); // For alternative versions
  const [twitterDescription, setTwitterDescription] = React.useState(content.shortDescription || ''); // New state for Twitter description

  // State for editing advanced options
  const [editTone, setEditTone] = React.useState<ContentTone>(content.tone || "Professional");
  const [editEmojiOption, setEditEmojiOption] = React.useState<EmojiOption>(content.emojiOption || "Moderate");
  const [editHashtagOption, setEditHashtagOption] = React.useState<HashtagOption>(content.hashtagOption || "Auto-generate");
  const [editCustomHashtags, setEditCustomHashtags] = React.useState('');
  const [editCallToAction, setEditCallToAction] = React.useState<CallToActionType>(content.callToAction || "Comment");
  const [editCustomCallToActionLink, setEditCustomCallToActionLink] = React.useState('');

  React.useEffect(() => {
    setEditableContent(content.fullContent || content.title);
    setScheduledDate(content.scheduled_date || new Date());
    setScheduledTime(format(content.scheduled_date || new Date(), 'HH:mm'));
    setActivePlatformTab(content.platforms?.[0] || content.platform || 'Twitter/X');
    setEditTone(content.tone || "Professional");
    setEditEmojiOption(content.emojiOption || "Moderate");
    setEditHashtagOption(content.hashtagOption || "Auto-generate");
    setEditCallToAction(content.callToAction || "Comment");
    setTwitterDescription(content.shortDescription || ''); // Initialize Twitter description
  }, [content]);

  const handleSaveEdit = () => {
    onEditContent({
      ...content,
      fullContent: editableContent,
      tone: editTone,
      emojiOption: editEmojiOption,
      hashtagOption: editHashtagOption,
      callToAction: editCallToAction,
      shortDescription: twitterDescription, // Save Twitter description
      // Potentially update custom hashtags/links here too
    });
    setIsEditing(false);
    showSuccess("Content updated successfully!");
  };

  const handleSchedule = (platformName: string) => {
    if (scheduledDate && scheduledTime) {
      const [hours, minutes] = scheduledTime.split(':').map(Number);
      let finalScheduledDate = setHours(scheduledDate, hours);
      finalScheduledDate = setMinutes(finalScheduledDate, minutes);

      onScheduleContent(content.id, finalScheduledDate, platformName);
      showSuccess(`Content scheduled for ${format(finalScheduledDate, 'MMM dd, yyyy HH:mm')} on ${platformName}!`);
    } else {
      showError("Please select a date and time to schedule.");
    }
  };

  const handlePublish = (platformName: string) => {
    onPublishContent(content.id, platformName);
    showSuccess(`Content published immediately on ${platformName}!`);
  };

  const handlePostToTwitter = async () => {
    if (!twitterDescription.trim()) {
      showError("Please provide a short description for your Twitter post.");
      return;
    }
    if (twitterDescription.length > 50) {
      showError("Twitter description must be 50 characters or less.");
      return;
    }

    showLoading("Posting to Twitter...");
    try {
      const result = await postContentToTwitter(
        content.id,
        twitterDescription,
        content.title, // Use content title as image prompt
        content.generatedImageUrl // Pass existing generated image URL
      );

      if (result.success) {
        showSuccess(`Content posted to Twitter! ${result.tweetUrl ? `View: ${result.tweetUrl}` : ''}`);
        // Update content status in store
        updateContentInLibrary(content.id, {
          status: 'published',
          scheduled_date: new Date(),
          shortDescription: twitterDescription,
          platforms: content.platforms?.includes('Twitter/X') ? content.platforms : [...(content.platforms || []), 'Twitter/X'],
          performance_metrics: { // Simulate some performance metrics on publish
            views: Math.floor(Math.random() * 1000) + 500,
            clicks: Math.floor(Math.random() * 50) + 20,
            engagement: parseFloat((Math.random() * 0.03 + 0.02).toFixed(3)), // 2-5% engagement
          },
        });
        addActivity({
          id: `cmo-twitter-post-${Date.now()}`,
          agent: 'CMO Agent',
          action: `Posted to Twitter: "${twitterDescription}"`,
          details: result.tweetUrl || undefined,
          status: 'success',
          timestamp: new Date(),
          agentIcon: Twitter,
          agentColor: 'bg-blue-500',
          actionType: 'post',
        });
      } else {
        showError(`Failed to post to Twitter: ${result.message}`);
      }
    } catch (error) {
      showError(`An unexpected error occurred while posting to Twitter.`);
      console.error("Twitter post error:", error);
    }
  };

  const handleDownload = () => {
    const filename = `${content.title.replace(/\s/g, '_')}.${content.content_type === 'blog' ? 'md' : 'txt'}`;
    const element = document.createElement('a');
    const file = new Blob([content.fullContent || content.title], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = filename;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    showSuccess("Content downloaded!");
  };

  const handleShare = () => {
    showSuccess("Content shared successfully!");
  };

  const getPlatformIcon = (platformName: string) => {
    const platform = socialPlatforms.find(p => p.name === platformName);
    return platform ? platform.icon : Sparkles; // Fallback icon
  };

  const getPlatformPreview = (platformName: string) => {
    // This is a simplified preview. In a real app, you'd have platform-specific rendering logic.
    const platformInfo = socialPlatforms.find(p => p.name === platformName);
    const Icon = platformInfo?.icon || Sparkles;

    return (
      <div className="bg-gray-800 rounded-lg p-4 space-y-3">
        <div className="flex items-center gap-2 text-gray-300">
          <Icon className="h-5 w-5" />
          <span className="font-semibold">{platformName} Preview</span>
          <span className="ml-auto text-xs text-gray-500">
            {content.characterCount ? `${content.characterCount}/${platformInfo?.characterLimit || 'N/A'}` : ''}
          </span>
        </div>
        {content.generatedImageUrl && (
          <img src={content.generatedImageUrl} alt="Generated Visual" className="w-full h-auto rounded-md object-cover" />
        )}
        <div className="prose prose-invert max-w-none text-gray-100">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {editableContent}
          </ReactMarkdown>
        </div>
        <p className="text-xs text-gray-500">
          Best time to post: {platformInfo?.bestTimeToPost} • Expected reach: {platformInfo?.expectedReach}
        </p>
      </div>
    );
  };

  const tones = ["Formal", "Professional", "Casual"];
  const emojiOptions = ["Liberal", "Moderate", "None"];
  const hashtagOptions = ["Auto-generate", "Custom", "None"];
  const callToActionTypes = ["Comment", "Share", "Visit Link", "None"];


  return (
    <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white p-6 max-w-5xl mx-auto my-8">
      <CardHeader className="text-center">
        <CardTitle className="text-3xl font-bold text-purple-500 flex items-center justify-center gap-3">
          <Sparkles className="h-8 w-8" /> Content Draft Ready!
        </CardTitle>
        <p className="text-gray-300 mt-2">Review your AI-generated content below.</p>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-center sm:justify-between items-center gap-4">
          <Button
            className="bg-purple-600 hover:bg-purple-700 text-white rounded-lg shadow-glow-blue"
            onClick={() => setIsEditing(!isEditing)}
          >
            <Edit className="h-4 w-4 mr-2" /> {isEditing ? 'Save Edits' : 'Edit Content'}
          </Button>
          <div className="flex gap-3">
            <Button
              variant="outline"
              className="bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15 hover:text-white rounded-lg"
              onClick={handleDownload}
            >
              <Download className="h-4 w-4 mr-2" /> Download
            </Button>
            <Button
              variant="outline"
              className="bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15 hover:text-white rounded-lg"
              onClick={handleShare}
            >
              <Share2 className="h-4 w-4 mr-2" /> Share
            </Button>
          </div>
        </div>

        {/* Content Preview Area */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: Main Content Editor/Preview */}
          <div className="bg-white/5 border border-gray-600 rounded-lg p-4 flex flex-col">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-lg font-semibold text-white">Content Editor</h3>
              {/* Alternative Versions Placeholder */}
              <Select value={selectedVersion} onValueChange={setSelectedVersion}>
                <SelectTrigger className="w-[150px] bg-white/5 border-gray-600 text-white">
                  <SelectValue placeholder="Version" />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-700 text-white">
                  <SelectItem value="Version 1">Version 1</SelectItem>
                  <SelectItem value="Version 2">Version 2 (AI Alt)</SelectItem>
                  <SelectItem value="Version 3">Version 3 (Shorter)</SelectItem>
                  <SelectItem value="Version 4">Version 4 (More Emojis)</SelectItem>
                  <SelectItem value="Version 5">Version 5 (Different CTA)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {isEditing ? (
              <>
                <Textarea
                  value={editableContent}
                  onChange={(e) => setEditableContent(e.target.value)}
                  className="w-full flex-1 bg-transparent border-gray-700 text-white resize-y min-h-[200px]"
                />
                <Collapsible open={isAdvancedEditOpen} onOpenChange={setIsAdvancedEditOpen} className="space-y-2 mt-4">
                  <CollapsibleTrigger asChild>
                    <Button variant="ghost" className="w-full justify-between text-gray-300 hover:text-white hover:bg-white/10">
                      <span className="flex items-center gap-2">
                        <Sparkles className="h-4 w-4" /> Advanced AI Edit Options
                      </span>
                      {isAdvancedEditOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </Button>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="space-y-4 p-4 bg-white/5 border border-gray-600 rounded-lg">
                    <div className="grid gap-2">
                      <Label htmlFor="edit-tone" className="text-gray-300">Tone</Label>
                      <Select value={editTone} onValueChange={(value: ContentTone) => setEditTone(value)}>
                        <SelectTrigger className="bg-white/5 border-gray-600 text-white">
                          <SelectValue placeholder="Select tone" />
                        </SelectTrigger>
                        <SelectContent className="bg-gray-800 border-gray-700 text-white">
                          {tones.map(t => (
                            <SelectItem key={t} value={t}>{t}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="edit-emoji" className="text-gray-300">Emojis</Label>
                      <Select value={editEmojiOption} onValueChange={(value: EmojiOption) => setEditEmojiOption(value)}>
                        <SelectTrigger className="bg-white/5 border-gray-600 text-white">
                          <SelectValue placeholder="Select option" />
                        </SelectTrigger>
                        <SelectContent className="bg-gray-800 border-gray-700 text-white">
                          {emojiOptions.map(option => (
                            <SelectItem key={option} value={option}>{option}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="edit-hashtags" className="text-gray-300">Hashtags</Label>
                      <Select value={editHashtagOption} onValueChange={(value: HashtagOption) => setEditHashtagOption(value)}>
                        <SelectTrigger className="bg-white/5 border-gray-600 text-white">
                          <SelectValue placeholder="Select option" />
                        </SelectTrigger>
                        <SelectContent className="bg-gray-800 border-gray-700 text-white">
                          {hashtagOptions.map(option => (
                            <SelectItem key={option} value={option}>{option}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {editHashtagOption === 'Custom' && (
                        <Input
                          placeholder="Enter custom hashtags, comma-separated"
                          value={editCustomHashtags}
                          onChange={(e) => setEditCustomHashtags(e.target.value)}
                          className="mt-2 bg-white/5 border-gray-600 text-white"
                        />
                      )}
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="edit-cta" className="text-gray-300">Call-to-Action</Label>
                      <Select value={editCallToAction} onValueChange={(value: CallToActionType) => setEditCallToAction(value)}>
                        <SelectTrigger className="bg-white/5 border-gray-600 text-white">
                          <SelectValue placeholder="Select CTA" />
                        </SelectTrigger>
                        <SelectContent className="bg-gray-800 border-gray-700 text-white">
                          {callToActionTypes.map(type => (
                            <SelectItem key={type} value={type}>{type}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {editCallToAction === 'Visit Link' && (
                        <Input
                          placeholder="Enter link (e.g., https://yourproduct.com)"
                          value={editCustomCallToActionLink}
                          onChange={(e) => setEditCustomCallToActionLink(e.target.value)}
                          className="mt-2 bg-white/5 border-gray-500 text-white"
                        />
                      )}
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              </>
            ) : (
              <ScrollArea className="flex-1 custom-scrollbar pr-2">
                {content.generatedImageUrl && (
                  <img src={content.generatedImageUrl} alt="Generated Visual" className="w-full h-auto rounded-md object-cover mb-4" />
                )}
                <div className="prose prose-invert max-w-none">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {editableContent}
                  </ReactMarkdown>
                </div>
              </ScrollArea>
            )}
          </div>

          {/* Right: Platform Previews */}
          <div className="bg-white/5 border border-gray-600 rounded-lg p-4 flex flex-col">
            <h3 className="text-lg font-semibold text-white mb-3">Platform Previews</h3>
            <Tabs value={activePlatformTab} onValueChange={setActivePlatformTab} className="flex-1 flex flex-col">
              <ScrollArea className="w-full whitespace-nowrap pb-2">
                <TabsList className="inline-flex h-auto bg-white/5 border border-gray-700 text-gray-300">
                  {(content.platforms || [content.platform]).map((platformName) => {
                    const Icon = getPlatformIcon(platformName);
                    return (
                      <TabsTrigger key={platformName} value={platformName} className="data-[state=active]:bg-purple-500 data-[state=active]:text-white flex items-center gap-2">
                        <Icon className="h-4 w-4" /> {platformName.split('/')[0]}
                      </TabsTrigger>
                    );
                  })}
                </TabsList>
                <ScrollBar orientation="horizontal" />
              </ScrollArea>
              <div className="flex-1 mt-4">
                {(content.platforms || [content.platform]).map((platformName) => (
                  <TabsContent key={platformName} value={platformName} className="h-full">
                    {getPlatformPreview(platformName)}
                  </TabsContent>
                ))}
              </div>
            </Tabs>
          </div>
        </div>

        {/* Scheduling Options */}
        <div className="mt-8 border-t border-gray-700 pt-6">
          <h3 className="text-xl font-bold text-white mb-4">Scheduling Options</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Post Now */}
            <div className="p-5 border border-gray-700 rounded-xl bg-white/5 text-center space-y-3">
              <Send className="h-10 w-10 text-fos-green mx-auto" />
              <h4 className="text-lg font-semibold text-white">Post Now</h4>
              <p className="text-sm text-gray-300">Go live immediately on all selected platforms.</p>
              <Button
                className="w-full bg-fos-green hover:bg-green-700 text-white rounded-lg shadow-glow-green"
                onClick={() => (content.platforms || [content.platform]).forEach(p => handlePublish(p))}
              >
                Publish Now
              </Button>
            </div>

            {/* Schedule for Later */}
            <div className="p-5 border border-gray-700 rounded-xl bg-white/5 text-center space-y-3">
              <CalendarDays className="h-10 w-10 text-fos-blue mx-auto" />
              <h4 className="text-lg font-semibold text-white">Schedule for Later</h4>
              <p className="text-sm text-gray-300">Choose a specific date and time for each platform.</p>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={"outline"}
                    className={cn(
                      "w-full justify-start text-left font-normal bg-white/5 border-gray-600 text-white",
                      !scheduledDate && "text-gray-400"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {scheduledDate ? format(scheduledDate, "PPP") : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0 bg-gray-800 border-gray-700 text-white">
                  <Calendar
                    mode="single"
                    selected={scheduledDate}
                    onSelect={setScheduledDate}
                    initialFocus
                    className="rounded-md border-none bg-transparent text-white"
                  />
                  <div className="p-2 border-t border-gray-700">
                    <Input
                      type="time"
                      value={scheduledTime}
                      onChange={(e) => setScheduledTime(e.target.value)}
                      className="w-full bg-white/5 border-gray-600 text-white"
                    />
                  </div>
                </PopoverContent>
              </Popover>
              {(content.platforms || [content.platform]).map(platformName => {
                const platformInfo = socialPlatforms.find(p => p.name === platformName);
                return (
                  <p key={platformName} className="text-xs text-gray-400">
                    {platformName}: {platformInfo?.bestTimeToPost || 'Select Time'}
                  </p>
                );
              })}
              <Button
                className="w-full bg-fos-blue hover:bg-blue-700 text-white rounded-lg shadow-glow-blue"
                onClick={() => (content.platforms || [content.platform]).forEach(p => handleSchedule(p))}
                disabled={!scheduledDate || !scheduledTime}
              >
                Schedule
              </Button>
            </div>

            {/* Post to Twitter */}
            <div className="p-5 border border-gray-700 rounded-xl bg-white/5 text-center space-y-3">
              <Twitter className="h-10 w-10 text-blue-400 mx-auto" />
              <h4 className="text-lg font-semibold text-white">Post to Twitter</h4>
              <p className="text-sm text-gray-300">Approve and post this content to your Twitter account.</p>
              <Input
                placeholder="Short description (max 50 chars)"
                value={twitterDescription}
                onChange={(e) => setTwitterDescription(e.target.value)}
                maxLength={50}
                className="w-full bg-white/5 border-gray-600 text-white placeholder:text-gray-400"
              />
              <p className="text-xs text-gray-400 text-right">{twitterDescription.length}/50</p>
              <Button
                className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-glow-blue"
                onClick={handlePostToTwitter}
                disabled={!twitterDescription.trim() || twitterDescription.length > 50}
              >
                Approve & Post to Twitter
              </Button>
            </div>
          </div>
        </div>

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-8 pt-6 border-t border-gray-700">
          <Button
            variant="outline"
            className="bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15 hover:text-white rounded-lg"
            onClick={onBackToForm}
          >
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to Form
          </Button>
          <Button
            className="bg-purple-600 hover:bg-purple-700 text-white rounded-lg shadow-glow-blue"
            onClick={onGenerateAnotherContent}
          >
            Generate Another Content Idea
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default ContentPreviewAndSchedule;