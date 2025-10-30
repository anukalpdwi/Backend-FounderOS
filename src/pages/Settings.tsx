import React from 'react';
import SettingsForm from '@/components/settings/SettingsForm';
import IntegrationsPanel from '@/components/settings/IntegrationsPanel';
import ClearDataButton from '@/components/settings/ClearDataButton'; // Import the new component

const Settings: React.FC = () => {
  return (
    <div className="min-h-full p-4">
      <h1 className="text-3xl font-bold text-foreground mb-6">Settings</h1> {/* Updated text color */}
      <p className="text-muted-foreground mb-8">Manage your application settings and integrations.</p> {/* Updated text color */}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SettingsForm />
        <IntegrationsPanel />
      </div>

      <div className="mt-8">
        <h2 className="text-2xl font-bold text-foreground mb-4">Developer Tools</h2> {/* Updated text color */}
        <div className="max-w-lg">
          <ClearDataButton />
        </div>
      </div>
    </div>
  );
};

export default Settings;