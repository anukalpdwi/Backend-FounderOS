import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Textarea } from '@/components/ui/textarea';
import { Sparkles, Hash, Smile, Link, Users2, ChevronDown, ChevronUp, Twitter, Linkedin, Instagram, Facebook, MessageSquareText, Image as ImageIcon, Palette, PenTool, Lightbulb, SlidersHorizontal } from 'lucide-react'; // Added SlidersHorizontal
import { Content, ContentStyle, ContentTone, ImageStyle, ColorScheme, HashtagOption, EmojiOption, CallToActionType, AudienceType, SocialPostPlatform } from '@/types';
import { cn } from '@/lib/utils';
import { showSuccess, showError } from '@/utils/toast';

interface SocialPostCreatorFormProps {
  onSubmit: (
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
  ) => void;
  onSaveTemplate: (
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
  ) => void;
  initialData?: Partial<Content>;
  selectedContentType: Content['content_type'];
}

const contentStyles: { label: string; value: ContentStyle }[] = [
  { label: "Educational (teach something)", value: "Educational" },
  { label: "Inspirational (motivate readers)", value: "Inspirational" },
  { label: "Entertaining (make them laugh)", value: "Entertaining" },
  { label: "Promotional (sell something)", value: "Promotional" },
  { label: "Story (personal narrative)", value: "Story" },
];

const tones: { label: string; value: ContentTone; position: number }[] = [
  { label: "Formal", value: "Formal", position: 0 },
  { label: "Professional", value: "Professional", position: 50 },
  { label: "Casual", value: "Casual", position: 100 },
];

const imageStyles: { label: string; value: ImageStyle }[] = [
  { label: "Modern", value: "Modern" },
  { label: "Minimalist", value: "Minimalist" },
  { label: "Bold", value: "Bold" },
  { label: "Abstract", value: "Abstract" },
  { label: "Professional", value: "Professional" },
];

const colorSchemes: { label: string; value: ColorScheme }[] = [
  { label: "Auto", value: "Auto" },
  { label: "Vibrant", value: "Vibrant" },
  { label: "Muted", value: "Muted" },
  { label: "Brand Colors", value: "Brand Colors" },
];

const hashtagOptions: { label: string; value: HashtagOption }[] = [
  { label: "Auto-generate", value: "Auto-generate" },
  { label: "Custom", value: "Custom" },
  { label: "None", value: "None" },
];

const emojiOptions: { label: string; value: EmojiOption }[] = [
  { label: "Liberal", value: "Liberal" },
  { label: "Moderate", value: "Moderate" },
  { label: "None", value: "None" },
];

const callToActionTypes: { label: string; value: CallToActionType }[] = [
  { label: "Comment", value: "Comment" },
  { label: "Share", value: "Share" },
  { label: "Visit Link", value: "Visit Link" },
  { label: "None", value: "None" },
];

const audienceTypes: { label: string; value: AudienceType }[] = [
  { label: "General", value: "General" },
  { label: "Technical", value: "Technical" },
  { label: "Business Leaders", value: "Business Leaders" },
];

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

