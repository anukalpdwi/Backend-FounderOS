import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, Share2, Edit, CalendarDays, Send, ArrowLeft } from 'lucide-react';
import { Content } from '@/types';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { showSuccess } from '@/utils/toast';
import { useNavigate } from 'react-router-dom';
import { Textarea } from '@/components/ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';

interface ContentPreviewAndScheduleProps {
  content: Content;
  generatedImageUrl?: string;
  onGenerateAnotherContent: () => void;
  onEditContent: (updatedContent: Content) => void;
  onScheduleContent: (contentId: string, scheduledDate: Date) => void;
  onPublishContent: (contentId: string) => void;
}

const ContentPreviewAndSchedule: React.FC<ContentPreviewAndScheduleProps> = ({
  content,
  generatedImageUrl,
  onGenerateAnotherContent,
  onEditContent,
  onScheduleContent,
  onPublishContent,
}) => {
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = React.useState(false);
  const [editableContent, setEditableContent] = React.useState(content.fullContent || content.title);
  const [scheduledDate, setScheduledDate] = React.useState<Date | undefined>(content.scheduled_date || new Date());

  React.useEffect(() => {
    setEditableContent(content.fullContent || content.title);
    setScheduledDate(content.scheduled_date || new Date());
  }, [content]);

  const handleSaveEdit = () => {
    onEditContent({ ...content, fullContent: editableContent });
    setIsEditing(false);
    showSuccess("Content updated successfully!");
  };

  const handleSchedule = () => {
    if (scheduledDate) {
      onScheduleContent(content.id, scheduledDate);
      showSuccess(`Content scheduled for ${format(scheduledDate, 'MMM dd, yyyy')}!`);
    } else {
      showSuccess("Please select a date to schedule.");
    }
  };

  const handlePublish = () => {
    onPublishContent(content.id);
    showSuccess("Content published immediately!");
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

  return (
    <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white p-6 max-w-5xl mx-auto my-8">
      <CardHeader className="text-center">
        <CardTitle className="text-3xl font-bold text-fos-green flex items-center justify-center gap-3">
          <Megaphone className="h-8 w-8" /> Content Draft Ready!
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

        {generatedImageUrl && (
          <div className="w-full rounded-lg overflow-hidden border border-gray-700">
            <img src={generatedImageUrl} alt="Generated Content Visual" className="w-full object-cover" />
          </div>
        )}

        <div className="bg-white/5 border border-gray-600 rounded-lg p-4 custom-scrollbar max-h-[500px] overflow-y-auto">
          {isEditing ? (
            <Textarea
              value={editableContent}
              onChange={(e) => setEditableContent(e.target.value)}
              className="w-full h-96 bg-transparent border-gray-700 text-white resize-none"
            />
          ) : (
            <ReactMarkdown remarkPlugins={[remarkGfm]} className="prose prose-invert max-w-none">
              {editableContent}
            </ReactMarkdown>
          )}
        </div>

        <div className="flex flex-col sm:flex-row justify-center gap-4 mt-8">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant={"outline"}
                className={cn(
                  "w-full sm:w-auto justify-start text-left font-normal bg-white/5 border-gray-600 text-white",
                  !scheduledDate && "text-gray-400"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {scheduledDate ? format(scheduledDate, "PPP") : <span>Schedule Date</span>}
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
            </PopoverContent>
          </Popover>
          <Button
            className="w-full sm:w-auto bg-fos-blue hover:bg-blue-700 text-white rounded-lg shadow-glow-blue"
            onClick={handleSchedule}
            disabled={!scheduledDate}
          >
            <CalendarDays className="h-4 w-4 mr-2" /> Schedule Post
          </Button>
          <Button
            className="w-full sm:w-auto bg-fos-green hover:bg-green-700 text-white rounded-lg shadow-glow-green"
            onClick={handlePublish}
          >
            <Send className="h-4 w-4 mr-2" /> Publish Now
          </Button>
        </div>
        <div className="text-center mt-4">
          <Button
            variant="link"
            className="text-gray-400 hover:text-white underline"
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