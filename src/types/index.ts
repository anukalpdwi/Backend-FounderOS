// Shared TypeScript interfaces will be defined here.

import { LucideIcon } from "lucide-react";

export interface Action {
  label: string;
  onClick: () => void;
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  icon?: LucideIcon; // Optional icon for actions
}

export interface Metric {
  label: string;
  value: string | number;
  change: number; // percentage
  trend: 'up' | 'down';
  icon_name: string; // Store icon name as string for Supabase
  icon: LucideIcon; // Client-side mapped icon component
  sparkline_data?: { name: string; value: number }[]; // Added for historical data
}

export interface AgentStatus {
  id: string; // Added unique ID
  name: string;
  status: 'active' | 'idle' | 'error';
  lastAction: string;
  lastActionTime: string;
  tasksToday: number;
  icon: LucideIcon;
}

export interface Activity {
  id: string;
  agent: string; // "Social Agent", "Sales Agent", etc.
  agentIcon?: LucideIcon; // Icon component for the agent
  agentColor?: string; // Tailwind color class for the agent dot/icon background
  action: string; // "Posted to Twitter", "Generated 20 leads"
  details?: string; // Extra info
  timestamp: Date;
  status: 'success' | 'pending' | 'failed';
  actionType?: 'post' | 'lead_gen' | 'email' | 'job_post' | 'meeting' | 'design' | 'finance' | 'other'; // Type of action for quick buttons
}

export interface Lead {
  id: string;
  company_name: string;
  contact_name: string;
  email: string;
  status: 'new' | 'contacted' | 'qualified' | 'meeting_booked';
  lead_score: number;
  industry: string;
  created_at: Date;
}

// NEW: Enhanced Lead type for generated leads
export interface GeneratedLead extends Lead {
  verified: boolean;
  phone?: string;
  linkedinUrl?: string;
  companyDetails: {
    size: string;
    revenue?: string;
    location: string;
    techStack?: string[];
    recentNews?: string;
  };
  scoreReason?: string; // Why this lead scored high/low
}

// NEW: CMO Agent specific types
export type ContentStyle = 'Educational' | 'Inspirational' | 'Entertaining' | 'Promotional' | 'Story';
export type ContentTone = 'Formal' | 'Professional' | 'Casual' | 'Witty' | 'Informative' | 'Technical' | 'Empathetic'; // Using a simplified scale for now
export type ImageStyle = 'Modern' | 'Minimalist' | 'Bold' | 'Abstract' | 'Professional';
export type ColorScheme = 'Auto' | 'Vibrant' | 'Muted' | 'Brand Colors';
export type HashtagOption = 'Auto-generate' | 'Custom' | 'None';
export type EmojiOption = 'Liberal' | 'Moderate' | 'None';
export type CallToActionType = 'Comment' | 'Share' | 'Visit Link' | 'None';
export type AudienceType = 'General' | 'Technical' | 'Business Leaders';

export interface Content {
  id: string;
  title: string;
  content_type: 'blog' | 'social' | 'email' | 'video_script' | 'twitter_thread'; // Extended content types
  status: 'draft' | 'scheduled' | 'published';
  platform: string;
  platforms?: string[]; // Array of platforms selected for multi-platform posts
  scheduled_date: Date;
  performance_metrics: {
    views?: number;
    clicks?: number;
    engagement?: number;
  };
  fullcontent?: string; // The full markdown content generated (changed to lowercase)
  generatedImageUrl?: string; // URL for AI-generated image
  contentStyle?: ContentStyle;
  tone?: ContentTone;
  imageStyle?: ImageStyle;
  colorScheme?: ColorScheme;
  hashtagOption?: HashtagOption;
  emojiOption?: EmojiOption;
  callToAction?: CallToActionType;
  audience?: AudienceType;
  characterCount?: number; // For social posts
  wordCount?: number; // For long-form content
}

// New type for ContentTypeCard
export interface ContentTypeCard {
  type: Content['content_type'];
  label: string;
  description: string;
  wordCount?: string;
  timeEstimate: string;
  icon: LucideIcon;
  badge?: string;
}

// New type for SocialPostPlatform
export interface SocialPostPlatform {
  name: string;
  icon: LucideIcon;
  characterLimit?: number;
  recommendedLength?: string;
  bestTimeToPost: string;
  expectedReach: string;
  requiresImage?: boolean;
}

// New type for ContentLibraryItem (for tabs)
export interface ContentLibraryItem extends Content {
  // Could add more specific fields for library management
}

// New type for ContentTemplate
export interface ContentTemplate {
  id: string;
  name: string;
  usedCount: number;
  criteria: {
    topic: string;
    contentType: Content['content_type'];
    tone: ContentTone;
    platform: string;
    contentStyle?: ContentStyle;
    imageStyle?: ImageStyle;
    colorScheme?: ColorScheme;
    hashtagOption?: HashtagOption;
    emojiOption?: EmojiOption;
    callToAction?: CallToActionType;
    audience?: AudienceType;
    customHashtags?: string;
    customCallToActionLink?: string;
  };
  createdAt: Date;
}

// New type for CMO Performance Insights
export interface CMOPerformanceMetric {
  label: string;
  value: string | number;
  change?: number;
  trend?: 'up' | 'down';
  icon?: LucideIcon;
}

export interface TopPerformingPost {
  id: string;
  title: string;
  platform: string;
  timeAgo: string;
  impressions: string;
  engagement: string;
  thumbnailUrl?: string;
}


export interface Financials {
  id: string;
  created_at: Date;
  current_balance: number;
  monthly_burn_rate: number;
  mrr_growth: number;
  expenses: { category: string; amount: number }[];
  transactions: { date: Date; description: string; category: string; amount: number }[];
}

