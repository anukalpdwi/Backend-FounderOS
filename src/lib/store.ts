import { create } from 'zustand'
import { Activity, Lead, Message, Metric, AgentStatus, Content, Financials, JobPosting, Application, CEOReport, Report, AgentActionCard, QuickStat } from '@/types';
import { supabase } from './supabase'; // Import supabase client
import { iconMap } from '@/config/iconMap'; // Import iconMap from new config file
import { mockActivities, mockAgentActionCards, mockQuickStats } from '@/config/mockData'; // Import mock data

interface AppState {
  // UI state
  sidebarOpen: boolean;
  chatOpen: boolean;
  currentAgent: string | null;
  isLoading: boolean; // New state
  hasError: boolean; // New state
  
  // Data
  metrics: Metric[];
  leads: Lead[];
  activities: Activity[];
  chatMessages: Message[];
  agentStatuses: AgentStatus[];
  content: Content[];
  financials: Financials[];
  jobPostings: JobPosting[];
  applications: Application[];
  ceoReports: CEOReport[];
  reports: Report[]; // New state for general reports
  agentActionCards: AgentActionCard[]; // New state for homepage agent cards
  quickStats: QuickStat[]; // New state for homepage quick stats
  
  // Actions
  setSidebarOpen: (open: boolean) => void;
  setChatOpen: (open: boolean) => void;
  setCurrentAgent: (agent: string) => void;
  updateMetrics: (metrics: Metric[]) => void;
  addActivity: (activity: Omit<Activity, 'id' | 'agentIcon' | 'agentColor'>) => Promise<void>; // Modified to omit icon/color
  addChatMessage: (message: Message) => Promise<void>;
  clearChatMessages: () => Promise<void>;
  addContent: (content: Omit<Content, 'id'>) => Promise<void>;
  addJobPosting: (jobPosting: Omit<JobPosting, 'id' | 'applications_count' | 'posted_date'>) => Promise<void>;
  addCEOReport: (report: Omit<CEOReport, 'id' | 'created_at'>) => Promise<void>;
  addReport: (report: Omit<Report, 'id' | 'created_at'>) => Promise<void>; // New action to add reports
  fetchInitialData: () => Promise<void>;
  clearAllState: () => void; // New action to clear all state
  startActivityRefresh: () => void; // New action to start activity refresh
}

let activityRefreshInterval: ReturnType<typeof setInterval> | null = null;

