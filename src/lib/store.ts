import { create } from 'zustand'
import { Activity, Lead, Message, Metric, AgentStatus, Content, Financials, JobPosting, Application, CEOReport, Report, AgentActionCard, QuickStat, NewsItem, Priority, Goal, GeneratedLead, LeadCriteria, Campaign, CampaignType, CampaignStatus, ContentLibraryItem, ContentTemplate, CMOPerformanceMetric, TopPerformingPost, ContentStyle, ContentTone, ImageStyle, ColorScheme, HashtagOption, EmojiOption, CallToActionType, AudienceType, ChatMessage, UserMessage, AssistantMessage } from '@/types';
import { supabase } from './supabase'; // Import supabase client
import { iconMap } from '@/config/iconMap'; // Import iconMap from new config file
import { mockAgentActionCards, mockQuickStats, generateMockActivities, generateMockNews, generateMockPriorities, generateMockGoals } from '@/config/mockData'; // Import mock data generators
import { toast } from 'sonner'; // Import toast for real-time simulation
import { isToday, isThisWeek, isYesterday, subDays, isPast, addDays, addHours, subHours, formatDistanceToNow } from 'date-fns'; // Added addDays, addHours, subHours, formatDistanceToNow

interface AppState {
  // UI state
  sidebarOpen: boolean;
  chatOpen: boolean;
  isNotificationPanelOpen: boolean; // New state for notification panel
  currentAgent: string | null;
  isLoading: boolean; // New state
  hasError: boolean; // New state
  
  // Data
  metrics: { // Updated to object
    runway: number;
    mrr: number;
    tasksCompleted: number;
    growthScore: number;
  };
  leads: Lead[];
  activities: Activity[];
  chatMessages: ChatMessage[]; // Updated to ChatMessage[]
  agentStatuses: AgentStatus[];
  content: Content[];
  financials: Financials[];
  jobPostings: JobPosting[];
  applications: Application[];
  ceoReports: CEOReport[];
  reports: Report[]; // New state for general reports
  agentActionCards: AgentActionCard[]; // New state for homepage agent cards
  quickStats: QuickStat[]; // New state for homepage quick stats
  news: NewsItem[]; // New state
  savedNews: NewsItem[]; // New state
  priorities: Priority[]; // New state
  goals: Goal[]; // New state
  notifications: { // New state for notifications
    id: string;
    title: string;
    message: string;
    type: 'info' | 'success' | 'warning' | 'error';
    read: boolean;
    timestamp: Date;
  }[];

  // NEW: Sales Agent specific state
  salesWizardStep: number; // 0: CTA, 1: Form, 2: Loading, 3: Preview, 4: What Next?, 5: Campaign Setup, 6: Campaign Running, 7: Campaign Complete
  generatedLeads: GeneratedLead[];
  activeSalesCampaigns: Campaign[];
  salesCampaignHistory: Campaign[];
  salesAgentStatus: { status: 'active' | 'idle' | 'running_campaign'; lastAction: string; lastActionTime: Date; };

  // NEW: CFO Agent specific state
  cfoWizardStep: number; // 0: CTA, 1: Form, 2: Loading, 3: Preview
  generatedReport: Report | null;
  cfoAgentStatus: { status: 'active' | 'idle' | 'generating_report'; lastAction: string; lastActionTime: Date; }; // New state for CFO Agent status

  // NEW: CMO Agent specific state
  cmoWizardStep: number; // 0: CTA, 1: Content Type Selection, 2: Form, 3: Loading, 4: Preview & Edit, 5: Scheduling, 6A: Posting Progress, 6B: Scheduled Success
  generatedContent: Content | null;
  cmoContentLibrary: ContentLibraryItem[]; // For Published, Scheduled, Drafts
  cmoContentTemplates: ContentTemplate[]; // For Templates
  cmoPerformanceInsights: {
    topPerformingPost: TopPerformingPost | null;
    bestPlatform: { name: string; engagementMultiplier: number } | null;
    bestTimeToPost: string | null;
    suggestedTopics: string[];
  };
  cmoAgentStatus: { status: 'active' | 'idle' | 'generating_content' | 'posting_content'; lastAction: string; lastActionTime: Date; };
  cmoContentIdeas: string[]; // New state for content ideas

  // NEW: HR Agent specific state
  hrWizardStep: number; // 0: CTA, 1: Form, 2: Loading, 3: Preview
  postedJobDetails: JobPosting | null;
  hrAgentStatus: { status: 'active' | 'idle' | 'posting_job'; lastAction: string; lastActionTime: Date; }; // New state for HR Agent status

  // NEW: CEO Agent specific state
  ceoWizardStep: number; // 0: CTA, 1: Form, 2: Loading, 3: Preview
  generatedCEOReport: CEOReport | null;
  ceoAgentStatus: { status: 'active' | 'idle' | 'generating_report'; lastAction: string; lastActionTime: Date; }; // New state for CEO Agent status
  
