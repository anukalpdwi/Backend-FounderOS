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
        <Button variant="destructive" className="w-full bg-red-600 hover:bg-red-700 text-white rounded-lg shadow-glow-red flex items-center justify-center gap-2">
          <Trash2 className="h-5 w-5" /> Clear All Data
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-2xl text-white p-6 max-w-lg">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-2xl font-bold">Are you absolutely sure?</AlertDialogTitle>
          <AlertDialogDescription className="text-gray-300 mt-2">
            This action cannot be undone. This will permanently delete all data from your Supabase tables and reset your application state.
            If in development mode, data will be re-seeded automatically.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15 hover:text-white">Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={handleClearData} className="bg-red-600 hover:bg-red-700 text-white">
            Delete All Data
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default ClearDataButton;