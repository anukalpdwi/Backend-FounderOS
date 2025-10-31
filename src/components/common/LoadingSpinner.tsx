"use client";

import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  text?: string;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ size = 'md', className, text }) => {
  let iconSizeClass = 'h-8 w-8';
  let textSizeClass = 'text-lg';

  switch (size) {
    case 'sm':
      iconSizeClass = 'h-5 w-5';
      textSizeClass = 'text-sm';
      break;
    case 'md':
      iconSizeClass = 'h-8 w-8';
      textSizeClass = 'text-lg';
      break;
    case 'lg':
      iconSizeClass = 'h-12 w-12';
      textSizeClass = 'text-xl';
      break;
    case 'xl':
      iconSizeClass = 'h-16 w-16';
      textSizeClass = 'text-2xl';
      break;
  }

  return (
    <div className={cn("flex flex-col items-center justify-center space-y-3 text-white", className)}>
      <Loader2 className={cn("animate-spin text-fos-blue", iconSizeClass)} />
      {text && <p className={cn("font-medium", textSizeClass)}>{text}</p>}
    </div>
  );
};

export default LoadingSpinner;