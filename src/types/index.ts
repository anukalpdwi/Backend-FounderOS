// Shared TypeScript interfaces will be defined here.

import { LucideIcon } from "lucide-react";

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
  agentIcon: LucideIcon; // Icon component for the agent
  agentColor: string; // Tailwind color class for the agent dot/icon background
  action: string; // "Posted to Twitter", "Generated 20 leads"
  details?: string; // Extra info
  timestamp: Date;
  status: 'success' | 'pending' | 'failed';
  actionType: 'post' | 'lead_gen' | 'email' | 'job_post' | 'meeting' | 'design' | 'finance' | 'other'; // Type of action for quick buttons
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

export interface Content {
  id: string;
  title: string;
  content_type: 'blog' | 'social' | 'email';
  status: 'draft' | 'scheduled' | 'published';
  platform: string;
  scheduled_date: Date;
  performance_metrics: {
    views?: number;
    clicks?: number;
    engagement?: number;
  };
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
}

export interface Report { // New interface for general reports
  id: string;
  created_at: Date;
  report_type: string;
  report_period: string;
  content: string; // The actual report content
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  data?: any; // For structured data (tables, charts)
}

// New interfaces for the homepage
export interface AgentActionCard {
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