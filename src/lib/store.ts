import { create } from 'zustand'
import { Activity, Lead, Message, Metric, AgentStatus, Content, Financials, JobPosting, Application, CEOReport, Report, AgentActionCard, QuickStat, NewsItem, Priority, Goal, GeneratedLead, LeadCriteria, Campaign, CampaignType, CampaignStatus, ContentLibraryItem, ContentTemplate, CMOPerformanceMetric, TopPerformingPost, ContentStyle, ContentTone, ImageStyle, ColorScheme, HashtagOption, EmojiOption, CallToActionType, AudienceType, ChatMessage, UserMessage, AssistantMessage } from '@/types';
import { supabase } from './supabase'; // Import supabase client
import { iconMap } from '@/config/iconMap'; // Import iconMap from new config file
import { mockAgentActionCards, mockQuickStats, generateMockActivities, generateMockNews, generateMockPriorities, generateMockGoals } from '@/config/mockData'; // Import mock data generators
import { toast } from 'sonner'; // Import toast for real-time simulation
import { isToday, isThisWeek, isYesterday, subDays, isPast, addDays, addHours, subHours } from 'date-fns'; // Added addDays, addHours, subHours

interface AppState {
  // UI state
  sidebarOpen: boolean;
  chatOpen: boolean;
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

  // NEW: Sales Agent specific state
  salesWizardStep: number; // 0: CTA, 1: Form, 2: Loading, 3: Preview, 4: What Next?, 5: Campaign Setup, 6: Campaign Running, 7: Campaign Complete
  generatedLeads: GeneratedLead[];
  activeSalesCampaigns: Campaign[];
  salesCampaignHistory: Campaign[];
  salesAgentStatus: { status: 'active' | 'idle' | 'running_campaign'; lastAction: string; lastActionTime: Date; };

  // NEW: CFO Agent specific state
  cfoWizardStep: number; // 0: CTA, 1: Form, 2: Loading, 3: Preview
  generatedReport: Report | null;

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

  // NEW: CEO Agent specific state
  ceoWizardStep: number; // 0: CTA, 1: Form, 2: Loading, 3: Preview
  generatedCEOReport: CEOReport | null;

  // NEW: Chat Voice Settings
  isVoiceOutputEnabled: boolean;
  voiceSpeed: number; // 0.1 to 10, default 1
  selectedVoice: string | null; // voiceURI of the selected voice
  
  // Actions
  setSidebarOpen: (open: boolean) => void;
  setChatOpen: (open: boolean) => void;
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

  // NEW: CEO Agent specific actions
  setCeoWizardStep: (step: number) => void;
  setGeneratedCEOReport: (report: CEOReport | null) => void;

  // NEW: Chat Voice Settings Actions
  setVoiceOutputEnabled: (enabled: boolean) => void;
  setVoiceSpeed: (speed: number) => void;
  setSelectedVoice: (voiceURI: string | null) => void;
}

let activityRefreshInterval: ReturnType<typeof setInterval> | null = null;

