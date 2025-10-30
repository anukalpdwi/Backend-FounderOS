import React from 'react';
import { MadeWithDyad } from "@/components/made-with-dyad";

const Dashboard: React.FC = () => {
  return (
    <div className="min-h-full p-4">
      <h1 className="text-3xl font-bold text-white mb-6">Dashboard Overview</h1>
      <p className="text-gray-300">This is your main dashboard. Content will be added here soon!</p>
      {/* Placeholder for Metrics Bar, Agent Status Grid, etc. */}
      <div className="mt-8 p-6 bg-white/10 backdrop-blur-lg rounded-xl border border-gray-700 text-center">
        <h2 className="text-xl font-semibold text-white mb-4">Welcome to FounderOS!</h2>
        <p className="text-gray-300">Your AI-powered operating system for startups.</p>
        <p className="text-gray-400 mt-2">Start exploring the sidebar navigation.</p>
      </div>
      <MadeWithDyad />
    </div>
  );
};

export default Dashboard;