const SocialPostCreatorForm: React.FC<SocialPostCreatorFormProps> = ({
  onSubmit,
  onSaveTemplate,
  initialData,
  selectedContentType,
}) => {
  const [topic, setTopic] = React.useState(initialData?.title || '');
  const [contentStyle, setContentStyle] = React.useState<ContentStyle>(initialData?.contentStyle || "Educational");
  const [tone, setTone] = React.useState<ContentTone>(initialData?.tone || "Professional");
  const [toneSliderValue, setToneSliderValue] = React.useState(tones.find(t => t.value === (initialData?.tone || "Professional"))?.position || 50);
  const [selectedPlatforms, setSelectedPlatforms] = React.useState<string[]>(initialData?.platforms || []);
  const [includeImage, setIncludeImage] = React.useState<'ai' | 'upload' | 'none'>(initialData?.generatedImageUrl ? 'ai' : 'none');
  const [imageStyle, setImageStyle] = React.useState<ImageStyle>(initialData?.imageStyle || "Modern");
  const [colorScheme, setColorScheme] = React.useState<ColorScheme>(initialData?.colorScheme || "Auto");
  const [hashtagOption, setHashtagOption] = React.useState<HashtagOption>(initialData?.hashtagOption || "Auto-generate");
  const [customHashtags, setCustomHashtags] = React.useState('');
  const [emojiOption, setEmojiOption] = React.useState<EmojiOption>(initialData?.emojiOption || "Moderate");
  const [callToAction, setCallToAction] = React.useState<CallToActionType>(initialData?.callToAction || "Comment");
  const [customCallToActionLink, setCustomCallToActionLink] = React.useState('');
  const [audience, setAudience] = React.useState<AudienceType>(initialData?.audience || "General");
  const [isAdvancedOpen, setIsAdvancedOpen] = React.useState(false);

  const handleTopicSuggestion = (suggestedTopic: string) => {
    setTopic(suggestedTopic);
    showSuccess(`Topic set to: "${suggestedTopic}"`);
  };

  const handlePlatformChange = (platformName: string, checked: boolean) => {
    setSelectedPlatforms(prev =>
      checked ? [...prev, platformName] : prev.filter(p => p !== platformName)
    );
  };

  const handleToneChange = (value: number[]) => {
    setToneSliderValue(value[0]);
    if (value[0] <= 25) setTone("Formal");
    else if (value[0] > 25 && value[0] <= 75) setTone("Professional");
    else setTone("Casual");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      showError("Please enter a topic for your content.");
      return;
    }
    if (selectedPlatforms.length === 0) {
      showError("Please select at least one platform.");
      return;
    }

    onSubmit(
      topic,
      selectedContentType,
      contentStyle,
      tone,
      selectedPlatforms,
      includeImage,
      imageStyle,
      colorScheme,
      hashtagOption,
      emojiOption,
      callToAction,
      audience,
      customHashtags,
      customCallToActionLink,
    );
  };

  const handleSave = () => {
    if (!topic.trim()) {
      showError("Please enter a topic to save as a template.");
      return;
    }
    onSaveTemplate(
      topic,
      selectedContentType,
      contentStyle,
      tone,
      selectedPlatforms,
      includeImage,
      imageStyle,
      colorScheme,
      hashtagOption,
      emojiOption,
      callToAction,
      audience,
      customHashtags,
      customCallToActionLink,
    );
  };

  const characterCount = topic.length; // Simple character count for topic input

  return (
    <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white p-6 max-w-3xl mx-auto my-8">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-bold">Create Social Post</CardTitle>
        <p className="text-gray-300 mt-2">Craft engaging content for your audience.</p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Topic Input */}
          <div className="grid gap-2">
            <Label htmlFor="topic" className="text-gray-300 flex items-center gap-2">
              <Lightbulb className="h-4 w-4" /> What should I post about?
            </Label>
            <Textarea
              id="topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., '5 AI tools that save me 10 hours/week', 'Lessons learned building a startup', 'Why most founders fail at marketing'"
              className="bg-white/5 border-gray-600 text-white placeholder:text-gray-400 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 h-24"
            />
            <div className="text-right text-sm text-gray-400">{characterCount}/500</div>
          </div>

          {/* Quick Suggestions */}
          <div className="grid gap-2">
            <Label className="text-gray-300">Quick Suggestions:</Label>
            <div className="flex flex-wrap gap-2">
              {["AI & Automation", "Productivity", "Startup Tips", "Founder Stories", "Product Launch", "Industry News"].map(
                (suggestion) => (
                  <Button
                    key={suggestion}
                    variant="outline"
                    size="sm"
                    className="bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15"
                    onClick={() => handleTopicSuggestion(suggestion)}
                    type="button"
                  >
                    {suggestion}
                  </Button>
                )
              )}
            </div>
          </div>

          {/* Content Style */}
          <div className="grid gap-2">
            <Label className="text-gray-300 flex items-center gap-2">
              <PenTool className="h-4 w-4" /> Content Style
            </Label>
            <RadioGroup value={contentStyle} onValueChange={(value: ContentStyle) => setContentStyle(value)} className="grid grid-cols-2 gap-4">
              {contentStyles.map(style => (
                <div key={style.value} className="flex items-center space-x-2 p-3 bg-white/5 border border-gray-600 rounded-lg">
                  <RadioGroupItem value={style.value} id={`style-${style.value}`} />
                  <Label htmlFor={`style-${style.value}`} className="flex items-center gap-2 text-gray-200 cursor-pointer">
                    {style.label}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          {/* Tone Slider */}
          <div className="grid gap-2">
            <Label htmlFor="tone-slider" className="text-gray-300 flex items-center gap-2">
              <Megaphone className="h-4 w-4" /> Tone
            </Label>
            <Slider
              id="tone-slider"
              min={0}
              max={100}
              step={1}
              value={[toneSliderValue]}
              onValueChange={handleToneChange}
              className="[&>span:first-child]:h-2 [&>span:first-child]:bg-gray-600 [&>span:first-child>span]:bg-purple-500"
              thumbClassName="h-5 w-5 bg-purple-500 border-2 border-white"
            />
            <div className="flex justify-between text-sm text-gray-400">
              <span>Formal</span>
              <span>Professional</span>
              <span>Casual</span>
            </div>
          </div>

          {/* Platform Selection */}
          <div className="grid gap-2">
            <Label className="text-gray-300 flex items-center gap-2">
              <Twitter className="h-4 w-4" /> Platforms
            </Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {socialPlatforms.map(platform => {
                const PlatformIcon = platform.icon;
                const isSelected = selectedPlatforms.includes(platform.name);
                return (
                  <div
                    key={platform.name}
                    className={cn(
                      "flex items-start space-x-3 p-4 border rounded-lg cursor-pointer transition-all duration-200",
                      isSelected ? "border-purple-500 bg-purple-500/10" : "border-gray-600 bg-white/5 hover:bg-white/10"
                    )}
                    onClick={() => handlePlatformChange(platform.name, !isSelected)}
                  >
                    <Checkbox
                      id={`platform-${platform.name}`}
                      checked={isSelected}
                      onCheckedChange={(checked: boolean) => handlePlatformChange(platform.name, checked)}
                      className="mt-1 border-gray-500 data-[state=checked]:bg-purple-500 data-[state=checked]:text-white"
                    />
                    <div className="flex-1">
                      <Label htmlFor={`platform-${platform.name}`} className="flex items-center gap-2 text-lg font-medium text-white cursor-pointer">
                        <PlatformIcon className="h-5 w-5" /> {platform.name}
                      </Label>
                      <p className="text-sm text-gray-300 mt-1">
                        {platform.characterLimit && `Character limit: ${platform.characterLimit}`}
                        {platform.recommendedLength && `Recommended length: ${platform.recommendedLength}`}
                        {platform.requiresImage && `Requires image`}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        Best time to post: {platform.bestTimeToPost}
                      </p>
                      <p className="text-xs text-gray-400">
                        Expected reach: {platform.expectedReach}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Include Image */}
          <div className="grid gap-2">
            <Label className="text-gray-300 flex items-center gap-2">
              <ImageIcon className="h-4 w-4" /> Include Image
            </Label>
            <RadioGroup value={includeImage} onValueChange={(value: 'ai' | 'upload' | 'none') => setIncludeImage(value)} className="grid grid-cols-3 gap-4">
              <div className="flex items-center space-x-2 p-3 bg-white/5 border border-gray-600 rounded-lg">
                <RadioGroupItem value="ai" id="image-ai" />
                <Label htmlFor="image-ai" className="text-gray-200 cursor-pointer">Generate AI image</Label>
              </div>
              <div className="flex items-center space-x-2 p-3 bg-white/5 border border-gray-600 rounded-lg">
                <RadioGroupItem value="upload" id="image-upload" />
                <Label htmlFor="image-upload" className="text-gray-200 cursor-pointer">Use my own image</Label>
              </div>
              <div className="flex items-center space-x-2 p-3 bg-white/5 border border-gray-600 rounded-lg">
                <RadioGroupItem value="none" id="image-none" />
                <Label htmlFor="image-none" className="text-gray-200 cursor-pointer">No image</Label>
              </div>
            </RadioGroup>
            {includeImage === 'upload' && (
              <Input type="file" className="mt-2 bg-white/5 border-gray-600 text-white" />
            )}
            {includeImage === 'ai' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
                <div className="grid gap-2">
                  <Label htmlFor="image-style" className="text-gray-300">Image Style</Label>
                  <Select value={imageStyle} onValueChange={(value: ImageStyle) => setImageStyle(value)}>
                    <SelectTrigger className="bg-white/5 border-gray-600 text-white">
                      <SelectValue placeholder="Select style" />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-800 border-gray-700 text-white">
                      {imageStyles.map(style => (
                        <SelectItem key={style.value} value={style.value}>{style.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="color-scheme" className="text-gray-300">Color Scheme</Label>
                  <Select value={colorScheme} onValueChange={(value: ColorScheme) => setColorScheme(value)}>
                    <SelectTrigger className="bg-white/5 border-gray-600 text-white">
                      <SelectValue placeholder="Select scheme" />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-800 border-gray-700 text-white">
                      {colorSchemes.map(scheme => (
                        <SelectItem key={scheme.value} value={scheme.value}>{scheme.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
          </div>

          {/* Advanced Options */}
          <Collapsible open={isAdvancedOpen} onOpenChange={setIsAdvancedOpen} className="space-y-2">
            <CollapsibleTrigger asChild>
              <Button variant="ghost" className="w-full justify-between text-gray-300 hover:text-white hover:bg-white/10">
                <span className="flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4" /> Advanced Options
                </span>
                {isAdvancedOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="space-y-4 p-4 bg-white/5 border border-gray-600 rounded-lg">
              {/* Hashtags */}
              <div className="grid gap-2">
                <Label htmlFor="hashtag-option" className="text-gray-300 flex items-center gap-2">
                  <Hash className="h-4 w-4" /> Hashtags
                </Label>
                <Select value={hashtagOption} onValueChange={(value: HashtagOption) => setHashtagOption(value)}>
                  <SelectTrigger className="bg-white/5 border-gray-600 text-white">
                    <SelectValue placeholder="Select option" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-gray-700 text-white">
                    {hashtagOptions.map(option => (
                      <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {hashtagOption === 'Custom' && (
                  <Input
                    placeholder="Enter custom hashtags, comma-separated"
                    value={customHashtags}
                    onChange={(e) => setCustomHashtags(e.target.value)}
                    className="mt-2 bg-white/5 border-gray-600 text-white"
                  />
                )}
              </div>

              {/* Emojis */}
              <div className="grid gap-2">
                <Label htmlFor="emoji-option" className="text-gray-300 flex items-center gap-2">
                  <Smile className="h-4 w-4" /> Emojis
                </Label>
                <Select value={emojiOption} onValueChange={(value: EmojiOption) => setEmojiOption(value)}>
                  <SelectTrigger className="bg-white/5 border-gray-600 text-white">
                    <SelectValue placeholder="Select option" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-gray-700 text-white">
                    {emojiOptions.map(option => (
                      <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Call-to-Action */}
              <div className="grid gap-2">
                <Label htmlFor="cta-type" className="text-gray-300 flex items-center gap-2">
                  <Link className="h-4 w-4" /> Call-to-Action
                </Label>
                <Select value={callToAction} onValueChange={(value: CallToActionType) => setCallToAction(value)}>
                  <SelectTrigger className="bg-white/5 border-gray-600 text-white">
                    <SelectValue placeholder="Select CTA" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-gray-700 text-white">
                    {callToActionTypes.map(type => (
                      <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {callToAction === 'Visit Link' && (
                  <Input
                    placeholder="Enter link (e.g., https://yourproduct.com)"
                    value={customCallToActionLink}
                    onChange={(e) => setCustomCallToActionLink(e.target.value)}
                    className="mt-2 bg-white/5 border-gray-600 text-white"
                  />
                )}
              </div>

              {/* Audience */}
              <div className="grid gap-2">
                <Label htmlFor="audience" className="text-gray-300 flex items-center gap-2">
                  <Users2 className="h-4 w-4" /> Audience
                </Label>
                <Select value={audience} onValueChange={(value: AudienceType) => setAudience(value)}>
                  <SelectTrigger className="bg-white/5 border-gray-600 text-white">
                    <SelectValue placeholder="Select audience" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-gray-700 text-white">
                    {audienceTypes.map(type => (
                      <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CollapsibleContent>
          </Collapsible>

          <div className="flex justify-between items-center text-sm text-gray-400 mt-6">
            <span>Estimated time: ~1 minute</span>
            <Button variant="ghost" className="text-purple-500 hover:bg-white/10" onClick={handleSave} type="button">
              Save as Template
            </Button>
          </div>

          <Button type="submit" className="w-full mt-4 bg-purple-600 hover:bg-purple-700 text-white rounded-lg shadow-glow-blue text-lg py-3">
            Generate Content
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default SocialPostCreatorForm;