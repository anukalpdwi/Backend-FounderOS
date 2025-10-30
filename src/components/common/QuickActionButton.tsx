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
  // Removed shadowClass as it's no longer used with the new theme
}

const QuickActionButton: React.FC<QuickActionButtonProps> = ({
  icon: Icon,
  label,
  description,
  onClick,
  loading = false,
  variant = null,
  colorClass = 'text-primary', // Default to primary accent color
}) => {
  const buttonClasses = cn(
    "w-full h-16 rounded-lg flex items-center justify-start gap-4 text-lg shadow-sm transition-all duration-200", // Refined shadow
    variant === 'default' || variant === null ? "bg-primary hover:bg-primary/90 text-primary-foreground" :
    "bg-secondary hover:bg-secondary/80 text-secondary-foreground", // Using secondary for outline-like appearance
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
        {description && <span className="text-sm text-muted-foreground">{description}</span>} {/* Using muted-foreground */}
      </div>
      {!loading && <Plus className="ml-auto h-5 w-5 text-muted-foreground" />} {/* Using muted-foreground */}
      {loading && <span className="ml-auto text-sm text-muted-foreground">Loading...</span>} {/* Using muted-foreground */}
    </Button>
  );
};

export default QuickActionButton;