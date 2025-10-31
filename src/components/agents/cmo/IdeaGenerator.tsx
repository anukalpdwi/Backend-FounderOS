import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Sparkles, Plus, Lightbulb } from 'lucide-react';
import { showSuccess, showError } from '@/utils/toast';
import { useAppStore } from '@/lib/store';

interface IdeaGeneratorProps {
  onUseIdea: (idea: string) => void;
}

const mockIdeas = [
  "How AI is changing the startup landscape",
  "Top 5 productivity hacks for founders",
  "Building a strong brand on a shoestring budget",
  "The future of remote work: challenges and opportunities",
  "Why customer feedback is your most valuable asset",
  "Demystifying SEO for early-stage startups",
  "The power of storytelling in marketing",
  "Navigating fundraising: from seed to Series A",
  "Mental health for founders: strategies for resilience",
  "Leveraging data analytics for business growth",
];

const IdeaGenerator: React.FC<IdeaGeneratorProps> = ({ onUseIdea }) => {
  const { cmoContentIdeas, addContentIdea } = useAppStore();
  const [topicInput, setTopicInput] = React.useState('');
  const [generatedIdeas, setGeneratedIdeas] = React.useState<string[]>(cmoContentIdeas.length > 0 ? cmoContentIdeas : mockIdeas.slice(0, 5)); // Show some initial mock ideas

  const handleGenerateIdeas = () => {
    if (!topicInput.trim()) {
      showError("Please enter a topic to generate ideas.");
      return;
    }
    showSuccess(`Generating ideas for "${topicInput}"...`);
    // Simulate AI generation
    const newIdeas = Array.from({ length: 3 }).map((_, i) =>
      `AI-generated idea ${i + 1} about "${topicInput}"`
    );
    setGeneratedIdeas(newIdeas);
    newIdeas.forEach(idea => addContentIdea(idea)); // Add to store
    setTopicInput('');
  };

  const handleUseIdeaClick = (idea: string) => {
    onUseIdea(idea);
    showSuccess(`Using idea: "${idea}"`);
  };

  return (
    <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white p-6 h-full flex flex-col">
      <CardHeader>
        <CardTitle className="text-xl font-semibold flex items-center gap-2">
          Content Idea Generator <Lightbulb className="h-6 w-6 text-purple-400" />
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col space-y-6">
        <div className="grid gap-2">
          <Label htmlFor="idea-topic" className="text-gray-300">Enter a broad topic or keyword:</Label>
          <div className="flex gap-2">
            <Input
              id="idea-topic"
              value={topicInput}
              onChange={(e) => setTopicInput(e.target.value)}
              placeholder="e.g., 'AI in marketing' or 'startup growth'"
              className="flex-1 bg-white/5 border-gray-600 text-white placeholder:text-gray-400 focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
            />
            <Button
              className="bg-purple-600 hover:bg-purple-700 text-white rounded-lg shadow-glow-blue"
              onClick={handleGenerateIdeas}
            >
              <Sparkles className="h-5 w-5" /> Generate
            </Button>
          </div>
        </div>

        <div className="flex-1 space-y-3">
          <h3 className="font-semibold text-white text-lg">Generated Ideas:</h3>
          {generatedIdeas.length === 0 ? (
            <p className="text-gray-400 text-center py-4">No ideas generated yet. Try entering a topic!</p>
          ) : (
            <ScrollArea className="h-full custom-scrollbar pr-2">
              <div className="space-y-3">
                {generatedIdeas.map((idea, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-white/5 border border-gray-600 rounded-lg">
                    <span className="text-gray-200">{idea}</span>
                    <Button variant="ghost" size="sm" className="text-purple-400 hover:bg-white/10" onClick={() => handleUseIdeaClick(idea)}>
                      <Plus className="h-4 w-4 mr-1" /> Use Idea
                    </Button>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default IdeaGenerator;