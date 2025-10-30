import { create } from 'zustand'
import { Activity, Lead, Message, Metric } from '@/types';
import { mockActivities, mockLeads, mockMetrics } from '@/config/mockData';

interface AppState {
  // UI state
  sidebarOpen: boolean;
  chatOpen: boolean;
  currentAgent: string | null;
  
  // Data
  metrics: Metric[];
  leads: Lead[];
  activities: Activity[];
  chatMessages: Message[];
  
  // Actions
  setSidebarOpen: (open: boolean) => void;
  setChatOpen: (open: boolean) => void;
  setCurrentAgent: (agent: string) => void;
  updateMetrics: (metrics: Metric[]) => void;
  addActivity: (activity: Activity) => void;
  addChatMessage: (message: Message) => void;
  clearChatMessages: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  sidebarOpen: true,
  chatOpen: false,
  currentAgent: null,
  metrics: mockMetrics, // Initialize with mock data
  leads: mockLeads, // Initialize with mock data
  activities: mockActivities, // Initialize with mock data
  chatMessages: [],
  
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setChatOpen: (open) => set({ chatOpen: open }),
  setCurrentAgent: (agent) => set({ currentAgent: agent }),
  updateMetrics: (metrics) => set({ metrics }),
  addActivity: (activity) => set((state) => ({ 
    activities: [activity, ...state.activities] 
  })),
  addChatMessage: (message) => set((state) => ({
    chatMessages: [...state.chatMessages, message]
  })),
  clearChatMessages: () => set({ chatMessages: [] }),
}));