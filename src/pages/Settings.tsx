import React from 'react';
import SettingsForm from '@/components/settings/SettingsForm';
import IntegrationsPanel from '@/components/settings/IntegrationsPanel';

const Settings: React.FC = () => {
  return (
    <div className="min-h-full p-4">
      <h1 className="text-3xl font-bold text-white mb-6">Settings</h1>
      <p className="text-gray-300 mb-8">Manage your application settings and integrations.</p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SettingsForm />
        <IntegrationsPanel />
      </div>
    </div>
  );
};

export default Settings;