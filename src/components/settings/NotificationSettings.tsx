import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Mail, Bell, AlertTriangle } from 'lucide-react';
import { showSuccess, showError } from '@/utils/toast';

const NotificationSettings: React.FC = () => {
  const [emailNotifications, setEmailNotifications] = React.useState(true);
  const [inAppNotifications, setInAppNotifications] = React.useState(true);
  const [criticalAlerts, setCriticalAlerts] = React.useState(true);
  const [marketingEmails, setMarketingEmails] = React.useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Saving notification settings:', {
      emailNotifications,
      inAppNotifications,
      criticalAlerts,
      marketingEmails,
    });
    try {
      // In a real app, you'd make an API call here to save preferences
      showSuccess('Notification settings updated successfully!');
    } catch (error) {
      showError('Failed to update notification settings.');
      console.error('Save notification settings error:', error);
    }
  };

  return (
    <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white">
      <CardHeader>
        <CardTitle className="text-xl font-semibold">Notification Settings</CardTitle>
        <CardDescription className="text-gray-400">
          Manage how you receive alerts and updates from your AI agents.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSave} className="space-y-6">
          <div className="flex items-center justify-between">
            <Label htmlFor="email-notifications" className="flex items-center gap-2 text-gray-300">
              <Mail className="h-4 w-4" /> Email Notifications
            </Label>
            <Switch
              id="email-notifications"
              checked={emailNotifications}
              onCheckedChange={setEmailNotifications}
              className="data-[state=checked]:bg-fos-blue data-[state=unchecked]:bg-gray-600"
            />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="in-app-notifications" className="flex items-center gap-2 text-gray-300">
              <Bell className="h-4 w-4" /> In-App Notifications
            </Label>
            <Switch
              id="in-app-notifications"
              checked={inAppNotifications}
              onCheckedChange={setInAppNotifications}
              className="data-[state=checked]:bg-fos-blue data-[state=unchecked]:bg-gray-600"
            />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="critical-alerts" className="flex items-center gap-2 text-gray-300">
              <AlertTriangle className="h-4 w-4 text-fos-red" /> Critical System Alerts
            </Label>
            <Switch
              id="critical-alerts"
              checked={criticalAlerts}
              onCheckedChange={setCriticalAlerts}
              disabled // Critical alerts are usually non-disableable
              className="data-[state=checked]:bg-fos-red data-[state=unchecked]:bg-gray-600"
            />
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="marketing-emails"
              checked={marketingEmails}
              onCheckedChange={(checked: boolean) => setMarketingEmails(checked)}
              className="border-gray-600 data-[state=checked]:bg-fos-blue data-[state=checked]:text-white"
            />
            <Label htmlFor="marketing-emails" className="text-gray-300">
              Receive marketing and promotional emails
            </Label>
          </div>

          <Button type="submit" className="bg-fos-blue hover:bg-blue-700 text-white rounded-lg shadow-glow-blue">
            Save Notification Preferences
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default NotificationSettings;