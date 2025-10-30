import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Image as ImageIcon, Send, Sparkles } from 'lucide-react';
import { showSuccess, showError, showLoading, dismissToast } from '@/utils/toast';
import { generateSocialMediaPost } from '@/lib/api'; // We'll create this API function
import { useAppStore } from '@/lib/store';

const SocialMediaAutomation: React.FC = () => {
  const { addActivity } = useAppStore();
  const [topic, setTopic] = React.useState('');
  const [platform, setPlatform] = React.useState('LinkedIn');
  const [tone, setTone] = React.useState('professional');
  const [generatedDescription, setGeneratedDescription] = React.useState('');
  const [generatedImageUrl, setGeneratedImageUrl] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);

  const handleGeneratePost = async () => {
    if (!topic.trim()) {
      showError("Please enter a topic for the social media post.");
      return;
    }

    setIsLoading(true);
    const toastId = showLoading("Generating social media post...");

    try {
      // Simulate AI generation (this will call N8n in a real scenario)
      const result = await generateSocialMediaPost(topic, platform, tone);

      if (result.success) {
        setGeneratedDescription(result.description);
        setGeneratedImageUrl(result.imageUrl); // Assuming N8n returns an image URL
        showSuccess("Social media post generated successfully!", toastId);
        addActivity({
          id: Date.now().toString(),
          agent: "CMO Agent",
          action: `Generated social media post for "${topic}" on ${platform}`,
          timestamp: new Date(),
          status: "success",
          details: `Description: ${result.description.substring(0, 50)}...`,
        });
      } else {
        showError("Failed to generate social media post.", toastId);
      }
    } catch (error) {
      showError("Failed to generate social media post. Please try again.", toastId);
      console.error("Social media generation error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePostToSocialMedia = async () => {
    if (!generatedDescription.trim() && !generatedImageUrl.trim()) {
      showError("No content to post. Please generate a post first.");
      return;
    }

    setIsLoading(true);
    const toastId = showLoading(`Posting to ${platform}...`);

    try {
      // Simulate posting to social media (this will call N8n)
      // In a real N8n workflow, this would interact with social media APIs
      await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate network delay

      showSuccess(`Post successfully published to ${platform}!`, toastId);
      addActivity({
        id: Date.now().toString(),
        agent: "CMO Agent",
        action: `Published social media post for "${topic}" on ${platform}`,
        timestamp: new Date(),
        status: "success",
        details: `Content: ${generatedDescription.substring(0, 50)}...`,
      });
      // Clear fields after successful post
      setTopic('');
      setGeneratedDescription('');
      setGeneratedImageUrl('');
    } catch (error) {
      showError(`Failed to publish post to ${platform}.`, toastId);
      console.error("Social media post error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white p-6">
      <CardHeader>
        <CardTitle className="text-2xl font-bold">Social Media Automation</CardTitle>
        <p className="text-gray-300 mt-2">Generate AI-powered social media posts and publish them automatically.</p>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4">
          <Label htmlFor="topic" className="text-gray-300">Topic for Post</Label>
          <Input
            id="topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g., 'Benefits of AI for Solopreneurs'"
            className="bg-white/5 border-gray-600 text-white placeholder:text-gray-400 focus:border-fos-blue focus:ring-1 focus:ring-fos-blue"
            disabled={isLoading}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="grid gap-2">
            <Label htmlFor="platform" className="text-gray-300">Platform</Label>
            <Select value={platform} onValueChange={setPlatform} disabled={isLoading}>
              <SelectTrigger className="bg-white/5 border-gray-600 text-white">
                <SelectValue placeholder="Select platform" />
              </SelectTrigger>
              <SelectContent className="bg-gray-800 border-gray-700 text-white">
                <SelectItem value="LinkedIn">LinkedIn</SelectItem>
                <SelectItem value="Twitter">Twitter</SelectItem>
                <SelectItem value="Facebook">Facebook</SelectItem>
                <SelectItem value="Instagram">Instagram</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="tone" className="text-gray-300">Tone</Label>
            <Select value={tone} onValueChange={setTone} disabled={isLoading}>
              <SelectTrigger className="bg-white/5 border-gray-600 text-white">
                <SelectValue placeholder="Select tone" />
              </SelectTrigger>
              <SelectContent className="bg-gray-800 border-gray-700 text-white">
                <SelectItem value="professional">Professional</SelectItem>
                <SelectItem value="casual">Casual</SelectItem>
                <SelectItem value="witty">Witty</SelectItem>
                <SelectItem value="informative">Informative</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Button
          onClick={handleGeneratePost}
          className="w-full bg-fos-blue hover:bg-blue-700 text-white rounded-lg shadow-glow-blue flex items-center justify-center gap-2"
          disabled={isLoading}
        >
          <Sparkles className="h-5 w-5" /> Generate Post Idea & Image
        </Button>

        {(generatedDescription || generatedImageUrl) && (
          <div className="mt-6 p-4 bg-white/5 border border-gray-600 rounded-lg space-y-4">
            <h4 className="text-lg font-semibold text-white">Generated Post Preview:</h4>
            {generatedImageUrl && (
              <div className="relative w-full h-48 bg-gray-800 rounded-md overflow-hidden flex items-center justify-center">
                <img src={generatedImageUrl} alt="Generated AI Image" className="object-cover w-full h-full" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent p-4 flex items-end">
                  <p className="text-sm text-gray-200">AI Generated Image</p>
                </div>
              </div>
            )}
            <Label htmlFor="postDescription" className="text-gray-300">Post Description</Label>
            <Textarea
              id="postDescription"
              value={generatedDescription}
              onChange={(e) => setGeneratedDescription(e.target.value)}
              className="w-full h-32 bg-transparent border-gray-700 text-white resize-none"
              placeholder="Your AI-generated post description will appear here..."
              disabled={isLoading}
            />
            <Button
              onClick={handlePostToSocialMedia}
              className="w-full bg-fos-green hover:bg-green-700 text-white rounded-lg shadow-glow-green flex items-center justify-center gap-2"
              disabled={isLoading}
            >
              <Send className="h-5 w-5" /> Post to {platform}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default SocialMediaAutomation;