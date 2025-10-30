import React from 'react';
import ContentCalendar from '@/components/agents/cmo/ContentCalendar';
import ContentQueueTable from '@/components/agents/cmo/ContentQueueTable';
import ContentPerformanceCharts from '@/components/agents/cmo/ContentPerformanceCharts';
import { Button } from '@/components/ui/button';
import { Plus, Share2, CalendarDays } from 'lucide-react';
import Modal from '@/components/common/Modal';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { showSuccess, showError, showLoading } from '@/utils/toast';
import { generateContent } from '@/lib/api';
import { Content } from '@/types';
import { useAppStore } from '@/lib/store';
import { Card } from '@/components/ui/card'; // Import Card component

const CMOAgent: React.FC = () => {
  const fetchInitialData = useAppStore((state) => state.fetchInitialData);
  const [isContentGeneratorModalOpen, setIsContentGeneratorModalOpen] = React.useState(false);
  const [contentTopic, setContentTopic] = React.useState('');
  const [contentType, setContentType] = React.useState<Content['content_type']>('blog');
  const [contentTone, setContentTone] = React.useState('professional');
  const [generatedContentPreview, setGeneratedContentPreview] = React.useState('');
  const [selectedContentForDetails, setSelectedContentForDetails] = React.useState<Content | null>(null);

  const handleGenerateContent = async () => {
    const toastId = showLoading("Generating content...");
    try {
      const result = await generateContent(contentTopic, contentType);
      if (result.success) {
        showSuccess(`Content "${contentTopic}" (${contentType}) generated!`, toastId);
        setGeneratedContentPreview(`## ${contentTopic}\n\nThis is a *simulated* ${contentType} post generated with a ${contentTone} tone. It covers key aspects of "${contentTopic}".\n\n**Key points:**\n- Point 1\n- Point 2\n- Point 3\n\n*Generated on ${new Date().toLocaleDateString()}*`);
        fetchInitialData(); // Re-fetch content to update the table/calendar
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

  const handleContentCalendarClick = (content: Content) => {
    setSelectedContentForDetails(content);
  };

  return (
    <div className="min-h-full">
      <h1 className="text-3xl font-bold text-white mb-6">CMO Agent</h1>
      <p className="text-gray-300 mb-8">Plan and manage your content strategy.</p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2">
          <ContentQueueTable />
        </div>
        <div className="flex flex-col space-y-6">
          <ContentCalendar onContentClick={handleContentCalendarClick} />
          <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white p-6">
            <h3 className="text-xl font-semibold mb-4">Content Actions</h3>
            <div className="space-y-4">
              <Button
                className="w-full bg-fos-blue hover:bg-blue-700 text-white rounded-lg shadow-glow-blue flex items-center justify-center gap-2"
                onClick={() => setIsContentGeneratorModalOpen(true)}
              >
                <Plus className="h-5 w-5" /> Generate Content
              </Button>
              <Button
                variant="outline"
                className="w-full bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15 hover:text-white rounded-lg flex items-center justify-center gap-2"
              >
                <Share2 className="h-5 w-5" /> Schedule Campaign
              </Button>
              <Button
                variant="outline"
                className="w-full bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15 hover:text-white rounded-lg flex items-center justify-center gap-2"
              >
                <CalendarDays className="h-5 w-5" /> View Calendar
              </Button>
            </div>
          </Card>
        </div>
      </div>

      <h2 className="text-2xl font-bold text-white mb-6">Content Performance</h2>
      <ContentPerformanceCharts />

      <Modal
        isOpen={isContentGeneratorModalOpen}
        onClose={() => {
          setIsContentGeneratorModalOpen(false);
          setContentTopic('');
          setGeneratedContentPreview('');
        }}
        title="Generate New Content"
        description="Use AI to quickly draft new content."
      >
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
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="tone" className="text-right">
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
          <Button onClick={handleGenerateContent} className="w-full bg-fos-blue hover:bg-blue-700 text-white rounded-lg shadow-glow-blue mb-4">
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

      <Modal
        isOpen={!!selectedContentForDetails}
        onClose={() => setSelectedContentForDetails(null)}
        title={selectedContentForDetails?.title || "Content Details"}
        description={`Platform: ${selectedContentForDetails?.platform || ''} | Status: ${selectedContentForDetails?.status || ''}`}
      >
        {selectedContentForDetails && (
          <div className="space-y-4 text-gray-300">
            <p><strong>Type:</strong> {selectedContentForDetails.content_type}</p>
            <p><strong>Scheduled Date:</strong> {format(selectedContentForDetails.scheduled_date, 'MMM dd, yyyy HH:mm')}</p>
            {selectedContentForDetails.performance_metrics.views && <p><strong>Views:</strong> {selectedContentForDetails.performance_metrics.views}</p>}
            {selectedContentForDetails.performance_metrics.clicks && <p><strong>Clicks:</strong> {selectedContentForDetails.performance_metrics.clicks}</p>}
            {selectedContentForDetails.performance_metrics.engagement && <p><strong>Engagement:</strong> {(selectedContentForDetails.performance_metrics.engagement * 100).toFixed(2)}%</p>}
            <Button className="w-full bg-fos-blue hover:bg-blue-700 text-white rounded-lg mt-4">
              Edit Content
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default CMOAgent;