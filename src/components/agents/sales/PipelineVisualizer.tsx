import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart } from 'lucide-react';

const PipelineVisualizer: React.FC = () => {
  return (
    <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white h-[300px] flex flex-col items-center justify-center">
      <CardHeader>
        <CardTitle className="text-xl font-semibold text-center">Sales Pipeline</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center flex-1">
        <BarChart className="h-16 w-16 text-gray-500 mb-4" />
        <p className="text-gray-400 text-center">Funnel chart visualizer will appear here.</p>
        <p className="text-sm text-gray-500 mt-2">Click stages to filter leads.</p>
      </CardContent>
    </Card>
  );
};

export default PipelineVisualizer;