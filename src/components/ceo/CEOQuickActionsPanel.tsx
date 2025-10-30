import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CalendarPlus, DollarSign, Users, LayoutDashboard } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { showSuccess } from '@/utils/toast';

const CEOQuickActionsPanel: React.FC = () => {
  const navigate = useNavigate();

  const handleScheduleFocusTime = () => {
    showSuccess("Opening calendar to schedule focus time!");
    // In a real app, this would open a calendar modal or navigate to a calendar page
  };

  const handleReviewFinancials = () => {
    navigate('/cfoagent');
  };

  const handleCheckTeamProgress = () => {
    navigate('/'); // Navigate to the main dashboard activity feed
  };

  const handlePlanThisWeek = () => {
    showSuccess("Opening weekly planner!");
    // In a real app, this would open a weekly planner modal
  };

  return (
    <Card className="text-card-foreground h-full flex flex-col"> {/* Removed direct bg, border, shadow, text-white */}
      <CardHeader>
        <CardTitle className="text-xl font-semibold text-foreground">Quick Actions</CardTitle> {/* Updated text color */}
      </CardHeader>
      <CardContent className="flex-1 space-y-4">
        <Button
          className="w-full h-16 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg flex items-center justify-start gap-4 text-lg" // Using primary button
          onClick={handleScheduleFocusTime}
        >
          <CalendarPlus className="h-6 w-6" /> Schedule Focus Time
        </Button>
        <Button
          className="w-full h-16 bg-secondary hover:bg-secondary/80 text-secondary-foreground rounded-lg flex items-center justify-start gap-4 text-lg" // Using secondary button
          onClick={handleReviewFinancials}
        >
          <DollarSign className="h-6 w-6 text-fos-green" /> Review Financials
        </Button>
        <Button
          className="w-full h-16 bg-secondary hover:bg-secondary/80 text-secondary-foreground rounded-lg flex items-center justify-start gap-4 text-lg" // Using secondary button
          onClick={handleCheckTeamProgress}
        >
          <Users className="h-6 w-6 text-fos-yellow" /> Check Team Progress
        </Button>
        <Button
          className="w-full h-16 bg-secondary hover:bg-secondary/80 text-secondary-foreground rounded-lg flex items-center justify-start gap-4 text-lg" // Using secondary button
          onClick={handlePlanThisWeek}
        >
          <LayoutDashboard className="h-6 w-6 text-fos-purple" /> Plan This Week
        </Button>
      </CardContent>
    </Card>
  );
};

export default CEOQuickActionsPanel;