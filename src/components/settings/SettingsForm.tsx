import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { showSuccess, showError } from '@/utils/toast';

const SettingsForm: React.FC = () => {
  const [name, setName] = React.useState('John Doe');
  const [email, setEmail] = React.useState('john.doe@example.com');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate API call to save settings
    console.log('Saving settings:', { name, email });
    try {
      // In a real app, you'd make an API call here
      showSuccess('Settings updated successfully!');
    } catch (error) {
      showError('Failed to update settings.');
      console.error('Save settings error:', error);
    }
  };

  return (
    <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white">
      <CardHeader>
        <CardTitle className="text-xl font-semibold">General Settings</CardTitle>
        <CardDescription className="text-gray-400">
          Update your personal information and preferences.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid gap-2">
            <Label htmlFor="name" className="text-gray-300">Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-white/5 border-gray-600 text-white placeholder:text-gray-400 focus:border-fos-blue focus:ring-1 focus:ring-fos-blue"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="email" className="text-gray-300">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-white/5 border-gray-600 text-white placeholder:text-gray-400 focus:border-fos-blue focus:ring-1 focus:ring-fos-blue"
            />
          </div>
          <Button type="submit" className="bg-fos-blue hover:bg-blue-700 text-white rounded-lg shadow-glow-blue">
            Save Changes
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default SettingsForm;