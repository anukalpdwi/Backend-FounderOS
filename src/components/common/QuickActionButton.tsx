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
  colorClass = 'text-primary', // Default to primary
  shadowClass = 'shadow-md', // Default to md shadow
}) => {
  const buttonClasses = cn(
    "w-full h-16 rounded-lg flex items-center justify-start gap-4 text-lg shadow-md transition-all duration-200",
    variant === 'default' || variant === null ? "bg-primary hover:bg-primary/90 text-primary-foreground" :
    "bg-secondary text-secondary-foreground hover:bg-secondary/80 border border-border", // Updated for secondary variant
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
        {description && <span className="text-sm text-muted-foreground">{description}</span>}
      </div>
      {!loading && <Plus className="ml-auto h-5 w-5 text-muted-foreground" />}
      {loading && <span className="ml-auto text-sm text-muted-foreground">Loading...</span>}
    </Button>
  );
};

export default QuickActionButton;