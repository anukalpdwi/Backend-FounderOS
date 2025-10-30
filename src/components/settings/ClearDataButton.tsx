"use client";

import React from 'react';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Trash2 } from 'lucide-react';
import { showSuccess, showError, showLoading } from '@/utils/toast';
import { clearAllSupabaseData } from '@/lib/api';
import { useAppStore } from '@/lib/store';

const ClearDataButton: React.FC = () => {
  const clearAllState = useAppStore((state) => state.clearAllState);
  const fetchInitialData = useAppStore((state) => state.fetchInitialData);

  const handleClearData = async () => {
    const toastId = showLoading("Clearing all data...");
    try {
      await clearAllSupabaseData();
      clearAllState(); // Clear Zustand store state
      await fetchInitialData(); // Re-fetch initial data (which will re-seed if in dev)
      showSuccess("All data cleared and re-seeded successfully!", toastId);
    } catch (error) {
      showError("Failed to clear data. Please check console for details.", toastId);
      console.error("Error clearing data:", error);
    }
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="destructive" className="w-full rounded-lg flex items-center justify-center gap-2"> {/* Using destructive variant */}
          <Trash2 className="h-5 w-5" /> Clear All Data
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent className="bg-card border border-border rounded-xl shadow-lg text-card-foreground p-6 max-w-lg"> {/* Updated styling */}
        <AlertDialogHeader>
          <AlertDialogTitle className="text-2xl font-bold text-foreground">Are you absolutely sure?</AlertDialogTitle> {/* Updated text color */}
          <AlertDialogDescription className="text-muted-foreground mt-2"> {/* Updated text color */}
            This action cannot be undone. This will permanently delete all data from your Supabase tables and reset your application state.
            If in development mode, data will be re-seeded automatically.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="bg-secondary hover:bg-secondary/80 text-secondary-foreground">Cancel</AlertDialogCancel> {/* Using secondary button */}
          <AlertDialogAction onClick={handleClearData} className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"> {/* Using destructive button */}
            Delete All Data
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default ClearDataButton;