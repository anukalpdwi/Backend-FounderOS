import { createClient } from '@supabase/supabase-js'

// Define types for your Supabase tables
export type Tables = {
  ceo_reports: {
    id: string;
    created_at: string;
    summary: string;
    key_insights: string[];
    action_items: string[];
    fullcontent?: string; // Changed to fullcontent (lowercase) and optional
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
    content_type: 'blog' | 'social' | 'email' | 'video_script' | 'twitter_thread'; // Updated to include new types
    status: 'draft' | 'scheduled' | 'published';
    platform: string; // Primary platform
    platforms: string[]; // Array of platforms
    scheduled_date: string;
    performance_metrics: {
      views?: number;
      clicks?: number;
      engagement?: number;
    };
    fullcontent?: string; // Changed to fullcontent (lowercase) and optional
    generatedImageUrl?: string; // URL for AI-generated image
    contentStyle?: 'Educational' | 'Inspirational' | 'Entertaining' | 'Promotional' | 'Story';
    tone?: 'Formal' | 'Professional' | 'Casual' | 'Witty' | 'Informative' | 'Technical' | 'Empathetic';
    imageStyle?: 'Modern' | 'Minimalist' | 'Bold' | 'Abstract' | 'Professional';
    colorScheme?: 'Auto' | 'Vibrant' | 'Muted' | 'Brand Colors';
    hashtagOption?: 'Auto-generate' | 'Custom' | 'None';
    emojiOption?: 'Liberal' | 'Moderate' | 'None';
    callToAction?: 'Comment' | 'Share' | 'Visit Link' | 'None';
    audience?: 'General' | 'Technical' | 'Business Leaders';
    characterCount?: number;
    wordCount?: number;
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
    department: string; // Added missing department
    location: string; // Added missing location
    status: 'open' | 'closed' | 'draft'; // Added missing status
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
  agent_statuses: { // New table for agent statuses
    id: string;
    name: string;
    status: 'active' | 'idle' | 'error';
    last_action: string;
    last_action_time: string; // Stored as string for simplicity, could be timestamp
    tasks_today: number;
    icon_name: string; // Store icon name as string, map to LucideIcon in component
  };
  applications: { // New table for job applications
    id: string;
    job_id: string;
    applicant_name: string;
    status: 'new' | 'reviewed' | 'interview' | 'rejected' | 'hired';
    applied_date: string;
    score: number;
  };
  metrics: { // New table for dashboard metrics
    id: string;
    label: string;
    value: string;
    change: number;
    trend: 'up' | 'down';
    icon_name: string;
    updated_at: string;
    sparkline_data?: { name: string; value: number }[]; // Added for historical data
  };
  reports: { // New table for general reports
    id: string;
    created_at: string;
    report_type: string;
    report_period: string;
    content: string; // The actual report content
  };
}

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  console.warn("Supabase URL or Key is not set. Please check your .env file.");
}

export const supabase = createClient<Tables>(supabaseUrl, supabaseKey)