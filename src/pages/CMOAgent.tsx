import React from 'react';

const CMOAgent: React.FC = () => {
  return (
    <div className="min-h-full p-4">
      <h1 className="text-3xl font-bold text-white mb-6">CMO Agent</h1>
      <p className="text-gray-300">Plan and manage your content strategy.</p>
      <div className="mt-8 p-6 bg-white/10 backdrop-blur-lg rounded-xl border border-gray-700 text-center">
        <h2 className="text-xl font-semibold text-white mb-4">CMO Agent Dashboard</h2>
        <p className="text-gray-300">Content calendar, queue, and performance metrics will appear here.</p>
      </div>
    </div>
  );
};

export default CMOAgent;