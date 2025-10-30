import { Activity, AgentStatus, Content, Financials, Lead, Metric, JobPosting, Application, CEOReport } from "@/types";
import { Briefcase, DollarSign, Home, Megaphone, Target, Users, UserCheck, FileText } from "lucide-react";

export const mockMetrics: Metric[] = [
  { label: "MRR", value: "$12,450", change: 12, trend: "up", icon: DollarSign },
  { label: "Runway", value: "8.5 months", change: -0.5, trend: "down", icon: Home },
  { label: "Leads Today", value: 23, change: 45, trend: "up", icon: Target },
  { label: "Content Published", value: "5 this week", change: 2, trend: "up", icon: Megaphone },
];

export const mockAgentStatuses: AgentStatus[] = [
  { name: "CEO Agent", status: "active", lastAction: "Reviewed Q3 report", lastActionTime: "5 minutes ago", tasksToday: 12, icon: Briefcase },
  { name: "Sales Agent", status: "idle", lastAction: "Generated 20 leads", lastActionTime: "1 hour ago", tasksToday: 20, icon: Target },
  { name: "CMO Agent", status: "error", lastAction: "Failed to publish blog post", lastActionTime: "30 minutes ago", tasksToday: 5, icon: Megaphone },
  { name: "CFO Agent", status: "active", lastAction: "Analyzed monthly burn", lastActionTime: "10 minutes ago", tasksToday: 8, icon: DollarSign },
  { name: "HR Agent", status: "idle", lastAction: "Posted new job opening", lastActionTime: "2 hours ago", tasksToday: 3, icon: Users },
];

export const mockActivities: Activity[] = [
  { id: "1", agent: "Sales Agent", action: "Generated 20 new leads from SaaS industry.", timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), status: "success" },
  { id: "2", agent: "CMO Agent", action: "Scheduled blog post 'Future of AI in Business' for tomorrow.", timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000), status: "pending" },
  { id: "3", agent: "CFO Agent", action: "Identified $500/month savings in software subscriptions.", timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000), status: "success" },
  { id: "4", agent: "HR Agent", action: "Posted 'Senior AI Engineer' role on LinkedIn.", timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000), status: "success" },
  { id: "5", agent: "CEO Agent", action: "Reviewed weekly performance summary.", timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000), status: "success" },
];

export const mockLeads: Lead[] = [
  { id: "1", company_name: "InnovateX", contact_name: "Alice Smith", email: "alice@innovatex.com", status: "new", lead_score: 75, industry: "SaaS", created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) },
  { id: "2", company_name: "GlobalTech", contact_name: "Bob Johnson", email: "bob@globaltech.com", status: "contacted", lead_score: 82, industry: "Healthcare", created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) },
  { id: "3", company_name: "EcomSolutions", contact_name: "Charlie Brown", email: "charlie@ecomsolutions.com", status: "qualified", lead_score: 90, industry: "E-commerce", created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) },
  { id: "4", company_name: "DataDriven", contact_name: "Diana Prince", email: "diana@datadriven.com", status: "meeting_booked", lead_score: 88, industry: "SaaS", created_at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000) },
  { id: "5", company_name: "FutureAI", contact_name: "Eve Adams", email: "eve@futureai.com", status: "new", lead_score: 68, industry: "AI", created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) },
];

export const mockContent: Content[] = [
  { id: "1", title: "The Rise of AI in Business", content_type: "blog", status: "published", platform: "Website", scheduled_date: new Date(2024, 9, 1), performance_metrics: { views: 1200, clicks: 150, engagement: 0.12 } },
  { id: "2", title: "5 Tips for Q4 Sales", content_type: "social", status: "scheduled", platform: "LinkedIn", scheduled_date: new Date(2024, 9, 15), performance_metrics: {} },
  { id: "3", title: "Weekly Newsletter: AI Updates", content_type: "email", status: "draft", platform: "Mailchimp", scheduled_date: new Date(2024, 9, 20), performance_metrics: {} },
];

