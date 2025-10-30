import React from 'react';
import { SocialMediaAutomation, ContentCalendar, ContentPerformanceCharts } from '@/components/agents'; // Import the new component
import { Button } from '@/components/ui/button';
import { Plus, Share2, CalendarDays } from 'lucide-react';
import Modal from '@/components/common/Modal';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { showSuccess, showError, showLoading } from '@/utils/toast';
import { generateContent } from '@/lib/api'; // Keep if we want a generic content generator later
import { Content } from '@/types';
import { useAppStore } from '@/lib/store';
import { Card } from '@/components/ui/card'; // Import Card component

const CMOAgent: React.FC = () => {
  const { addContent } = useAppStore();
  const [isContentGeneratorModalOpen, setIsContentGeneratorModalOpen] = React.useState(false);
  const [contentTopic, setContentTopic] = React.useState('');
  const [contentType, setContentType] = React.useState<Content['content_type']>('blog');
  const [contentTone, setContentTone] = React.useState('professional');
  const [generatedContentPreview, setGeneratedContentPreview] = React.useState('');
  const [selectedContentForDetails, setSelectedContentForDetails] = React.useState<Content | null>(null);

  // This function is for a generic content generator, not the social media one
  const handleGenerateGenericContent = async () => {
    const toastId = showLoading("Generating generic content...");
    try {
      const result = await generateContent(contentTopic, contentType);
      if (result.success && result.data) {
        addContent({
          ...result.data,
          scheduled_date: new Date(result.data.scheduled_date), // Convert string to Date
        });
        setGeneratedContentPreview(`## ${contentTopic}\n\nThis is a *simulated* ${contentType} post generated with a ${contentTone} tone. It covers key aspects of "${contentTopic}".\n\n**Key points:**\n- Point 1\n- Point 2\n- Point 3\n\n*Generated on ${new Date().toLocaleDateString()}*`);
        showSuccess(`Content "${contentTopic}" (${contentType}) generated!`, toastId);
      } else {
        showError("Failed to generate content.", toastId);
      }
    } catch (error) {
      showError("Failed to generate content. Please try again.", toastId);
      console.error("Content generation error:", error);
    }
  };

  const handlePublishContent = () => {
    showSuccess("Content published successfully!");
    setIsContentGeneratorModalOpen(false);
    setContentTopic('');
    setGeneratedContentPreview('');
    // In a real app, you'd update content status in store/DB
  };

  return (
    <div className="min-h-full">
      <h1 className="text-2xl sm:text-3xl font-bold text-white mb-6">CMO Agent Dashboard</h1>
      <p className="text-gray-300 mb-8">Your CMO Agent helps you automate your marketing efforts.</p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Left Column for Automation and Calendar */}
        <div className="flex flex-col gap-6">
          <SocialMediaAutomation />
          <ContentCalendar />
        </div>

        {/* Right Column for Performance and Other Actions */}
        <div className="flex flex-col gap-6">
          <ContentPerformanceCharts />
          <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white p-6">
            <h3 className="text-lg sm:text-xl font-semibold mb-4">Other Content Actions</h3>
            <div className="space-y-4">
              <Button
                className="w-full bg-fos-blue hover:bg-blue-700 text-white rounded-lg shadow-glow-blue flex items-center justify-center gap-2"
                onClick={() => setIsContentGeneratorModalOpen(true)}
              >
                <Plus className="h-5 w-5" /> Generate Generic Content
              </Button>
              <Button
                variant="outline"
                className="w-full bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15 hover:text-white rounded-lg flex items-center justify-center gap-2"
              >
                <Share2 className="h-5 w-5" /> Schedule Email Campaign
              </Button>
              <Button
                variant="outline"
                className="w-full bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15 hover:text-white rounded-lg flex items-center justify-center gap-2"
              >
                <CalendarDays className="h-5 w-5" /> Manage Content Calendar (Future)
              </Button>
            </div>
          </Card>
        </div>
      </div>

      <Modal
        isOpen={isContentGeneratorModalOpen}
        onClose={() => {
          setIsContentGeneratorModalOpen(false);
          setContentTopic('');
          setGeneratedContentPreview('');
        }}
        title="Generate New Generic Content"
        description="Use AI to quickly draft new content (e.g., blog posts, emails)."
      >
        <div>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-4">
              <Label htmlFor="topic" className="sm:text-right">
                Topic
              </Label>
              <Input
                id="topic"
                value={contentTopic}
                onChange={(e) => setContentTopic(e.target.value)}
                className="col-span-3 bg-white/5 border-gray-600 text-white"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-4">
              <Label htmlFor="type" className="sm:text-right">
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
            <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-4">
              <Label htmlFor="tone" className="sm:text-right">
                Tone
              </Label>
              <Select value={contentTone} onValueChange={setContentTone}>
                <SelectTrigger className="col-span-3 bg-white/5 border-gray-600 text-white">
                  <SelectValue placeholder="Select tone" />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-700 text-white">
                    <SelectItem value="professional">Professional</SelectItem>
                    <SelectItem value="casual">Casual</SelectItem>
                    <SelectItem value="technical">Technical</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <Button onClick={handleGenerateGenericContent} className="w-full bg-fos-blue hover:bg-blue-700 text-white rounded-lg shadow-glow-blue mb-4">
            Generate Draft
          </Button>

          {generatedContentPreview && (
            <div className="mt-6 p-4 bg-white/5 border border-gray-600 rounded-lg">
              <h4 className="text-lg font-semibold mb-2">Generated Content Preview:</h4>
              <Textarea
                value={generatedContentPreview}
                onChange={(e) => setGeneratedContentPreview(e.target.value)}
                className="w-full h-40 bg-transparent border-gray-700 text-white resize-none"
              />
              <div className="flex justify-end space-x-2 mt-4">
                <Button variant="outline" className="bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15">
                  Edit Further
                </Button>
                <Button onClick={handlePublishContent} className="bg-fos-green hover:bg-green-700 text-white rounded-lg">
                  Publish Content
                </Button>
              </div>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default CMOAgent;