import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MessageSquare, Plus } from 'lucide-react';
import { showSuccess } from '@/utils/toast';

const FounderCommunityTab: React.FC = () => {
  const handleJoinDiscussion = () => {
    showSuccess("Joining community discussion!");
    // In a real app, this would navigate to a community forum or chat
  };

  const handlePostQuestion = () => {
    showSuccess("Opening new post editor!");
    // In a real app, this would open a modal to post a new question
  };

  return (
    <div className="space-y-6">
      <Card className="text-card-foreground"> {/* Removed direct bg, border, shadow, text-white */}
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-xl font-semibold text-foreground">Founder Community</CardTitle> {/* Updated text color */}
          <Button
            className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg flex items-center gap-2" // Using primary button
            onClick={handlePostQuestion}
          >
            <Plus className="h-5 w-5" /> Post Question
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 bg-muted border border-border rounded-lg text-center space-y-2"> {/* Updated styling */}
            <MessageSquare className="h-12 w-12 text-primary mx-auto" /> {/* Using primary for icon color */}
            <p className="text-lg font-medium text-foreground">Connect with other founders!</p> {/* Updated text color */}
            <p className="text-muted-foreground text-sm">Share tips, ask questions, and learn from peers.</p> {/* Updated text color */}
            <Button
              className="mt-4 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg" // Using primary button
              onClick={handleJoinDiscussion}
            >
              Join Discussion
            </Button>
          </div>
          <div className="space-y-3 text-muted-foreground"> {/* Updated text color */}
            <h4 className="font-semibold text-foreground">Recent Discussions:</h4> {/* Updated text color */}
            <ul className="space-y-2">
              <li className="p-3 bg-muted border border-border rounded-md flex justify-between items-center"> {/* Updated styling */}
                <span className="text-foreground">"Best tools for early-stage SaaS?"</span> {/* Updated text color */}
                <span className="text-xs text-muted-foreground">5 replies</span> {/* Updated text color */}
              </li>
              <li className="p-3 bg-muted border border-border rounded-md flex justify-between items-center"> {/* Updated styling */}
                <span className="text-foreground">"How to get first 100 users?"</span> {/* Updated text color */}
                <span className="text-xs text-muted-foreground">12 replies</span> {/* Updated text color */}
              </li>
              <li className="p-3 bg-muted border border-border rounded-md flex justify-between items-center"> {/* Updated styling */}
                <span className="text-foreground">"Struggling with work-life balance"</span> {/* Updated text color */}
                <span className="text-xs text-muted-foreground">8 replies</span> {/* Updated text color */}
              </li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default FounderCommunityTab;