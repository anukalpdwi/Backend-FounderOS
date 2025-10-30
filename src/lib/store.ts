import { create } from 'zustand'
import { Activity, Lead, Message, Metric } from '@/types';
import { mockActivities, mockLeads, mockMetrics } from '@/config/mockData';
import { supabase } from './supabase'; // Import supabase client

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
  addActivity: (activity: Activity) => Promise<void>;
  addChatMessage: (message: Message) => Promise<void>;
  clearChatMessages: () => Promise<void>;
  fetchInitialData: () => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  sidebarOpen: true,
  chatOpen: false,
  currentAgent: null,
  metrics: mockMetrics, // Initialize with mock data, will be updated by fetchInitialData
  leads: mockLeads, // Initialize with mock data, will be updated by fetchInitialData
  activities: mockActivities, // Initialize with mock data, will be updated by fetchInitialData
  chatMessages: [],
  
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setChatOpen: (open) => set({ chatOpen: open }),
  setCurrentAgent: (agent) => set({ currentAgent: agent }),
  updateMetrics: (metrics) => set({ metrics }),

  addActivity: async (activity) => {
    const { data, error } = await supabase
      .from('agent_activity')
      .insert({
        agent: activity.agent,
        action: activity.action,
        timestamp: activity.timestamp.toISOString(),
        status: activity.status,
        details: activity.details,
      })
      .select();

    if (error) {
      console.error("Supabase error adding activity:", error);
      // Optionally, handle error in UI
    } else if (data && data.length > 0) {
      set((state) => ({
        activities: [{ ...activity, id: data[0].id }, ...state.activities] // Add with Supabase ID
      }));
    }
  },

  addChatMessage: async (message) => {
    const { data, error } = await supabase
      .from('chat_messages')
      .insert({
        role: message.role,
        content: message.content,
        timestamp: message.timestamp.toISOString(),
        data: message.data,
      })
      .select();

    if (error) {
      console.error("Supabase error adding chat message:", error);
    } else if (data && data.length > 0) {
      set((state) => ({
        chatMessages: [...state.chatMessages, { ...message, id: data[0].id }] // Add with Supabase ID
      }));
    }
  },

  clearChatMessages: async () => {
    const { error } = await supabase
      .from('chat_messages')
      .delete()
      .neq('id', '0'); // Delete all messages (assuming '0' is not a valid ID)

    if (error) {
      console.error("Supabase error clearing chat messages:", error);
    } else {
      set({ chatMessages: [] });
    }
  },

  fetchInitialData: async () => {
    // Fetch Leads
    const { data: leadsData, error: leadsError } = await supabase
      .from('sales_leads')
      .select('*')
      .order('created_at', { ascending: false });
    if (leadsError) console.error("Error fetching leads:", leadsError);
    else set({ leads: leadsData.map(lead => ({ ...lead, created_at: new Date(lead.created_at) })) });

    // Fetch Activities
    const { data: activitiesData, error: activitiesError } = await supabase
      .from('agent_activity')
      .select('*')
      .order('timestamp', { ascending: false });
    if (activitiesError) console.error("Error fetching activities:", activitiesError);
    else set({ activities: activitiesData.map(activity => ({ ...activity, timestamp: new Date(activity.timestamp) })) });

    // Fetch Chat Messages
    const { data: chatMessagesData, error: chatMessagesError } = await supabase
      .from('chat_messages')
      .select('*')
      .order('timestamp', { ascending: true });
    if (chatMessagesError) console.error("Error fetching chat messages:", chatMessagesError);
    else set({ chatMessages: chatMessagesData.map(msg => ({ ...msg, timestamp: new Date(msg.timestamp) })) });

    // For other data like metrics, content, financials, job postings, etc.,
    // you would add similar fetch calls here. For now, they remain mock data.
  },
}));