export const useAppStore = create<AppState>((set, get) => ({
  sidebarOpen: true,
  chatOpen: false,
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
  agentActionCards: mockAgentActionCards, // Initialize with mock data
  quickStats: mockQuickStats, // Initialize with mock data
  news: [], // Initialize new news state
  savedNews: [], // Initialize new savedNews state
  priorities: [], // Initialize new priorities state
  goals: [], // Initialize new goals state

  // NEW: Sales Agent specific state initialization
  salesWizardStep: 0,
  generatedLeads: [],
  activeSalesCampaigns: [],
  salesCampaignHistory: [],
  salesAgentStatus: { status: 'idle', lastAction: 'Awaiting instructions', lastActionTime: new Date() },

  // NEW: CFO Agent specific state initialization
  cfoWizardStep: 0,
  generatedReport: null,

  // NEW: CMO Agent specific state initialization
  cmoWizardStep: 0,
  generatedContent: null,
  cmoContentLibrary: [
    {
      id: 'cmo-content-1',
      title: '5 AI Tools for Solopreneurs',
      content_type: 'social',
      status: 'published',
      platform: 'LinkedIn',
      platforms: ['LinkedIn', 'Twitter/X'],
      scheduled_date: subDays(new Date(), 2),
      performance_metrics: { views: 2345, clicks: 120, engagement: 0.048 },
      fullContent: `Discover 5 AI tools that can save solopreneurs hours every week! From content creation to scheduling, these tools are game-changers. #AI #Solopreneur #Productivity`,
      generatedImageUrl: 'https://via.placeholder.com/400x200?text=AI+Tools+Graphic',
      contentStyle: 'Educational',
      tone: 'Professional',
    },
    {
      id: 'cmo-content-2',
      title: 'Startup Lessons from a First-Time Founder',
      content_type: 'blog',
      status: 'published',
      platform: 'Website',
      platforms: ['Website'],
      scheduled_date: subDays(new Date(), 5),
      performance_metrics: { views: 1800, clicks: 80, engagement: 0.035 },
      fullContent: `My journey as a first-time founder has been a rollercoaster. Here are the top 3 lessons I learned the hard way so you don't have to!`,
      generatedImageUrl: 'https://via.placeholder.com/800x400?text=Startup+Lessons+Blog',
      contentStyle: 'Story',
      tone: 'Casual',
    },
    {
      id: 'cmo-content-3',
      title: 'Upcoming Feature: AI-Powered Analytics',
      content_type: 'social',
      status: 'scheduled',
      platform: 'Twitter/X',
      platforms: ['Twitter/X'],
      scheduled_date: addDays(new Date(), 1),
      performance_metrics: { views: 0, clicks: 0, engagement: 0 },
      fullContent: `Get ready for a game-changer! Our new AI-Powered Analytics feature is launching soon. Stay tuned for smarter insights! #ProductLaunch #AIAnalytics`,
      generatedImageUrl: 'https://via.placeholder.com/400x200?text=Feature+Launch',
      contentStyle: 'Promotional',
      tone: 'Witty',
    },
    {
      id: 'cmo-content-4',
      title: 'Q4 Marketing Strategy Brainstorm',
      content_type: 'email',
      status: 'draft',
      platform: 'Mailchimp',
      platforms: ['Mailchimp'],
      scheduled_date: addDays(new Date(), 7), // Draft, but has a target date
      performance_metrics: { views: 0, clicks: 0, engagement: 0 },
      fullContent: `Here's the initial draft for our Q4 marketing strategy. Please review and provide feedback by EOD.`,
      generatedImageUrl: '',
      contentStyle: 'Educational',
      tone: 'Professional',
    },
    {
      id: 'cmo-content-5',
      title: 'Boost Your Productivity with FounderOS',
      content_type: 'social',
      status: 'published',
      platform: 'Facebook',
      platforms: ['Facebook', 'Instagram'],
      scheduled_date: subDays(new Date(), 1),
      performance_metrics: { views: 1500, clicks: 90, engagement: 0.052 },
      fullContent: `Struggling to keep up? FounderOS helps you streamline your operations and boost productivity. Try it today!`,
      generatedImageUrl: 'https://via.placeholder.com/400x200?text=Productivity+Tips',
      contentStyle: 'Promotional',
      tone: 'Casual',
    },
    {
      id: 'cmo-content-6',
      title: 'The Art of Delegation for Founders',
      content_type: 'blog',
      status: 'draft',
      platform: 'Website',
      platforms: ['Website'],
      scheduled_date: addDays(new Date(), 10),
      performance_metrics: { views: 0, clicks: 0, engagement: 0 },
      fullContent: `Delegation is a superpower for founders. Learn how to effectively delegate tasks and free up your time for strategic work.`,
      generatedImageUrl: 'https://via.placeholder.com/800x400?text=Delegation+Blog',
      contentStyle: 'Educational',
      tone: 'Informative',
    },
    {
      id: 'cmo-content-7',
      title: 'Weekly Founder Tip: Time Management',
      content_type: 'social',
      status: 'scheduled',
      platform: 'LinkedIn',
      platforms: ['LinkedIn'],
      scheduled_date: addHours(new Date(), 24),
      performance_metrics: { views: 0, clicks: 0, engagement: 0 },
      fullContent: `Master your time, master your startup! This week's tip: Block out deep work sessions. #TimeManagement #FounderTips`,
      generatedImageUrl: 'https://via.placeholder.com/400x200?text=Time+Management',
      contentStyle: 'Educational',
      tone: 'Professional',
    },
    {
      id: 'cmo-content-8',
      title: 'How to Validate Your Startup Idea',
      content_type: 'blog',
      status: 'published',
      platform: 'Website',
      platforms: ['Website'],
      scheduled_date: subDays(new Date(), 15),
      performance_metrics: { views: 3100, clicks: 180, engagement: 0.058 },
      fullContent: `Don't build in a vacuum! Learn the essential steps to validate your startup idea before investing too much time and money.`,
      generatedImageUrl: 'https://via.placeholder.com/800x400?text=Idea+Validation+Blog',
      contentStyle: 'Educational',
      tone: 'Informative',
    },
    {
      id: 'cmo-content-9',
      title: 'Behind the Scenes: Our Product Development',
      content_type: 'social',
      status: 'published',
      platform: 'Instagram',
      platforms: ['Instagram', 'Facebook'],
      scheduled_date: subDays(new Date(), 3),
      performance_metrics: { views: 1800, clicks: 110, engagement: 0.061 },
      fullContent: `A sneak peek into how we bring new features to life! It's all about collaboration and user feedback.`,
      generatedImageUrl: 'https://via.placeholder.com/400x200?text=Behind+the+Scenes',
      contentStyle: 'Entertaining',
      tone: 'Casual',
    },
    {
      id: 'cmo-content-10',
      title: 'Your Monthly FounderOS Update',
      content_type: 'email',
      status: 'published',
      platform: 'Mailchimp',
      platforms: ['Mailchimp'],
      scheduled_date: subDays(new Date(), 7),
      performance_metrics: { views: 4500, clicks: 300, engagement: 0.066 },
      fullContent: `Catch up on all the exciting new features, improvements, and community highlights from FounderOS this month!`,
      generatedImageUrl: '',
      contentStyle: 'Promotional',
      tone: 'Professional',
    },
    {
      id: 'cmo-content-11',
      title: 'Mastering Cold Outreach: A Founder\'s Guide',
      content_type: 'blog',
      status: 'draft',
      platform: 'Website',
      platforms: ['Website'],
      scheduled_date: addDays(new Date(), 14),
      performance_metrics: { views: 0, clicks: 0, engagement: 0 },
      fullContent: `Cold outreach can be daunting, but with the right strategy, it's a powerful tool for growth. This guide breaks it down.`,
      generatedImageUrl: 'https://via.placeholder.com/800x400?text=Cold+Outreach+Guide',
      contentStyle: 'Educational',
      tone: 'Informative',
    },
    {
      id: 'cmo-content-12',
      title: 'Why AI is Your Next Co-Founder',
      content_type: 'social',
      status: 'scheduled',
      platform: 'Twitter/X',
      platforms: ['Twitter/X', 'LinkedIn'],
      scheduled_date: addDays(new Date(), 3),
      performance_metrics: { views: 0, clicks: 0, engagement: 0 },
      fullContent: `Thinking about your next hire? What if your next co-founder is AI? Explore the benefits of AI automation for startups.`,
      generatedImageUrl: 'https://via.placeholder.com/400x200?text=AI+Co-Founder',
      contentStyle: 'Inspirational',
      tone: 'Witty',
    },
    {
      id: 'cmo-content-13',
      title: 'The Power of Community for Early-Stage Startups',
      content_type: 'blog',
      status: 'published',
      platform: 'Website',
      platforms: ['Website'],
      scheduled_date: subDays(new Date(), 20),
      performance_metrics: { views: 2500, clicks: 150, engagement: 0.06 },
      fullContent: `Building a strong community around your product can be a game-changer for early-stage startups. Here's how.`,
      generatedImageUrl: 'https://via.placeholder.com/800x400?text=Community+Building',
      contentStyle: 'Educational',
      tone: 'Informative',
    },
    {
      id: 'cmo-content-14',
      title: 'FounderOS Feature Spotlight: Automated Reporting',
      content_type: 'social',
      status: 'published',
      platform: 'LinkedIn',
      platforms: ['LinkedIn'],
      scheduled_date: subDays(new Date(), 10),
      performance_metrics: { views: 1900, clicks: 100, engagement: 0.052 },
      fullContent: `Tired of manual reports? FounderOS now automates your key business reports, saving you hours!`,
      generatedImageUrl: 'https://via.placeholder.com/400x200?text=Automated+Reporting',
      contentStyle: 'Promotional',
      tone: 'Professional',
    },
    {
      id: 'cmo-content-15',
      title: 'Your Weekly Digest: Top Startup News',
      content_type: 'email',
      status: 'scheduled',
      platform: 'Mailchimp',
      platforms: ['Mailchimp'],
      scheduled_date: addDays(new Date(), 2),
      performance_metrics: { views: 0, clicks: 0, engagement: 0 },
      fullContent: `A curated digest of the most important startup news and trends from the past week, delivered straight to your inbox.`,
      generatedImageUrl: '',
      contentStyle: 'Educational',
      tone: 'Informative',
    },
    {
      id: 'cmo-content-16',
      title: 'The Psychology of Pricing Your SaaS Product',
      content_type: 'blog',
      status: 'draft',
      platform: 'Website',
      platforms: ['Website'],
      scheduled_date: addDays(new Date(), 21),
      performance_metrics: { views: 0, clicks: 0, engagement: 0 },
      fullContent: `Pricing your SaaS product isn't just about numbers; it's about understanding human psychology. Dive into strategies that work.`,
      generatedImageUrl: 'https://via.placeholder.com/800x400?text=SaaS+Pricing+Psychology',
      contentStyle: 'Educational',
      tone: 'Technical',
    },
    {
      id: 'cmo-content-17',
      title: 'Behind the Scenes: Our Team Culture',
      content_type: 'social',
      status: 'scheduled',
      platform: 'Instagram',
      platforms: ['Instagram'],
      scheduled_date: addDays(new Date(), 5),
      performance_metrics: { views: 0, clicks: 0, engagement: 0 },
      fullContent: `Get to know the amazing team behind FounderOS! We believe in a culture of innovation, collaboration, and fun.`,
      generatedImageUrl: 'https://via.placeholder.com/400x200?text=Team+Culture',
      contentStyle: 'Entertaining',
      tone: 'Casual',
    },
    {
      id: 'cmo-content-18',
      title: 'How to Craft a Compelling Investor Pitch',
      content_type: 'blog',
      status: 'published',
      platform: 'Website',
      platforms: ['Website'],
      scheduled_date: subDays(new Date(), 25),
      performance_metrics: { views: 4000, clicks: 250, engagement: 0.062 },
      fullContent: `Your pitch deck is your startup's story. Learn how to craft a compelling narrative that captivates investors and secures funding.`,
      generatedImageUrl: 'https://via.placeholder.com/800x400?text=Investor+Pitch',
      contentStyle: 'Educational',
      tone: 'Professional',
    },
    {
      id: 'cmo-content-19',
      title: 'Productivity Hack: The Pomodoro Technique',
      content_type: 'social',
      status: 'published',
      platform: 'Twitter/X',
      platforms: ['Twitter/X'],
      scheduled_date: subDays(new Date(), 8),
      performance_metrics: { views: 1200, clicks: 70, engagement: 0.058 },
      fullContent: `Struggling with focus? Try the Pomodoro Technique! 25 mins work, 5 mins break. Simple, effective. #Productivity #WorkHacks`,
      generatedImageUrl: 'https://via.placeholder.com/400x200?text=Pomodoro+Technique',
      contentStyle: 'Educational',
      tone: 'Casual',
    },
    {
      id: 'cmo-content-20',
      title: 'Exclusive Webinar: Scaling Your Startup with AI',
      content_type: 'email',
      status: 'draft',
      platform: 'Mailchimp',
      platforms: ['Mailchimp'],
      scheduled_date: addDays(new Date(), 18),
      performance_metrics: { views: 0, clicks: 0, engagement: 0 },
      fullContent: `Join our upcoming webinar to learn how AI can help you scale your startup efficiently and effectively.`,
      generatedImageUrl: '',
      contentStyle: 'Promotional',
      tone: 'Professional',
    },
  ],
  cmoContentTemplates: [
    {
      id: 'tpl-1',
      name: 'Product Launch Announcement',
      usedCount: 3,
      criteria: {
        topic: 'New Product Launch',
        contentType: 'social',
        tone: 'Promotional',
        platform: 'LinkedIn',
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
        platform: 'Twitter',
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
        platform: 'Website',
        contentStyle: 'Educational',
        hashtagOption: 'None',
        emojiOption: 'None',
        callToAction: 'None',
      },
      createdAt: subDays(new Date(), 45),
    },
  ],
  cmoPerformanceInsights: {
    topPerformingPost: {
      id: 'cmo-content-18',
      title: "How to Craft a Compelling Investor Pitch",
      platform: "Website",
      timeAgo: "25 days ago",
      impressions: "4,000",
      engagement: "6.2%",
      thumbnailUrl: "https://via.placeholder.com/800x400?text=Investor+Pitch",
    },
    bestPlatform: { name: "LinkedIn", engagementMultiplier: 2.3 },
    bestTimeToPost: "Tuesday at 10 AM",
    suggestedTopics: ["Startup stories", "Productivity tips", "AI & automation", "Fundraising strategies", "Marketing hacks"],
  },
  cmoAgentStatus: { status: 'idle', lastAction: 'Awaiting instructions', lastActionTime: new Date() },
  cmoContentIdeas: [], // Initialize new state

  // NEW: HR Agent specific state initialization
  hrWizardStep: 0,
  postedJobDetails: null,

  // NEW: CEO Agent specific state initialization
  ceoWizardStep: 0,
  generatedCEOReport: null,

  // NEW: Chat Voice Settings
  isVoiceOutputEnabled: true, // Default to true
  voiceSpeed: 1.0, // Default speed
  selectedVoice: null, // Default to browser's default voice
  
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setChatOpen: (open) => set({ chatOpen: open }),
  setCurrentAgent: (agent) => set({ currentAgent: agent }),
  updateMetrics: (newMetrics) => set((state) => ({
    metrics: { ...state.metrics, ...newMetrics }
  })),

  addActivity: async (activity) => {
    set((state) => ({
      activities: [activity, ...state.activities] // Add directly
    }));
    toast.success(`${activity.agent} completed: ${activity.action}`);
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
        const latestMetrics = metricsData[0];
        set((state) => ({
          metrics: {
            ...state.metrics,
            runway: parseFloat(latestMetrics.value.includes('months') ? latestMetrics.value.replace(' months', '') : state.metrics.runway.toString()),
            mrr: parseFloat(latestMetrics.value.includes('$') ? latestMetrics.value.replace('$', '').replace(/,/g, '') : state.metrics.mrr.toString()),
            // tasksCompleted and growthScore would need specific metric labels to map
          }
        }));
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

      // Initialize Activities with mock data
      set({ activities: generateMockActivities(50) }); // Generate 50 mock activities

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
      // set({ cmoContentLibrary: contentData?.map(item => ({ ...item, scheduled_date: new Date(item.scheduled_date) })) || [] }); // Keep existing mock data for now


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
      agentActionCards: mockAgentActionCards, // Reset to initial mock data
      quickStats: mockQuickStats, // Reset to initial mock data
      news: [],
      savedNews: [],
      priorities: [],
      goals: [],
      // NEW: Sales Agent specific state reset
      salesWizardStep: 0,
      generatedLeads: [],
      activeSalesCampaigns: [],
      salesCampaignHistory: [],
      salesAgentStatus: { status: 'idle', lastAction: 'Awaiting instructions', lastActionTime: new Date() },
      // NEW: CFO Agent specific state reset
      cfoWizardStep: 0,
      generatedReport: null,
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
      // NEW: CEO Agent specific state reset
      ceoWizardStep: 0,
      generatedCEOReport: null,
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

  // NEW: CEO Agent specific actions
  setCeoWizardStep: (step) => set({ ceoWizardStep: step }),
  setGeneratedCEOReport: (report) => set({ generatedCEOReport: report }),

  // NEW: Chat Voice Settings Actions
  setVoiceOutputEnabled: (enabled) => set({ isVoiceOutputEnabled: enabled }),
  setVoiceSpeed: (speed) => set({ voiceSpeed: speed }),
  setSelectedVoice: (voiceURI) => set({ selectedVoice: voiceURI }),
}));