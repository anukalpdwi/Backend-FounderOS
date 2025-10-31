"use client";

import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ErrorDisplayProps {
  message?: string;
  onRetry?: () => void;
  className?: string;
}

const ErrorDisplay: React.FC<ErrorDisplayProps> = ({
  message = "An unexpected error occurred. Please try again.",
  onRetry,
  className,
}) => {
  return (
    <div className={cn("flex flex-col items-center justify-center p-8 text-center bg-white/5 border border-red-700 rounded-lg shadow-lg space-y-4", className)}>
      <AlertTriangle className="h-12 w-12 text-red-500" />
      <h2 className="text-xl font-bold text-red-400">Error!</h2>
      <p className="text-gray-300 max-w-md">{message}</p>
      {onRetry && (
        <Button
          onClick={onRetry}
          className="bg-red-600 hover:bg-red-700 text-white rounded-lg shadow-glow-red flex items-center gap-2"
        >
          <RefreshCw className="h-4 w-4" /> Retry
        </Button>
      )}
    </div>
  );
};

export default ErrorDisplay;