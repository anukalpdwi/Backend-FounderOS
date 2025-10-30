import React from 'react';

const Settings: React.FC = () => {
  return (
    <div className="min-h-full p-4">
      <h1 className="text-3xl font-bold text-white mb-6">Settings</h1>
      <p className="text-gray-300">Manage your application settings here.</p>
      <div className="mt-8 p-6 bg-white/10 backdrop-blur-lg rounded-xl border border-gray-700 text-center">
        <h2 className="text-xl font-semibold text-white mb-4">Application Settings</h2>
        <p className="text-gray-300">User preferences, integrations, and more.</p>
      </div>
    </div>
  );
};

export default Settings;