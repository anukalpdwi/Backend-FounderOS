import React from 'react';

const SalesAgent: React.FC = () => {
  return (
    <div className="min-h-full p-4">
      <h1 className="text-3xl font-bold text-white mb-6">Sales Agent</h1>
      <p className="text-gray-300">Manage your leads and sales pipeline here.</p>
      <div className="mt-8 p-6 bg-white/10 backdrop-blur-lg rounded-xl border border-gray-700 text-center">
        <h2 className="text-xl font-semibold text-white mb-4">Sales Agent Dashboard</h2>
        <p className="text-gray-300">Leads table, pipeline visualizer, and actions will appear here.</p>
      </div>
    </div>
  );
};

export default SalesAgent;