export interface JobPosting {
  id: string;
  title: string;
  department: string;
  location: string;
  status: 'open' | 'closed' | 'draft';
  applications_count: number;
  posted_date: Date;
  experience_level: 'junior' | 'mid' | 'senior';
}

export interface Application {
  id: string;
  job_id: string;
  applicant_name: string;
  status: 'new' | 'reviewed' | 'interview' | 'rejected' | 'hired';
  applied_date: Date;
  score: number;
}

export interface CEOReport {
  id: string;
  created_at: Date;
  summary: string;
  key_insights: string[];
  action_items: string[];
  fullcontent?: string; // Added fullcontent to CEOReport (changed to lowercase)
}

export interface Report { // New interface for general reports
  id: string;
  created_at: Date;
  report_type: string;
  report_period: string;
  content: string; // The actual report content
}

// Universal Chat Message Types
export interface UserMessage {
  id: string;
  role: 'user';
  content: string;
  timestamp: Date;
}

export interface AssistantMessage {
  id: string;
  role: 'assistant';
  content: string; // Markdown supported
  timestamp: Date;
  type?: 'text' | 'action_card' | 'chart' | 'table' | 'image' | 'progress' | 'welcome';
  data?: any; // For structured data (tables, charts, cards)
  actions?: Action[]; // For quick action buttons
  imageUrl?: string; // For image type messages
  progress?: number; // For progress type messages (0-100)
  status?: 'success' | 'pending' | 'failed'; // For system messages or progress status
}

export type ChatMessage = UserMessage | AssistantMessage;

// New interfaces for the homepage
export interface AgentActionCard {
  id: string; // Added unique ID
  agent: string;
  icon: LucideIcon;
  gradient: string; // Tailwind gradient class, e.g., "from-purple-500 to-purple-700"
  title: string;
  description: string;
  lastActivity: string;
  lastActivityTime: Date;
  buttonText: string;
  path: string; // Path to navigate to on click
}

export interface QuickStat {
  label: string;
  value: string | number;
  icon: LucideIcon;
  path: string; // Path to navigate to on click
}

// NEW INTERFACES FOR CEO DASHBOARD
export interface CEOMetric {
  label: string;
  value: string;
  trendText: string;
  trendColor: 'text-fos-green' | 'text-fos-red' | 'text-fos-yellow' | 'text-fos-blue' | 'text-purple-500';
  chartData?: { name: string; value: number }[];
  chartColor?: string;
  path?: string; // Path to navigate to on click
}

export interface Priority { // Renamed from PriorityItem to Priority to match store
  id: string;
  level: 'urgent' | 'important' | 'opportunity';
  title: string;
  description: string; // Added description
  actions: Action[]; // Changed from suggestedActions to actions, using new Action interface
  isDismissed?: boolean; // For dismissible feature
}

export interface UpcomingEvent {
  id: string;
  time: string; // e.g., "10:00 AM"
  title: string;
  participants: string[];
  isVideoCall: boolean;
  joinUrl?: string;
}

export interface NewsItem { // Refined NewsItem
  id: string;
  title: string;
  source: string;
  category: 'startup' | 'tech' | 'funding' | 'ai' | 'market' | 'your_industry';
  summary: string;
  fullcontent?: string; // Optional full content for modal (changed to lowercase)
  url: string;
  publishedAt: Date;
  relevance: number; // How relevant to user's industry
  isSaved?: boolean; // For save feature
}

export interface MarketInsight {
  id: string;
  title: string;
  description: string;
  chartData?: { name: string; value: number }[];
  chartColor?: string;
  source: string;
}

export interface RecommendationItem {
  id: string;
  title: string;
  why: string;
  buttonText: string;
  buttonAction: () => void;
}

export interface FounderResource {
  id: string;
  title: string;
  description: string;
  url: string;
  category: 'article' | 'podcast' | 'tool' | 'template' | 'community';
}

export interface WeeklyReportHighlight {
  id: string;
  text: string;
}

export interface Goal { // Refined Goal
  id: string;
  name: string;
  target: number;
  current: number;
  unit: string; // e.g., "$", "leads", "tasks"
  status: 'on_track' | 'behind' | 'at_risk';
  deadline: Date;
}

export interface Competitor {
  id: string;
  name: string;
  logoUrl: string;
  recentActivity: string;
  lastUpdated: Date;
}

// NEW: Sales Agent specific types
export type CompanySize = 'startup' | 'small' | 'medium' | 'enterprise';
export type DecisionMakerTitle = 'CEO/Founder' | 'CTO/VP Engineering' | 'CMO/VP Marketing' | 'CFO/Finance Director' | 'Head of Sales' | 'Custom';

export interface LeadCriteria {
  industry: string;
  companySize: CompanySize | null;
  location: string; // Country or 'Worldwide'
  decisionMakerTitles: DecisionMakerTitle[];
  customDecisionMakerTitle?: string;
  numberOfLeads: number;
  revenueRange?: string;
  fundingStage?: string;
  techStack?: string;
}

export type CampaignType = 'email' | 'call' | 'nurture';
export type CampaignStatus = 'draft' | 'running' | 'paused' | 'completed';

export interface Campaign {
  id: string;
  name: string;
  type: CampaignType;
  status: CampaignStatus;
  progress: number; // 0-100
  totalLeads: number;
  leadsProcessed: number;
  createdAt: Date;
  metrics: {
    emailsSent?: number;
    opens?: number;
    replies?: number;
    callsMade?: number;
    connected?: number;
    interested?: number;
    meetingsBooked: number;
  };
  activityLog: Activity[]; // Campaign-specific activity
}

// New type for Quick Action Cards in chat welcome
export interface ChatQuickActionCard {
  label: string;
  icon: LucideIcon;
  message: string; // The message to send when this card is clicked
}