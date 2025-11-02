import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CalendarPlus, DollarSign, Users, LayoutDashboard, Mail } from 'lucide-react'; // Added Mail icon
import { useNavigate } from 'react-router-dom';
import { showSuccess } from '@/utils/toast';

interface CEOQuickActionsPanelProps {
  onOpenWeeklyPlanner: () => void;
  onOpenFinancialDeepDive: () => void;
  onOpenCEOEmailComposer: () => void; // New prop for opening email composer
}

const CEOQuickActionsPanel: React.FC<CEOQuickActionsPanelProps> = ({
  onOpenWeeklyPlanner,
  onOpenFinancialDeepDive,
  onOpenCEOEmailComposer, // Destructure new prop
}) => {
  const navigate = useNavigate();

  const handleScheduleFocusTime = () => {
    onOpenWeeklyPlanner();
    showSuccess("Opening calendar to schedule focus time!");
  };

  const handleReviewFinancials = () => {
    onOpenFinancialDeepDive(); // Open the Financial Deep Dive modal
    // Optionally navigate to CFO Agent page if a full page view is preferred after modal
    // navigate('/cfoagent');
  };

  const handleCheckTeamProgress = () => {
    navigate('/'); // Navigate to the main dashboard activity feed
    showSuccess("Navigating to team activity overview!");
  };

  const handlePlanThisWeek = () => {
    onOpenWeeklyPlanner();
    showSuccess("Opening weekly planner!");
  };

  const handleComposeEmail = () => { // New handler for composing email
    onOpenCEOEmailComposer();
    showSuccess("Opening email composer!");
  };

  return (
    <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white h-full flex flex-col">
      <CardHeader>
        <CardTitle className="text-xl font-semibold">Quick Actions</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 space-y-4">
        <Button
          className="w-full h-16 bg-fos-blue hover:bg-blue-700 text-white rounded-lg shadow-glow-blue flex items-center justify-start gap-4 text-lg"
          onClick={handleScheduleFocusTime}
        >
          <CalendarPlus className="h-6 w-6" /> Schedule Focus Time
        </Button>
        <Button
          className="w-full h-16 bg-white/5 border border-gray-600 text-white hover:bg-white/15 rounded-lg flex items-center justify-start gap-4 text-lg"
          onClick={handleReviewFinancials}
        >
          <DollarSign className="h-6 w-6 text-fos-green" /> Review Financials
        </Button>
        <Button
          className="w-full h-16 bg-white/5 border border-gray-600 text-white hover:bg-white/15 rounded-lg flex items-center justify-start gap-4 text-lg"
          onClick={handleCheckTeamProgress}
        >
          <Users className="h-6 w-6 text-fos-yellow" /> Check Team Progress
        </Button>
        <Button
          className="w-full h-16 bg-white/5 border border-gray-600 text-white hover:bg-white/15 rounded-lg flex items-center justify-start gap-4 text-lg"
          onClick={handleComposeEmail} // New button
        >
          <Mail className="h-6 w-6 text-purple-500" /> Compose Email
        </Button>
      </CardContent>
    </Card>
  );
};

export default CEOQuickActionsPanel;