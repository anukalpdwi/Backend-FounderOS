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
    <Card className="text-card-foreground"> {/* Removed direct bg, border, shadow, text-white */}
      <CardHeader>
        <CardTitle className="text-xl font-semibold text-foreground">General Settings</CardTitle> {/* Updated text color */}
        <CardDescription className="text-muted-foreground"> {/* Updated text color */}
          Update your personal information and preferences.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid gap-2">
            <Label htmlFor="name" className="text-foreground">Name</Label> {/* Updated text color */}
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="focus:border-primary focus:ring-1 focus:ring-primary" // Updated focus colors
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="email" className="text-foreground">Email</Label> {/* Updated text color */}
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="focus:border-primary focus:ring-1 focus:ring-primary" // Updated focus colors
            />
          </div>
          <Button type="submit" className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg"> {/* Using primary button */}
            Save Changes
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default SettingsForm;