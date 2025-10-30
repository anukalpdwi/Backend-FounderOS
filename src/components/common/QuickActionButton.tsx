import React from 'react';
import { Button } from '@/components/ui/button';
import { LucideIcon, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface QuickActionButtonProps {
  icon: LucideIcon;
  label: string;
  description?: string;
  onClick: () => void;
  loading?: boolean;
  variant?: 'default' | 'outline' | 'secondary' | 'ghost' | 'link' | null | undefined;
  colorClass?: string; // Tailwind class for icon/text color, e.g., 'text-fos-blue'
  shadowClass?: string; // Tailwind class for shadow, e.g., 'shadow-glow-blue'
}

const QuickActionButton: React.FC<QuickActionButtonProps> = ({
  icon: Icon,
  label,
  description,
  onClick,
  loading = false,
  variant = null,
  colorClass = 'text-fos-blue',
  shadowClass = 'shadow-glow-blue',
}) => {
  const buttonClasses = cn(
    "w-full h-16 rounded-lg flex items-center justify-start gap-4 text-lg shadow-md transition-all duration-200",
    variant === 'default' || variant === null ? "bg-fos-blue hover:bg-blue-700 text-white" :
    "bg-white/5 border border-gray-600 text-white hover:bg-white/15",
    shadowClass && `hover:${shadowClass}`,
    loading && "opacity-70 cursor-not-allowed"
  );

  return (
    <Button
      className={buttonClasses}
      onClick={onClick}
      disabled={loading}
      variant={variant || 'default'} // Use default variant if none specified
    >
      <Icon className={cn("h-6 w-6", colorClass)} />
      <div className="flex flex-col items-start">
        <span className="font-semibold">{label}</span>
        {description && <span className="text-sm text-gray-400">{description}</span>}
      </div>
      {!loading && <Plus className="ml-auto h-5 w-5 text-gray-400" />}
      {loading && <span className="ml-auto text-sm">Loading...</span>}
    </Button>
  );
};

export default QuickActionButton;