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
      <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-6">CMO Agent Dashboard</h1> {/* Updated text color */}
      <p className="text-muted-foreground mb-8">Your CMO Agent helps you automate your marketing efforts.</p> {/* Updated text color */}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Left Column for Automation and Calendar */}
        <div className="flex flex-col gap-6">
          <SocialMediaAutomation />
          <ContentCalendar />
        </div>

        {/* Right Column for Performance and Other Actions */}
        <div className="flex flex-col gap-6">
          <ContentPerformanceCharts />
          <Card className="text-card-foreground p-6"> {/* Removed direct bg, border, shadow, text-white */}
            <h3 className="text-lg sm:text-xl font-semibold text-foreground mb-4">Other Content Actions</h3> {/* Updated text color */}
            <div className="space-y-4">
              <Button
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg flex items-center justify-center gap-2" // Using primary button
                onClick={() => setIsContentGeneratorModalOpen(true)}
              >
                <Plus className="h-5 w-5" /> Generate Generic Content
              </Button>
              <Button
                variant="outline"
                className="w-full rounded-lg flex items-center justify-center gap-2" // Using default outline button
              >
                <Share2 className="h-5 w-5" /> Schedule Email Campaign
              </Button>
              <Button
                variant="outline"
                className="w-full rounded-lg flex items-center justify-center gap-2" // Using default outline button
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
                className="col-span-3" // Removed direct bg, border, text-white
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-4">
              <Label htmlFor="type" className="sm:text-right">
                Type
              </Label>
              <Select value={contentType} onValueChange={(value) => setContentType(value as Content['content_type'])}>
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
            <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-4">
              <Label htmlFor="tone" className="sm:text-right">
                Tone
              </Label>
              <Select value={contentTone} onValueChange={setContentTone}>
                <SelectTrigger className="col-span-3"> {/* Removed direct bg, border, text-white */}
                  <SelectValue placeholder="Select tone" />
                </SelectTrigger>
                <SelectContent> {/* Removed direct bg, border, text-white */}
                    <SelectItem value="professional">Professional</SelectItem>
                    <SelectItem value="casual">Casual</SelectItem>
                    <SelectItem value="technical">Technical</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <Button onClick={handleGenerateGenericContent} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg mb-4"> {/* Using primary button */}
            Generate Draft
          </Button>

          {generatedContentPreview && (
            <div className="mt-6 p-4 bg-muted border border-border rounded-lg"> {/* Using muted background and border */}
              <h4 className="text-lg font-semibold text-foreground mb-2">Generated Content Preview:</h4> {/* Updated text color */}
              <Textarea
                value={generatedContentPreview}
                onChange={(e) => setGeneratedContentPreview(e.target.value)}
                className="w-full h-40 bg-transparent border-border text-foreground resize-none" // Updated border and text color
              />
              <div className="flex justify-end space-x-2 mt-4">
                <Button variant="outline" className="bg-secondary hover:bg-secondary/80 text-secondary-foreground"> {/* Using secondary button */}
                  Edit Further
                </Button>
                <Button onClick={handlePublishContent} className="bg-fos-green hover:bg-green-700 text-white rounded-lg"> {/* Using fos-green for success */}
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