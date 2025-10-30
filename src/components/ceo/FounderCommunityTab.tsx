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
      <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-xl font-semibold">Founder Community</CardTitle>
          <Button
            className="bg-fos-blue hover:bg-blue-700 text-white rounded-lg flex items-center gap-2"
            onClick={handlePostQuestion}
          >
            <Plus className="h-5 w-5" /> Post Question
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 bg-white/5 border border-gray-600 rounded-lg text-center space-y-2">
            <MessageSquare className="h-12 w-12 text-fos-blue mx-auto" />
            <p className="text-lg font-medium text-white">Connect with other founders!</p>
            <p className="text-gray-300 text-sm">Share tips, ask questions, and learn from peers.</p>
            <Button
              className="mt-4 bg-fos-green hover:bg-green-700 text-white rounded-lg shadow-glow-green"
              onClick={handleJoinDiscussion}
            >
              Join Discussion
            </Button>
          </div>
          <div className="space-y-3 text-gray-300">
            <h4 className="font-semibold text-white">Recent Discussions:</h4>
            <ul className="space-y-2">
              <li className="p-3 bg-white/5 border border-gray-700 rounded-md flex justify-between items-center">
                <span>"Best tools for early-stage SaaS?"</span>
                <span className="text-xs text-gray-400">5 replies</span>
              </li>
              <li className="p-3 bg-white/5 border border-gray-700 rounded-md flex justify-between items-center">
                <span>"How to get first 100 users?"</span>
                <span className="text-xs text-gray-400">12 replies</span>
              </li>
              <li className="p-3 bg-white/5 border border-gray-700 rounded-md flex justify-between items-center">
                <span>"Struggling with work-life balance"</span>
                <span className="text-xs text-gray-400">8 replies</span>
              </li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default FounderCommunityTab;