export const mockFinancials: Financials[] = [
  {
    id: "fin1",
    created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    current_balance: 150000,
    monthly_burn_rate: 15000,
    mrr_growth: 5,
    expenses: [
      { category: "Software", amount: 3000 },
      { category: "Salaries", amount: 8000 },
      { category: "Marketing", amount: 2000 },
      { category: "Office", amount: 1000 },
      { category: "Travel", amount: 500 },
    ],
    transactions: [
      { date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), description: "AWS Hosting", category: "Software", amount: -250 },
      { date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), description: "Salesforce Subscription", category: "Software", amount: -500 },
      { date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), description: "Client Payment (InnovateX)", category: "Revenue", amount: 5000 },
      { date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), description: "Google Ads Campaign", category: "Marketing", amount: -1000 },
      { date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), description: "Office Rent", category: "Office", amount: -1000 },
    ],
  },
];

export const mockJobPostings: JobPosting[] = [
  { id: "jp1", title: "Senior Software Engineer", department: "Engineering", location: "Remote", status: "open", applications_count: 45, posted_date: new Date(2024, 8, 1), experience_level: "senior" },
  { id: "jp2", title: "Product Manager", department: "Product", location: "New York", status: "open", applications_count: 22, posted_date: new Date(2024, 8, 10), experience_level: "mid" },
  { id: "jp3", title: "UX Designer", department: "Design", location: "Remote", status: "draft", applications_count: 0, posted_date: new Date(2024, 9, 5), experience_level: "junior" },
  { id: "jp4", title: "Marketing Specialist", department: "Marketing", location: "London", status: "closed", applications_count: 60, posted_date: new Date(2024, 7, 15), experience_level: "mid" },
];

export const mockApplications: Application[] = [
  { id: "app1", job_id: "jp1", applicant_name: "Emily White", status: "reviewed", applied_date: new Date(2024, 8, 5), score: 85 },
  { id: "app2", job_id: "jp1", applicant_name: "David Green", status: "interview", applied_date: new Date(2024, 8, 7), score: 92 },
  { id: "app3", job_id: "jp2", applicant_name: "Sarah Black", status: "new", applied_date: new Date(2024, 8, 12), score: 78 },
  { id: "app4", job_id: "jp4", applicant_name: "Michael Blue", status: "hired", applied_date: new Date(2024, 7, 20), score: 95 },
  { id: "app5", job_id: "jp1", applicant_name: "Jessica Red", status: "rejected", applied_date: new Date(2024, 8, 6), score: 60 },
];

export const mockHRMetrics: Metric[] = [
  { label: "Open Positions", value: mockJobPostings.filter(j => j.status === 'open').length, change: 1, trend: "up", icon: Briefcase },
  { label: "New Applications", value: mockApplications.filter(a => a.status === 'new').length, change: 15, trend: "up", icon: FileText },
  { label: "Interviews Scheduled", value: mockApplications.filter(a => a.status === 'interview').length, change: 5, trend: "up", icon: UserCheck },
];

export const mockCEOReports: CEOReport[] = [
  {
    id: "ceo1",
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
    summary: "Overall company performance for the last quarter shows strong growth in MRR and lead generation, but a slight increase in burn rate. Marketing efforts are yielding good results, while HR is actively filling key engineering roles.",
    key_insights: [
      "MRR increased by 12% quarter-over-quarter, exceeding targets.",
      "Sales generated 120 new qualified leads, a 15% increase.",
      "Monthly burn rate increased by 5% due to new hires and software investments.",
      "Content engagement metrics are positive, with blog views up 20%.",
      "Two critical senior engineering roles are still open, impacting product roadmap.",
    ],
    action_items: [
      "Review Q4 budget with CFO to optimize spending.",
      "Prioritize hiring for senior engineering roles with HR.",
      "Strategize with CMO on new content initiatives for Q1.",
      "Evaluate new sales tools to further boost lead qualification.",
    ],
  },
  {
    id: "ceo2",
    created_at: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000), // 9 days ago
    summary: "Last week's performance was stable. Sales hit targets, marketing campaigns are performing as expected, and financial health remains solid. HR is making progress on open roles.",
    key_insights: [
      "Sales team successfully closed 3 major deals.",
      "CMO launched a new social media campaign with good initial engagement.",
      "CFO confirmed healthy cash reserves for the next 8 months.",
      "HR has moved 5 candidates to the interview stage for open positions.",
    ],
    action_items: [
      "Follow up on the progress of the new social media campaign.",
      "Discuss potential new market expansion with the Sales Agent.",
      "Review the long-term financial projections with the CFO.",
    ],
  },
];