  // NEW: Chat Voice Settings
  isVoiceOutputEnabled: boolean;
  voiceSpeed: number; // 0.1 to 10, default 1
  selectedVoice: string | null; // voiceURI of the selected voice
  
  // Actions
  setSidebarOpen: (open: boolean) => void;
  setChatOpen: (open: boolean) => void;
  setNotificationPanelOpen: (open: boolean) => void; // New action
  setCurrentAgent: (agent: string) => void;
  updateMetrics: (newMetrics: Partial<AppState['metrics']>) => void; // Modified to update partial metrics object
  addActivity: (activity: Activity) => Promise<void>; // Changed signature
  filterActivities: (filter: string) => Activity[]; // New action
  addChatMessage: (message: ChatMessage, isUpdate?: boolean) => Promise<void>; // Updated signature
  clearChatMessages: () => Promise<void>;
  addContent: (content: Content) => void; // Now expects full Content object
  addJobPosting: (jobPosting: JobPosting) => void; // Now expects full JobPosting object
  addCEOReport: (report: CEOReport) => void; // Now expects full CEOReport object
  addReport: (report: Report) => void; // Now expects full Report object
  fetchInitialData: () => Promise<void>;
  clearAllState: () => void; // New action to clear all state
  startActivityRefresh: () => void; // New action to start activity refresh

  // News actions
  fetchNews: () => Promise<void>; // New action
  saveNews: (newsId: string) => void; // New action

  // Priorities actions
  dismissPriority: (id: string) => void; // New action

  // Goals actions
  addGoal: (goal: Omit<Goal, 'id' | 'current' | 'status'>) => void; // New action, simplified for adding
  updateGoalProgress: (id: string, current: number, status?: Goal['status']) => void; // New action

  // NEW: Sales Agent specific actions
  setSalesWizardStep: (step: number) => void;
  setGeneratedLeads: (leads: GeneratedLead[]) => void;
  addSalesCampaign: (campaign: Campaign) => void;
  updateSalesCampaign: (campaignId: string, updates: Partial<Campaign>) => void;
  addSalesCampaignActivity: (campaignId: string, activity: Activity) => void;
  updateSalesAgentStatus: (status: AppState['salesAgentStatus']['status'], lastAction: string) => void;

  // NEW: CFO Agent specific actions
  setCfoWizardStep: (step: number) => void;
  setGeneratedReport: (report: Report | null) => void;
  updateCFOAgentStatus: (status: AppState['cfoAgentStatus']['status'], lastAction: string) => void; // New action for CFO Agent status

  // NEW: CMO Agent specific actions
  setCmoWizardStep: (step: number) => void;
  setGeneratedContent: (content: Content | null) => void;
  addContentToLibrary: (content: ContentLibraryItem) => void;
  updateContentInLibrary: (contentId: string, updates: Partial<ContentLibraryItem>) => void;
  deleteContentFromLibrary: (contentId: string) => void;
  addContentTemplate: (template: ContentTemplate) => void;
  deleteContentTemplate: (templateId: string) => void; // New action
  updateCMOAgentStatus: (status: AppState['cmoAgentStatus']['status'], lastAction: string) => void;
  addContentIdea: (idea: string) => void; // New action

  // NEW: HR Agent specific actions
  setHrWizardStep: (step: number) => void;
  setPostedJobDetails: (jobPosting: JobPosting | null) => void;
  updateHRAgentStatus: (status: AppState['hrAgentStatus']['status'], lastAction: string) => void; // New action for HR Agent status

  // NEW: CEO Agent specific actions
  setCeoWizardStep: (step: number) => void;
  setGeneratedCEOReport: (report: CEOReport | null) => void;
  updateCEOAgentStatus: (status: AppState['ceoAgentStatus']['status'], lastAction: string) => void; // New action for CEO Agent status
  
  // NEW: Chat Voice Settings
  isVoiceOutputEnabled: boolean;
  voiceSpeed: number; // 0.1 to 10, default 1
  selectedVoice: string | null; // voiceURI of the selected voice
  
  // Actions
  setVoiceOutputEnabled: (enabled: boolean) => void;
  setVoiceSpeed: (speed: number) => void;
  setSelectedVoice: (voiceURI: string | null) => void;

  // Notification actions
  addNotification: (notification: Omit<AppState['notifications'][0], 'id' | 'read' | 'timestamp'>) => void;
  markNotificationAsRead: (id: string) => void;
  clearAllNotifications: () => void;
}

let activityRefreshInterval: ReturnType<typeof setInterval> | null = null;

