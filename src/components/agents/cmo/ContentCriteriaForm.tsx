import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sparkles, Megaphone, PenTool, Mail, Twitter, Linkedin, Facebook, Instagram, Globe } from 'lucide-react';
import { Content } from '@/types';
import { showSuccess } from '@/utils/toast';

interface ContentCriteriaFormProps {
  onSubmit: (topic: string, contentType: Content['content_type'], tone: string, platform: string) => void;
  onSaveTemplate: (topic: string, contentType: Content['content_type'], tone: string, platform: string) => void;
  initialData?: { topic?: string; contentType?: Content['content_type']; tone?: string; platform?: string };
}

const contentTypes: { label: string; value: Content['content_type']; icon: React.ElementType }[] = [
  { label: "Blog Post", value: "blog", icon: PenTool },
  { label: "Social Media Post", value: "social", icon: Megaphone },
  { label: "Email Campaign", value: "email", icon: Mail },
];

const tones = ["Professional", "Casual", "Witty", "Informative", "Technical", "Empathetic"];

const platforms: { [key: string]: { label: string; value: string; icon: React.ElementType }[] } = {
  blog: [{ label: "Website", value: "Website", icon: Globe }],
  social: [
    { label: "LinkedIn", value: "LinkedIn", icon: Linkedin },
    { label: "Twitter", value: "Twitter", icon: Twitter },
    { label: "Facebook", value: "Facebook", icon: Facebook },
    { label: "Instagram", value: "Instagram", icon: Instagram },
  ],
  email: [{ label: "Mailchimp", value: "Mailchimp", icon: Mail }], // Placeholder for email platform
};

const ContentCriteriaForm: React.FC<ContentCriteriaFormProps> = ({ onSubmit, onSaveTemplate, initialData }) => {
  const [topic, setTopic] = React.useState(initialData?.topic || '');
  const [contentType, setContentType] = React.useState<Content['content_type']>(initialData?.contentType || 'blog');
  const [tone, setTone] = React.useState(initialData?.tone || tones[0]);
  const [platform, setPlatform] = React.useState(initialData?.platform || platforms[contentType][0].value);

  // Reset platform when content type changes
  React.useEffect(() => {
    if (platforms[contentType] && platforms[contentType].length > 0) {
      setPlatform(platforms[contentType][0].value);
    }
  }, [contentType]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      showError("Please enter a topic for your content.");
      return;
    }
    onSubmit(topic, contentType, tone, platform);
  };

  const handleSave = () => {
    if (!topic.trim()) {
      showError("Please enter a topic to save as a template.");
      return;
    }
    onSaveTemplate(topic, contentType, tone, platform);
    showSuccess("Content criteria saved as template!");
  };

  return (
    <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white p-6 max-w-3xl mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-center">Define Your Content</CardTitle>
        <p className="text-gray-300 text-center mt-2">Tell me what you want to create.</p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Topic Input */}
          <div className="grid gap-2">
            <Label htmlFor="topic" className="text-gray-300 flex items-center gap-2">
              <Sparkles className="h-4 w-4" /> Content Topic
            </Label>
            <Input
              id="topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., 'AI in Small Business' or 'Productivity Hacks'"
              className="bg-white/5 border-gray-600 text-white placeholder:text-gray-400 focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
            />
          </div>

          {/* Content Type Selection */}
          <div className="grid gap-2">
            <Label htmlFor="contentType" className="text-gray-300 flex items-center gap-2">
              <PenTool className="h-4 w-4" /> Content Type
            </Label>
            <Select value={contentType} onValueChange={(value: Content['content_type']) => setContentType(value)}>
              <SelectTrigger className="bg-white/5 border-gray-600 text-white">
                <SelectValue placeholder="Select content type" />
              </SelectTrigger>
              <SelectContent className="bg-gray-800 border-gray-700 text-white">
                {contentTypes.map(type => (
                  <SelectItem key={type.value} value={type.value}>
                    <div className="flex items-center gap-2">
                      <type.icon className="h-4 w-4" /> {type.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Platform Selection (Conditional) */}
          <div className="grid gap-2">
            <Label htmlFor="platform" className="text-gray-300 flex items-center gap-2">
              <Globe className="h-4 w-4" /> Platform
            </Label>
            <Select value={platform} onValueChange={setPlatform}>
              <SelectTrigger className="bg-white/5 border-gray-600 text-white">
                <SelectValue placeholder="Select platform" />
              </SelectTrigger>
              <SelectContent className="bg-gray-800 border-gray-700 text-white">
                {platforms[contentType]?.map(plat => (
                  <SelectItem key={plat.value} value={plat.value}>
                    <div className="flex items-center gap-2">
                      <plat.icon className="h-4 w-4" /> {plat.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Tone Selection */}
          <div className="grid gap-2">
            <Label htmlFor="tone" className="text-gray-300 flex items-center gap-2">
              <Megaphone className="h-4 w-4" /> Tone of Voice
            </Label>
            <Select value={tone} onValueChange={setTone}>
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

          <div className="flex justify-between items-center text-sm text-gray-400 mt-6">
            <span>Estimated generation time: ~30-60 seconds</span>
            <Button variant="ghost" className="text-purple-500 hover:bg-white/10" onClick={handleSave}>
              Save as Template
            </Button>
          </div>

          <Button type="submit" className="w-full mt-4 bg-purple-600 hover:bg-purple-700 text-white rounded-lg shadow-glow-blue text-lg py-3">
            Generate Draft
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default ContentCriteriaForm;