export const useAppStore = create<AppState>((set, get) => ({
  sidebarOpen: true,
  chatOpen: false,
  currentAgent: null,
  isLoading: true, // Default to true
  hasError: false, // Default to false
  metrics: [], // Initialize as empty, will be populated by fetchInitialData
  leads: [],
  activities: [],
  chatMessages: [],
  agentStatuses: [],
  content: [],
  financials: [],
  jobPostings: [],
  applications: [],
  ceoReports: [],
  reports: [], // Initialize new reports state
  agentActionCards: mockAgentActionCards, // Initialize with mock data
  quickStats: mockQuickStats, // Initialize with mock data
  
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setChatOpen: (open) => set({ chatOpen: open }),
  setCurrentAgent: (agent) => set({ currentAgent: agent }),
  updateMetrics: (metrics) => set({ metrics }),

  addActivity: async (activity) => {
    // Determine icon and color based on agent name for consistency
    const agentCard = mockAgentActionCards.find(card => card.agent === activity.agent);
    const agentIcon = agentCard?.icon || iconMap.Home; // Fallback icon
    const agentColor = agentCard?.gradient.split(' ')[0].replace('from-', 'bg-') || 'bg-gray-500'; // Extract base color from gradient

    const newActivity: Activity = {
      ...activity,
      id: Date.now().toString(),
      agentIcon,
      agentColor,
    };

    set((state) => ({
      activities: [newActivity, ...state.activities] // Add with a new local ID
    }));

    // Optional: If you want to persist activities to Supabase
    // const { data, error } = await supabase
    //   .from('agent_activity')
    //   .insert({
    //     agent: activity.agent,
    //     action: activity.action,
    //     timestamp: activity.timestamp.toISOString(),
    //     status: activity.status,
    //     details: activity.details,
    //   })
    //   .select();

    // if (error) {
    //   console.error("Supabase error adding activity:", error);
    // } else if (data && data.length > 0) {
    //   set((state) => ({
    //     activities: [{ ...activity, id: data[0].id }, ...state.activities] // Add with Supabase ID
    //   }));
    // }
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

  addContent: async (content) => {
    const { data, error } = await supabase
      .from('content_queue')
      .insert({
        ...content,
        scheduled_date: content.scheduled_date.toISOString(),
      })
      .select();

    if (error) {
      console.error("Supabase error adding content:", error);
      throw new Error(`Failed to add content: ${error.message}`);
    } else if (data && data.length > 0) {
      set((state) => ({
        content: [{ ...content, id: data[0].id, scheduled_date: new Date(data[0].scheduled_date) }, ...state.content]
      }));
    }
  },

  addJobPosting: async (jobPosting) => {
    const { data, error } = await supabase
      .from('job_postings')
      .insert({
        ...jobPosting,
        applications_count: 0, // New postings start with 0 applications
        posted_date: new Date().toISOString(),
      })
      .select();

    if (error) {
      console.error("Supabase error adding job posting:", error);
      throw new Error(`Failed to add job posting: ${error.message}`);
    } else if (data && data.length > 0) {
      set((state) => ({
        jobPostings: [{ ...jobPosting, id: data[0].id, applications_count: 0, posted_date: new Date(data[0].posted_date) }, ...state.jobPostings]
      }));
    }
  },

  addCEOReport: async (report) => {
    const { data, error } = await supabase
      .from('ceo_reports')
      .insert({
        ...report,
        created_at: new Date().toISOString(),
      })
      .select();

    if (error) {
      console.error("Supabase error adding CEO report:", error);
      throw new Error(`Failed to add CEO report: ${error.message}`);
    } else if (data && data.length > 0) {
      set((state) => ({
        ceoReports: [{ ...report, id: data[0].id, created_at: new Date(data[0].created_at) }, ...state.ceoReports]
      }));
    }
  },

  addReport: async (report) => {
    const { data, error } = await supabase
      .from('reports')
      .insert({
        ...report,
        created_at: new Date().toISOString(),
      })
      .select();

    if (error) {
      console.error("Supabase error adding report:", error);
      throw new Error(`Failed to add report: ${error.message}`);
    } else if (data && data.length > 0) {
      set((state) => ({
        reports: [{ ...report, id: data[0].id, created_at: new Date(data[0].created_at) }, ...state.reports]
      }));
    }
  },

  fetchInitialData: async () => {
    set({ isLoading: true, hasError: false }); // Start loading
    try {
      // Fetch Metrics
      const { data: metricsData, error: metricsError } = await supabase
        .from('metrics')
        .select('*')
        .order('updated_at', { ascending: false }); // Assuming we want the latest metrics
      if (metricsError) {
        console.error("Error fetching metrics:", metricsError);
        throw metricsError; // Re-throw to be caught by outer try/catch
      }
      set({ metrics: metricsData?.map(metric => ({
        ...metric,
        icon: iconMap[metric.icon_name] || iconMap.Home, // Map string name to LucideIcon component
        sparkline_data: metric.sparkline_data || [], // Ensure sparkline_data is an array
      })) || [] });

      // Fetch Leads
      const { data: leadsData, error: leadsError } = await supabase
        .from('sales_leads')
        .select('*')
        .order('created_at', { ascending: false });
      if (leadsError) {
        console.error("Error fetching leads:", leadsError);
        throw leadsError;
      }
      set({ leads: leadsData?.map(lead => ({ ...lead, created_at: new Date(lead.created_at) })) || [] });

      // Fetch Activities (now from mock data, or could be from Supabase if desired)
      // For now, we'll use mock data for the new homepage activity feed
      // If you want to persist activities, you'd fetch from 'agent_activity' table
      // const { data: activitiesData, error: activitiesError } = await supabase
      //   .from('agent_activity')
      //   .select('*')
      //   .order('timestamp', { ascending: false });
      // if (activitiesError) {
      //   console.error("Error fetching activities:", activitiesError);
      //   throw activitiesError;
      // }
      // set({ activities: activitiesData?.map(activity => ({ ...activity, timestamp: new Date(activity.timestamp) })) || [] });
      set({ activities: mockActivities }); // Use mock data for activities

      // Fetch Chat Messages
      const { data: chatMessagesData, error: chatMessagesError } = await supabase
        .from('chat_messages')
        .select('*')
        .order('timestamp', { ascending: true });
      if (chatMessagesError) {
        console.error("Error fetching chat messages:", chatMessagesError);
        throw chatMessagesError;
      }
      set({ chatMessages: chatMessagesData?.map(msg => ({ ...msg, timestamp: new Date(msg.timestamp) })) || [] });

      // Fetch Agent Statuses
      const { data: agentStatusesData, error: agentStatusesError } = await supabase
        .from('agent_statuses')
        .select('*');
      if (agentStatusesError) {
        console.error("Error fetching agent statuses:", agentStatusesError);
        throw agentStatusesError;
      }
      set({ agentStatuses: agentStatusesData?.map(status => ({
        ...status,
        icon: iconMap[status.icon_name] || iconMap.Home, // Map string name to LucideIcon component
        lastActionTime: status.last_action_time, // Keep as string for now
      })) || [] });

      // Fetch Content
      const { data: contentData, error: contentError } = await supabase
        .from('content_queue')
        .select('*')
        .order('scheduled_date', { ascending: false });
      if (contentError) {
        console.error("Error fetching content:", contentError);
        throw contentError;
      }
      set({ content: contentData?.map(item => ({ ...item, scheduled_date: new Date(item.scheduled_date) })) || [] });

      // Fetch Financials
      const { data: financialsData, error: financialsError } = await supabase
        .from('financials')
        .select('*')
        .order('created_at', { ascending: false });
      if (financialsError) {
        console.error("Error fetching financials:", financialsError);
        throw financialsError;
      }
      set({ financials: financialsData?.map(item => ({
        ...item,
        created_at: new Date(item.created_at),
        transactions: item.transactions.map(t => ({ ...t, date: new Date(t.date) }))
      })) || [] });

      // Fetch Job Postings
      const { data: jobPostingsData, error: jobPostingsError } = await supabase
        .from('job_postings')
        .select('*')
        .order('posted_date', { ascending: false });
      if (jobPostingsError) {
        console.error("Error fetching job postings:", jobPostingsError);
        throw jobPostingsError;
      }
      set({ jobPostings: jobPostingsData?.map(item => ({ ...item, posted_date: new Date(item.posted_date) })) || [] });

      // Fetch Applications
      const { data: applicationsData, error: applicationsError } = await supabase
        .from('applications')
        .select('*')
        .order('applied_date', { ascending: false });
      if (applicationsError) {
        console.error("Error fetching applications:", applicationsError);
        throw applicationsError;
      }
      set({ applications: applicationsData?.map(item => ({ ...item, applied_date: new Date(item.applied_date) })) || [] });

      // Fetch CEO Reports
      const { data: ceoReportsData, error: ceoReportsError } = await supabase
        .from('ceo_reports')
        .select('*')
        .order('created_at', { ascending: false });
      if (ceoReportsError) {
        console.error("Error fetching CEO reports:", ceoReportsError);
        throw ceoReportsError;
      }
      set({ ceoReports: ceoReportsData?.map(item => ({ ...item, created_at: new Date(item.created_at) })) || [] });

      // Fetch General Reports
      const { data: reportsData, error: reportsError } = await supabase
        .from('reports')
        .select('*')
        .order('created_at', { ascending: false });
      if (reportsError) {
        console.error("Error fetching general reports:", reportsError);
        throw reportsError;
      }
      set({ reports: reportsData?.map(item => ({ ...item, created_at: new Date(item.created_at) })) || [] });

    } catch (e) {
      console.error("Failed to fetch initial data:", e);
      set({ hasError: true });
    } finally {
      set({ isLoading: false }); // End loading
    }
  },

  clearAllState: () => {
    if (activityRefreshInterval) {
      clearInterval(activityRefreshInterval);
      activityRefreshInterval = null;
    }
    set({
      metrics: [],
      leads: [],
      activities: [],
      chatMessages: [],
      agentStatuses: [],
      content: [],
      financials: [],
      jobPostings: [],
      applications: [],
      ceoReports: [],
      reports: [],
      agentActionCards: mockAgentActionCards, // Reset to initial mock data
      quickStats: mockQuickStats, // Reset to initial mock data
      // Keep UI states as they might be needed for redirect or initial load
      // sidebarOpen: true,
      // chatOpen: false,
      // currentAgent: null,
      // isLoading: true,
      // hasError: false,
    });
  },

  startActivityRefresh: () => {
    if (activityRefreshInterval) {
      clearInterval(activityRefreshInterval);
    }
    activityRefreshInterval = setInterval(() => {
      const newActivity: Omit<Activity, 'id' | 'agentIcon' | 'agentColor'> = {
        agent: "Social Media Agent",
        action: "Posted a new update to Twitter",
        details: `AI-generated tweet about "Founder Productivity"`,
        timestamp: new Date(),
        status: 'success',
        actionType: 'post',
      };
      get().addActivity(newActivity);
    }, 30000); // Add a new activity every 30 seconds
  },
}));