export const useAppStore = create<AppState>((set, get) => ({
  sidebarOpen: true,
  chatOpen: false,
  isNotificationPanelOpen: false, // Initialize new state
  currentAgent: null,
  isLoading: true, // Default to true
  hasError: false, // Default to false
  
  metrics: { // Initialize as object
    runway: 8.5,
    mrr: 12450,
    tasksCompleted: 142,
    growthScore: 78,
  },
  leads: [],
  activities: [],
  chatMessages: [], // Updated to ChatMessage[]
  agentStatuses: [],
  content: [],
  financials: [],
  jobPostings: [],
  applications: [],
  ceoReports: [],
  reports: [], // Initialize new reports state
  agentActionCards: [], // Will be populated from fetchedAgentStatuses
  quickStats: mockQuickStats, // Initialize with mock data
  news: [], // Initialize new news state
  savedNews: [], // Initialize new savedNews state
  priorities: [], // Initialize new priorities state
  goals: [], // Initialize new goals state
  notifications: [ // Initialize notifications with mock data
    {
      id: 'notif-1',
      title: 'New Leads Generated!',
      message: 'Your Sales Agent found 20 new prospects in the SaaS industry.',
      type: 'success',
      read: false,
      timestamp: new Date(Date.now() - 1000 * 60 * 5), // 5 minutes ago
    },
    {
      id: 'notif-2',
      title: 'CMO Campaign Scheduled',
      message: 'Social media campaign "Winter Launch" is scheduled for tomorrow.',
      type: 'info',
      read: false,
      timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
    },
    {
      id: 'notif-3',
      title: 'CFO Report Failed',
      message: 'Financial report generation encountered an error. Please check the CFO Agent dashboard.',
      type: 'error',
      read: true,
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
    },
  ],

  // NEW: Sales Agent specific state initialization
  salesWizardStep: 0,
  generatedLeads: [],
  activeSalesCampaigns: [],
  salesCampaignHistory: [],
  salesAgentStatus: { status: 'idle', lastAction: 'Awaiting instructions', lastActionTime: new Date() },

  // NEW: CFO Agent specific state initialization
  cfoWizardStep: 0,
  generatedReport: null,
  cfoAgentStatus: { status: 'idle', lastAction: 'Awaiting instructions', lastActionTime: new Date() }, // Initialize CFO Agent status

  // NEW: CMO Agent specific state initialization
  cmoWizardStep: 0,
  generatedContent: null,
  cmoContentLibrary: [], // Initialize as empty, will be fetched from Supabase
  cmoContentTemplates: [
    {
      id: 'tpl-1',
      name: 'Product Launch Announcement',
      usedCount: 3,
      criteria: {
        topic: 'New Product Launch',
        contentType: 'social',
        tone: 'Promotional',
        platforms: ['LinkedIn'],
        contentStyle: 'Promotional',
        hashtagOption: 'Auto-generate',
        emojiOption: 'Liberal',
        callToAction: 'Visit Link',
      },
      createdAt: subDays(new Date(), 30),
    },
    {
      id: 'tpl-2',
      name: 'Weekly Tip Thread',
      usedCount: 5,
      criteria: {
        topic: 'Productivity Tips',
        contentType: 'twitter_thread',
        tone: 'Educational',
        platforms: ['Twitter'],
        contentStyle: 'Educational',
        hashtagOption: 'Auto-generate',
        emojiOption: 'Moderate',
        callToAction: 'Comment',
      },
      createdAt: subDays(new Date(), 60),
    },
    {
      id: 'tpl-3',
      name: 'Blog Post Outline',
      usedCount: 2,
      criteria: {
        topic: 'AI in Business',
        contentType: 'blog',
        tone: 'Informative',
        platforms: ['Website'],
        contentStyle: 'Educational',
        hashtagOption: 'None',
        emojiOption: 'None',
        callToAction: 'None',
      },
      createdAt: subDays(new Date(), 45),
    },
  ],
  cmoPerformanceInsights: { // Initialized with nulls, will be calculated
    topPerformingPost: null,
    bestPlatform: null,
    bestTimeToPost: null,
    suggestedTopics: [],
  },
  cmoAgentStatus: { status: 'idle', lastAction: 'Awaiting instructions', lastActionTime: new Date() },
  cmoContentIdeas: [], // Initialize new state

  // NEW: HR Agent specific state initialization
  hrWizardStep: 0,
  postedJobDetails: null,
  hrAgentStatus: { status: 'idle', lastAction: 'Awaiting instructions', lastActionTime: new Date() }, // Initialize HR Agent status

  // NEW: CEO Agent specific state initialization
  ceoWizardStep: 0,
  generatedCEOReport: null,
  ceoAgentStatus: { status: 'idle', lastAction: 'Awaiting instructions', lastActionTime: new Date() }, // Initialize CEO Agent status

  // NEW: Chat Voice Settings
  isVoiceOutputEnabled: true, // Default to true
  voiceSpeed: 1.0, // Default speed
  selectedVoice: null, // Default to browser's default voice
  
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setChatOpen: (open) => set({ chatOpen: open }),
  setNotificationPanelOpen: (open) => set({ isNotificationPanelOpen: open }), // New action
  setCurrentAgent: (agent) => set({ currentAgent: agent }),
  updateMetrics: (newMetrics) => set((state) => ({
    metrics: { ...state.metrics, ...newMetrics }
  })),

  addActivity: async (activity) => {
    set((state) => ({
      activities: [activity, ...state.activities] // Add directly
    }));
    toast.success(`${activity.agent} completed: ${activity.action}`);

    // Also add a notification for this activity
    get().addNotification({
      title: `${activity.agent} Update`,
      message: activity.action,
      type: activity.status === 'success' ? 'success' : activity.status === 'failed' ? 'error' : 'info',
    });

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

  filterActivities: (filter) => {
    const activities = get().activities;
    const now = new Date();
    switch (filter) {
      case 'today': return activities.filter(a => isToday(a.timestamp));
      case 'yesterday': return activities.filter(a => isYesterday(a.timestamp));
      case 'this_week': return activities.filter(a => isThisWeek(a.timestamp, { weekStartsOn: 1 }));
      case 'earlier': return activities.filter(a => isPast(a.timestamp, { refDate: subDays(now, 7) }));
      default: return activities;
    }
  },

  addChatMessage: async (message, isUpdate = false) => {
    if (isUpdate) {
      set((state) => ({
        chatMessages: state.chatMessages.map(msg => msg.id === message.id ? message : msg)
      }));
    } else {
      const { data, error } = await supabase
        .from('chat_messages')
        .insert({
          role: message.role,
          content: message.content,
          timestamp: message.timestamp.toISOString(),
          data: (message as AssistantMessage).data, // Cast to AssistantMessage to access data
        })
        .select();

      if (error) {
        console.error("Supabase error adding chat message:", error);
      } else if (data && data.length > 0) {
        set((state) => ({
          chatMessages: [...state.chatMessages, { ...message, id: data[0].id }] // Add with Supabase ID
        }));
      }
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

  addContent: (content) => {
    set((state) => ({
      content: [content, ...state.content]
    }));
  },

  addJobPosting: (jobPosting) => {
    set((state) => ({
      jobPostings: [jobPosting, ...state.jobPostings]
    }));
  },

  addCEOReport: (report) => {
    set((state) => ({
      ceoReports: [report, ...state.ceoReports]
    }));
  },

  addReport: (report) => {
    set((state) => ({
      reports: [report, ...state.reports]
    }));
  },

  fetchNews: async () => {
    // In a real app, fetch from Supabase or an external API
    const mockNewsData = generateMockNews(7); // Generate exactly 7 mock news items
    set({ news: mockNewsData, savedNews: mockNewsData.filter(n => n.isSaved) });
  },

  saveNews: (newsId) => {
    set((state) => {
      const newsItem = state.news.find(n => n.id === newsId);
      if (newsItem) {
        const updatedNews = state.news.map(n => n.id === newsId ? { ...n, isSaved: !n.isSaved } : n);
        const updatedSavedNews = updatedNews.filter(n => n.isSaved);
        toast.info(newsItem.isSaved ? `Removed "${newsItem.title}" from saved.` : `Saved "${newsItem.title}"!`);
        return { news: updatedNews, savedNews: updatedSavedNews };
      }
      return state;
    });
  },

  dismissPriority: (id) => {
    set((state) => ({
      priorities: state.priorities.map(p => p.id === id ? { ...p, isDismissed: true } : p)
    }));
    toast.info("Priority dismissed!");
  },

  addGoal: (newGoal) => {
    const goalWithDefaults: Goal = {
      ...newGoal,
      id: `goal-${Date.now()}`,
      current: 0,
      status: 'on_track', // Default status
    };
    set((state) => ({
      goals: [...state.goals, goalWithDefaults]
    }));
  },

  updateGoalProgress: (id, current, status) => {
    set((state) => ({
      goals: state.goals.map(goal =>
        goal.id === id
          ? {
              ...goal,
              current,
              status: status || (current >= goal.target ? 'on_track' : (current / goal.target > 0.7 ? 'at_risk' : 'behind')),
            }
          : goal
      )
    }));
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
      // Update metrics object in store
      if (metricsData && metricsData.length > 0) {
        const newMetrics = { ...get().metrics }; // Start with current state
        metricsData.forEach(metric => {
          if (metric.label === "Runway") {
            newMetrics.runway = parseFloat(String(metric.value).replace(' months', ''));
          } else if (metric.label === "MRR") {
            newMetrics.mrr = parseFloat(String(metric.value).replace('$', '').replace(/,/g, ''));
          }
          // Assuming 'Team Productivity' and 'Growth Score' are also in the metrics table
          else if (metric.label === "Team Productivity") {
            newMetrics.tasksCompleted = parseInt(String(metric.value).replace(' tasks completed', ''));
          }
          else if (metric.label === "Growth Score") {
            newMetrics.growthScore = parseInt(String(metric.value).replace('/100', ''));
          }
        });
        set({ metrics: newMetrics });
      }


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

      // Fetch Agent Activity
      const { data: agentActivityData, error: agentActivityError } = await supabase
        .from('agent_activity')
        .select('*')
        .order('timestamp', { ascending: false });
      if (agentActivityError) {
        console.error("Error fetching agent activity:", agentActivityError);
        throw agentActivityError;
      }
      const fetchedActivities: Activity[] = agentActivityData?.map(activity => ({
        ...activity,
        timestamp: new Date(activity.timestamp),
        agentIcon: iconMap[activity.agent.replace(' Agent', '')] || iconMap.Home, // Map agent name to icon
        agentColor: (activity.agent === 'CEO Agent' ? 'bg-green-500' :
                     activity.agent === 'Sales Agent' ? 'bg-blue-500' :
                     activity.agent === 'CMO Agent' ? 'bg-purple-500' :
                     activity.agent === 'CFO Agent' ? 'bg-teal-500' :
                     activity.agent === 'HR Agent' ? 'bg-orange-500' : 'bg-gray-500'),
        actionType: 'other', // Default, can be refined
      })) || [];
      set({ activities: fetchedActivities });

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
      console.log('DEBUG: Fetched agentStatusesData length:', agentStatusesData?.length); // Add this log
      const fetchedAgentStatuses = agentStatusesData?.map(status => {
        const parsedDate = status.last_action_time ? new Date(status.last_action_time) : new Date();
        const lastActionTime = isNaN(parsedDate.getTime()) ? new Date() : parsedDate; // Fallback to new Date() if parsing fails
        return {
          ...status,
          id: status.id, // Ensure id is passed through
          icon: iconMap[status.icon_name] || iconMap.Home, // Map string name to LucideIcon component
          lastActionTime: lastActionTime, // Ensure it's a valid Date object
        };
      }) || [];
      console.log('DEBUG: Processed fetchedAgentStatuses length:', fetchedAgentStatuses.length); // Add this log

      // Dynamically generate agentActionCards based on fetched agentStatuses and activities
      // First, deduplicate the agent statuses by name
      const uniqueAgentStatuses = Array.from(
        new Map(fetchedAgentStatuses.map(status => [status.name, status])).values()
      );

      const dynamicAgentActionCards: AgentActionCard[] = uniqueAgentStatuses.map(status => {
        let title = "";
        let description = "";
        let buttonText = "";
        let path = "";
        let gradient = "";
        const id = `agent-${status.name.toLowerCase().replace(/\s+/g, '-')}`; // Generate a unique ID based on name

        switch (status.name) {
          case "CEO Agent":
            title = "Manage My Schedule";
            description = "Book meetings, set reminders, organize calendar";
            buttonText = "Schedule Something";
            path = "/ceoagent";
            gradient = "from-green-500 to-green-700";
            break;
          case "Sales Agent":
            title = "Get Me New Leads";
            description = "Find prospects, send emails, make AI calls";
            buttonText = "Generate Leads";
            path = "/salesagent";
            gradient = "from-blue-500 to-blue-700";
            break;
          case "CMO Agent":
            title = "Build My Social Presence";
            description = "Create posts, generate images, publish automatically";
            buttonText = "Create Content";
            path = "/cmoagent";
            gradient = "from-purple-500 to-purple-700";
            break;
          case "CFO Agent":
            title = "Track My Money";
            description = "Monitor expenses, send invoices, watch runway";
            buttonText = "Check Finances";
            path = "/cfoagent";
            gradient = "from-teal-500 to-teal-700";
            break;
          case "HR Agent":
            title = "Help Me Hire";
            description = "Post jobs, screen resumes, find candidates";
            buttonText = "Post a Job";
            path = "/hragent";
            gradient = "from-orange-500 to-orange-700";
            break;
          default:
            title = "Manage Tasks";
            description = "Automate various business operations";
            buttonText = "View Agent";
            path = "/";
            gradient = "from-gray-500 to-gray-700";
        }

        return {
          id, // Use our generated ID
          agent: status.name,
          icon: status.icon,
          gradient: gradient,
          title: title,
          description: description,
          lastActivity: fetchedActivities.find(activity => activity.agent === status.name)?.action || status.last_action,
          lastActivityTime: fetchedActivities.find(activity => activity.agent === status.name)?.timestamp || status.lastActionTime, // Use the already parsed and validated date
          buttonText: buttonText,
          path: path,
        };
      });
      console.log('DEBUG: Generated dynamicAgentActionCards length:', dynamicAgentActionCards.length);
      
      // Only set the cards if we don't already have any
      set(state => ({
        agentActionCards: state.agentActionCards.length === 0 ? dynamicAgentActionCards : state.agentActionCards
      }));


      // Fetch Content and populate cmoContentLibrary
      const { data: contentData, error: contentError } = await supabase
        .from('content_queue')
        .select('*')
        .order('scheduled_date', { ascending: false });
      if (contentError) {
        console.error("Error fetching content:", contentError);
        throw contentError;
      }
      const fetchedContentLibrary = contentData?.map(item => ({ ...item, scheduled_date: new Date(item.scheduled_date) })) || [];
      set({
        content: fetchedContentLibrary,
        cmoContentLibrary: fetchedContentLibrary,
      });

      // Calculate CMO Performance Insights
      const publishedContent = fetchedContentLibrary.filter(c => c.status === 'published' && c.performance_metrics.engagement !== undefined);

      let topPerformingPost: TopPerformingPost | null = null;
      if (publishedContent.length > 0) {
        const sortedByEngagement = [...publishedContent].sort((a, b) => (b.performance_metrics.engagement || 0) - (a.performance_metrics.engagement || 0));
        const topPost = sortedByEngagement[0];
        topPerformingPost = {
          id: topPost.id,
          title: topPost.title,
          platform: topPost.platform,
          timeAgo: formatDistanceToNow(topPost.scheduled_date!, { addSuffix: true }),
          impressions: (topPost.performance_metrics.views || 0).toLocaleString(),
          engagement: `${((topPost.performance_metrics.engagement || 0) * 100).toFixed(1)}%`,
          thumbnailUrl: topPost.generatedImageUrl,
        };
      }

      const platformEngagement: { [key: string]: { totalEngagement: number; count: number } } = {};
      publishedContent.forEach(item => {
        const platforms = item.platforms && item.platforms.length > 0 ? item.platforms : [item.platform];
        platforms.forEach(platform => {
          if (!platformEngagement[platform]) {
            platformEngagement[platform] = { totalEngagement: 0, count: 0 };
          }
          platformEngagement[platform].totalEngagement += item.performance_metrics.engagement || 0;
          platformEngagement[platform].count += 1;
        });
      });

      let bestPlatform: { name: string; engagementMultiplier: number } | null = null;
      let maxAvgEngagement = 0;
      let overallAvgEngagement = 0;
      const totalPublishedEngagement = publishedContent.reduce((sum, item) => sum + (item.performance_metrics.engagement || 0), 0);
      if (publishedContent.length > 0) {
        overallAvgEngagement = totalPublishedEngagement / publishedContent.length;
      }

      for (const platform in platformEngagement) {
        const avgEngagement = platformEngagement[platform].totalEngagement / platformEngagement[platform].count;
        if (avgEngagement > maxAvgEngagement) {
          maxAvgEngagement = avgEngagement;
          bestPlatform = {
            name: platform,
            engagementMultiplier: overallAvgEngagement > 0 ? parseFloat((avgEngagement / overallAvgEngagement).toFixed(1)) : 1,
          };
        }
      }

      const suggestedTopics = fetchedContentLibrary
        .filter(c => c.status === 'published')
        .sort((a, b) => b.scheduled_date!.getTime() - a.scheduled_date!.getTime())
        .slice(0, 5)
        .map(c => c.title);

      set({
        cmoPerformanceInsights: {
          topPerformingPost,
          bestPlatform,
          bestTimeToPost: "Tuesday at 10 AM", // Keep as default for now, requires more complex data
          suggestedTopics: suggestedTopics,
        }
      });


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

      // Initialize News, Priorities, Goals with mock data
      set({
        news: generateMockNews(7), // Generate exactly 7 news items
        savedNews: generateMockNews(7).filter(n => n.isSaved), // Filter saved news from generated
        priorities: generateMockPriorities(5),
        goals: generateMockGoals(4),
        // notifications are initialized above with mock data
      });

      // After fetching all other data, try to set a default voice
      if (window.speechSynthesis) {
        const populateDefaultVoice = () => {
          const voices = window.speechSynthesis.getVoices();
          const defaultEnglishVoice = voices.find(v => v.lang.startsWith('en'));
          if (defaultEnglishVoice) {
            set({ selectedVoice: defaultEnglishVoice.voiceURI });
          }
        };

        // If voices are already loaded, populate immediately
        if (window.speechSynthesis.getVoices().length > 0) {
          populateDefaultVoice();
        } else {
          // Otherwise, wait for them to load
          window.speechSynthesis.onvoiceschanged = populateDefaultVoice;
        }
      }

      // --- Calculate Dynamic Quick Stats ---
      const currentLeads = get().leads;
      const currentContentLibrary = get().cmoContentLibrary;
      const currentApplications = get().applications;
      const currentJobPostings = get().jobPostings;
      const currentActivities = get().activities;
      const currentFinancials = get().financials;
      const currentActiveSalesCampaigns = get().activeSalesCampaigns; // Assuming this is populated elsewhere or mocked

      const leadsThisWeek = currentLeads.filter(lead => isThisWeek(lead.created_at, { weekStartsOn: 1 })).length;
      const postsScheduled = currentContentLibrary.filter(content => content.status === 'scheduled' && content.scheduled_date && isThisWeek(content.scheduled_date, { weekStartsOn: 1 })).length;
      const openApplications = currentApplications.filter(app => app.status === 'new').length;
      const meetingsToday = currentActivities.filter(activity => activity.actionType === 'meeting' && isToday(activity.timestamp)).length;
      
      // For "Active Campaigns" and "Unpaid Invoices", using mock/placeholder for now
      const activeCampaignsCount = currentActiveSalesCampaigns.length;
      const unpaidInvoicesCount = 5; // Placeholder, needs proper financial transaction status

      const dynamicQuickStats: QuickStat[] = [
        { label: "Active Campaigns", value: activeCampaignsCount, icon: iconMap.Megaphone, path: "/cmoagent" },
        { label: "Leads This Week", value: leadsThisWeek, icon: iconMap.Target, path: "/salesagent" },
        { label: "Posts Scheduled", value: postsScheduled, icon: iconMap.CalendarDays, path: "/cmoagent" },
        { label: "Open Applications", value: openApplications, icon: iconMap.Users, path: "/hragent" },
        { label: "Meetings Today", value: meetingsToday, icon: iconMap.CalendarDays, path: "/ceoagent" },
        { label: "Unpaid Invoices", value: unpaidInvoicesCount, icon: iconMap.DollarSign, path: "/cfoagent" },
      ];
      set({ quickStats: dynamicQuickStats });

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
      metrics: { runway: 0, mrr: 0, tasksCompleted: 0, growthScore: 0 }, // Reset metrics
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
      agentActionCards: [], // Reset to empty array
      quickStats: mockQuickStats, // Reset to initial mock data
      news: [],
      savedNews: [],
      priorities: [],
      goals: [],
      notifications: [], // Clear notifications on full reset
      // NEW: Sales Agent specific state reset
      salesWizardStep: 0,
      generatedLeads: [],
      activeSalesCampaigns: [],
      salesCampaignHistory: [],
      salesAgentStatus: { status: 'idle', lastAction: 'Awaiting instructions', lastActionTime: new Date() },
      // NEW: CFO Agent specific state reset
      cfoWizardStep: 0,
      generatedReport: null,
      cfoAgentStatus: { status: 'idle', lastAction: 'Awaiting instructions', lastActionTime: new Date() }, // Reset CFO Agent status
      // NEW: CMO Agent specific state reset
      cmoWizardStep: 0,
      generatedContent: null,
      cmoContentLibrary: [], // Clear library on full reset
      cmoContentTemplates: [],
      cmoPerformanceInsights: {
        topPerformingPost: null,
        bestPlatform: null,
        bestTimeToPost: null,
        suggestedTopics: [],
      },
      cmoAgentStatus: { status: 'idle', lastAction: 'Awaiting instructions', lastActionTime: new Date() },
      cmoContentIdeas: [], // Clear ideas on full reset
      // NEW: HR Agent specific state reset
      hrWizardStep: 0,
      postedJobDetails: null,
      hrAgentStatus: { status: 'idle', lastAction: 'Awaiting instructions', lastActionTime: new Date() }, // Reset HR Agent status
      // NEW: CEO Agent specific state reset
      ceoWizardStep: 0,
      generatedCEOReport: null,
      ceoAgentStatus: { status: 'idle', lastAction: 'Awaiting instructions', lastActionTime: new Date() }, // Reset CEO Agent status
      // NEW: Chat Voice Settings Reset
      isVoiceOutputEnabled: true,
      voiceSpeed: 1.0,
      selectedVoice: null,
    });
  },

  startActivityRefresh: () => {
    if (activityRefreshInterval) {
      clearInterval(activityRefreshInterval);
    }
    activityRefreshInterval = setInterval(() => {
      const newActivity = generateMockActivities(1)[0]; // Generate one new activity
      get().addActivity(newActivity);
    }, 30000); // Add a new activity every 30 seconds
  },

  // NEW: Sales Agent specific actions
  setSalesWizardStep: (step) => set({ salesWizardStep: step }),
  setGeneratedLeads: (leads) => set({ generatedLeads: leads }),
  addSalesCampaign: (campaign) => set((state) => ({
    activeSalesCampaigns: [...state.activeSalesCampaigns, campaign]
  })),
  updateSalesCampaign: (campaignId, updates) => set((state) => ({
    activeSalesCampaigns: state.activeSalesCampaigns.map(campaign =>
      campaign.id === campaignId ? { ...campaign, ...updates } : campaign
    ),
    salesCampaignHistory: state.salesCampaignHistory.map(campaign =>
      campaign.id === campaignId ? { ...campaign, ...updates } : campaign
    ),
  })),
  addSalesCampaignActivity: (campaignId, activity) => set((state) => ({
    activeSalesCampaigns: state.activeSalesCampaigns.map(campaign =>
      campaign.id === campaignId
        ? { ...campaign, activityLog: [...campaign.activityLog, activity] }
        : campaign
    ),
    salesCampaignHistory: state.salesCampaignHistory.map(campaign =>
      campaign.id === campaignId
        ? { ...campaign, activityLog: [...campaign.activityLog, activity] }
        : campaign
    ),
  })),
  updateSalesAgentStatus: (status, lastAction) => set({ salesAgentStatus: { status, lastAction, lastActionTime: new Date() } }),

  // NEW: CFO Agent specific actions
  setCfoWizardStep: (step) => set({ cfoWizardStep: step }),
  setGeneratedReport: (report) => set({ generatedReport: report }),
  updateCFOAgentStatus: (status, lastAction) => set({ cfoAgentStatus: { status, lastAction, lastActionTime: new Date() } }),

  // NEW: CMO Agent specific actions
  setCmoWizardStep: (step) => set({ cmoWizardStep: step }),
  setGeneratedContent: (content) => set({ generatedContent: content }),
  addContentToLibrary: (content) => set((state) => {
    // Check if content already exists, if so, update it
    const existingIndex = state.cmoContentLibrary.findIndex(item => item.id === content.id);
    if (existingIndex > -1) {
      const updatedLibrary = [...state.cmoContentLibrary];
      updatedLibrary[existingIndex] = { ...updatedLibrary[existingIndex], ...content };
      return { cmoContentLibrary: updatedLibrary };
    }
    return { cmoContentLibrary: [...state.cmoContentLibrary, content] };
  }),
  updateContentInLibrary: (contentId, updates) => set((state) => ({
    cmoContentLibrary: state.cmoContentLibrary.map(item =>
      item.id === contentId ? { ...item, ...updates } : item
    )
  })),
  deleteContentFromLibrary: (contentId) => set((state) => ({
    cmoContentLibrary: state.cmoContentLibrary.filter(item => item.id !== contentId)
  })),
  addContentTemplate: (template) => set((state) => ({
    cmoContentTemplates: [...state.cmoContentTemplates, template]
  })),
  deleteContentTemplate: (templateId) => set((state) => ({
    cmoContentTemplates: state.cmoContentTemplates.filter(template => template.id !== templateId)
  })),
  updateCMOAgentStatus: (status, lastAction) => set({ cmoAgentStatus: { status, lastAction, lastActionTime: new Date() } }),
  addContentIdea: (idea) => set((state) => ({
    cmoContentIdeas: [...state.cmoContentIdeas, idea]
  })),

  // NEW: HR Agent specific actions
  setHrWizardStep: (step) => set({ hrWizardStep: step }),
  setPostedJobDetails: (jobPosting) => set({ postedJobDetails: jobPosting }),
  updateHRAgentStatus: (status, lastAction) => set({ hrAgentStatus: { status, lastAction, lastActionTime: new Date() } }),

  // NEW: CEO Agent specific actions
  setCeoWizardStep: (step) => set({ ceoWizardStep: step }),
  setGeneratedCEOReport: (report) => set({ generatedCEOReport: report }),
  updateCEOAgentStatus: (status, lastAction) => set({ ceoAgentStatus: { status, lastAction, lastActionTime: new Date() } }),

  // NEW: Chat Voice Settings Actions
  setVoiceOutputEnabled: (enabled) => set({ isVoiceOutputEnabled: enabled }),
  setVoiceSpeed: (speed) => set({ voiceSpeed: speed }),
  setSelectedVoice: (voiceURI) => set({ selectedVoice: voiceURI }),

  // Notification actions
  addNotification: (notification) => set((state) => ({
    notifications: [{ ...notification, id: `notif-${Date.now()}`, read: false, timestamp: new Date() }, ...state.notifications]
  })),
  markNotificationAsRead: (id) => set((state) => ({
    notifications: state.notifications.map(notif => notif.id === id ? { ...notif, read: true } : notif)
  })),
  clearAllNotifications: () => set({ notifications: [] }),
}));