import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { CheckCircle, Plug, XCircle } from 'lucide-react';
import { showSuccess, showError } from '@/utils/toast';

interface Integration {
  id: string;
  name: string;
  status: 'connected' | 'disconnected' | 'error';
  description: string;
  icon: React.ElementType;
}

const mockIntegrations: Integration[] = [
  { id: 'slack', name: 'Slack', status: 'connected', description: 'Receive notifications and send commands.', icon: Plug },
  { id: 'google-analytics', name: 'Google Analytics', status: 'disconnected', description: 'Track website performance and user behavior.', icon: Plug },
  { id: 'stripe', name: 'Stripe', status: 'error', description: 'Manage payments and subscriptions.', icon: Plug },
  { id: 'hubspot', name: 'HubSpot', status: 'connected', description: 'Sync CRM data and automate marketing.', icon: Plug },
];

const IntegrationsPanel: React.FC = () => {
  const handleConnect = (integrationId: string) => {
    console.log(`Attempting to connect to ${integrationId}`);
    // Simulate API call
    try {
      showSuccess(`Successfully connected to ${integrationId}!`);
      // In a real app, you'd update the integration status in state/DB
    } catch (error) {
      showError(`Failed to connect to ${integrationId}.`);
    }
  };

  const handleDisconnect = (integrationId: string) => {
    console.log(`Attempting to disconnect from ${integrationId}`);
    // Simulate API call
    try {
      showSuccess(`Successfully disconnected from ${integrationId}.`);
      // In a real app, you'd update the integration status in state/DB
    } catch (error) {
      showError(`Failed to disconnect from ${integrationId}.`);
    }
  };

  return (
    <Card className="text-card-foreground"> {/* Removed direct bg, border, shadow, text-white */}
      <CardHeader>
        <CardTitle className="text-xl font-semibold text-foreground">Integrations</CardTitle> {/* Updated text color */}
        <CardDescription className="text-muted-foreground"> {/* Updated text color */}
          Connect with third-party services to extend functionality.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {mockIntegrations.map((integration) => {
          const IconComponent = integration.icon;
          const isConnected = integration.status === 'connected';
          const isError = integration.status === 'error';

          return (
            <div
              key={integration.id}
              className={cn(
                "flex items-center justify-between p-4 rounded-lg border",
                isConnected ? "border-fos-green/50 bg-fos-green/10" :
                isError ? "border-fos-red/50 bg-fos-red/10" :
                "border-border bg-muted" // Using new theme colors
              )}
            >
              <div className="flex items-center space-x-4">
                <IconComponent className={cn("h-6 w-6", isConnected ? "text-fos-green" : isError ? "text-fos-red" : "text-muted-foreground")} /> {/* Updated text color */}
                <div>
                  <p className="font-medium text-foreground">{integration.name}</p> {/* Updated text color */}
                  <p className="text-sm text-muted-foreground">{integration.description}</p> {/* Updated text color */}
                </div>
              </div>
              <div className="flex items-center space-x-2">
                {isConnected && (
                  <span className="flex items-center text-fos-green text-sm">
                    <CheckCircle className="h-4 w-4 mr-1" /> Connected
                  </span>
                )}
                {isError && (
                  <span className="flex items-center text-fos-red text-sm">
                    <XCircle className="h-4 w-4 mr-1" /> Error
                  </span>
                )}
                <Button
                  variant={isConnected ? "destructive" : "default"}
                  size="sm"
                  onClick={() => (isConnected ? handleDisconnect(integration.id) : handleConnect(integration.id))}
                  className={cn(
                    "rounded-md",
                    isConnected ? "bg-destructive hover:bg-destructive/90" : "bg-primary hover:bg-primary/90" // Using new theme colors
                  )}
                >
                  {isConnected ? 'Disconnect' : 'Connect'}
                </Button>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
};

export default IntegrationsPanel;