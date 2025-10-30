import { createClient } from '@supabase/supabase-js'

// Define types for your Supabase tables
export type Tables = {
  ceo_reports: {
    id: string;
    created_at: string;
    summary: string;
    key_insights: string[];
    action_items: string[];
  };
  sales_leads: {
    id: string;
    company_name: string;
    contact_name: string;
    email: string;
    status: 'new' | 'contacted' | 'qualified' | 'meeting_booked';
    lead_score: number;
    industry: string;
    created_at: string;
  };
  content_queue: {
    id: string;
    title: string;
    content_type: 'blog' | 'social' | 'email';
    status: 'draft' | 'scheduled' | 'published';
    platform: string;
    scheduled_date: string;
    performance_metrics: {
      views?: number;
      clicks?: number;
      engagement?: number;
    };
  };
  financials: {
    id: string;
    created_at: string;
    current_balance: number;
    monthly_burn_rate: number;
    mrr_growth: number;
    expenses: { category: string; amount: number }[];
    transactions: { date: string; description: string; category: string; amount: number }[];
  };
  job_postings: {
    id: string;
    title: string;
    applications_count: number;
    posted_date: string;
    platforms: string[];
    description: string;
    experience_level: string;
  };
  agent_activity: {
    id: string;
    agent: string;
    action: string;
    timestamp: string;
    status: 'success' | 'pending' | 'failed';
    details?: string;
  };
  chat_messages: {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: string;
    data?: any;
  };
}

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  console.warn("Supabase URL or Key is not set. Please check your .env file.");
}

export const supabase = createClient<Tables>(supabaseUrl, supabaseKey)