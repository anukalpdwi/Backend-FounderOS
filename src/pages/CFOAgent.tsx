import React from 'react';

const CFOAgent: React.FC = () => {
  return (
    <div className="min-h-full p-4">
      <h1 className="text-3xl font-bold text-white mb-6">CFO Agent</h1>
      <p className="text-gray-300">Oversee your company's financials.</p>
      <div className="mt-8 p-6 bg-white/10 backdrop-blur-lg rounded-xl border border-gray-700 text-center">
        <h2 className="text-xl font-semibold text-white mb-4">CFO Agent Dashboard</h2>
        <p className="text-gray-300">Financial overview, runway chart, and expense breakdown will appear here.</p>
      </div>
    </div>
  );
};

export default CFOAgent;