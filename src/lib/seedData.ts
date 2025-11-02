import { supabase } from './supabase';
import { format, addDays, subDays, addHours, subHours, subMinutes } from 'date-fns'; // Added subMinutes and subHours

// Helper to generate random dates within a range
const getRandomDate = (start: Date, end: Date) => {
  const diff = end.getTime() - start.getTime();
  const newDate = new Date(start.getTime() + Math.random() * diff);
  return newDate.toISOString();
};

// Helper to generate UUIDs
const generateUUID = () => crypto.randomUUID();

// Mock data for Metrics
const seedMetrics = async () => {
  const { data: existingMetrics } = await supabase.from('metrics').select('id');
  if (existingMetrics && existingMetrics.length > 0) {
    console.log('Metrics already exist, skipping seed.');
    return;
  }

  const metrics = [
    {
      id: generateUUID(), // Add explicit ID
      label: "Total Revenue",
      value: "$1.2M",
      change: 12.5,
      trend: "up",
      icon_name: "DollarSign",
      sparkline_data: Array.from({ length: 7 }).map((_, i) => ({ name: `Day ${i + 1}`, value: Math.floor(Math.random() * 100000) + 500000 })),
    },
    {
      id: generateUUID(), // Add explicit ID
      label: "New Customers",
      value: "345",
      change: 5.2,
      trend: "up",
      icon_name: "Users",
      sparkline_data: Array.from({ length: 7 }).map((_, i) => ({ name: `Day ${i + 1}`, value: Math.floor(Math.random() * 50) + 100 })),
    },
    {
      id: generateUUID(), // Add explicit ID
      label: "Active Projects",
      value: "18",
      change: 1.1,
      trend: "up",
      icon_name: "Briefcase",
      sparkline_data: Array.from({ length: 7 }).map((_, i) => ({ name: `Day ${i + 1}`, value: Math.floor(Math.random() * 5) + 10 })),
    },
    {
      id: generateUUID(), // Add explicit ID
      label: "Customer Churn",
      value: "2.1%",
      change: 0.3,
      trend: "down",
      icon_name: "Target",
      sparkline_data: Array.from({ length: 7 }).map((_, i) => ({ name: `Day ${i + 1}`, value: parseFloat((Math.random() * 1 + 1.5).toFixed(1)) })),
    },
  ];

  const { error } = await supabase.from('metrics').insert(metrics.map(m => ({
    ...m,
    updated_at: new Date().toISOString(),
    value: String(m.value), // Ensure value is stored as string
  })));
  if (error) console.error('Error seeding metrics:', error);
  else console.log('Metrics seeded successfully.');
};

// Mock data for Agent Statuses
const seedAgentStatuses = async () => {
  // Always clear existing data before re-seeding to ensure fresh, valid dates
  const { error: deleteError } = await supabase.from('agent_statuses').delete().neq('id', '0');
  if (deleteError) {
    console.error('Error clearing existing agent statuses:', deleteError);
  } else {
    console.log('Existing agent statuses cleared.');
  }

  const now = new Date();
  const statuses = [
    { id: generateUUID(), name: "CEO Agent", status: "active", last_action: "Generated quarterly report", last_action_time: subMinutes(now, 5).toISOString(), tasks_today: 3, icon_name: "Home" },
    { id: generateUUID(), name: "Sales Agent", status: "idle", last_action: "Awaiting new leads", last_action_time: subHours(now, 1).toISOString(), tasks_today: 12, icon_name: "Target" },
    { id: generateUUID(), name: "CMO Agent", status: "active", last_action: "Scheduled social media campaign", last_action_time: subMinutes(now, 20).toISOString(), tasks_today: 8, icon_name: "Megaphone" },
    { id: generateUUID(), name: "CFO Agent", status: "error", last_action: "Failed to reconcile accounts", last_action_time: subMinutes(now, 30).toISOString(), tasks_today: 5, icon_name: "DollarSign" },
    { id: generateUUID(), name: "HR Agent", status: "active", last_action: "Posted new job opening", last_action_time: subMinutes(now, 15).toISOString(), tasks_today: 4, icon_name: "Users" },
    { id: generateUUID(), name: "Google Calendar Agent", status: "active", last_action: "Booked team meeting", last_action_time: subMinutes(now, 10).toISOString(), tasks_today: 2, icon_name: "CalendarDays" },
    { id: generateUUID(), name: "Email Agent", status: "active", last_action: "Sent welcome email", last_action_time: subMinutes(now, 8).toISOString(), tasks_today: 7, icon_name: "Mail" },
  ];

  const { error } = await supabase.from('agent_statuses').insert(statuses);
  if (error) console.error('Error seeding agent statuses:', error);
  else console.log('Agent statuses seeded successfully. Inserted data:', statuses.map(s => s.name));
};

// Mock data for Agent Activity
const seedAgentActivity = async () => {
  const { data: existingActivity } = await supabase.from('agent_activity').select('id');
  if (existingActivity && existingActivity.length > 0) {
    console.log('Agent activity already exists, skipping seed.');
    return;
  }

  const now = new Date();
  const activities = [
    { id: generateUUID(), agent: "CEO Agent", action: "Generated Q3 Financial Report", timestamp: getRandomDate(subDays(now, 2), subHours(now, 1)), status: "success", details: "Report covers revenue, expenses, and profit margins." },
    { id: generateUUID(), agent: "Sales Agent", action: "Generated 50 new leads for SaaS industry", timestamp: getRandomDate(subDays(now, 1), subHours(now, 3)), status: "success", details: "Leads sourced from LinkedIn Sales Navigator." },
    { id: generateUUID(), agent: "CMO Agent", action: "Scheduled 'Winter Campaign' on Instagram", timestamp: getRandomDate(addHours(now, 1), addHours(now, 5)), status: "pending", details: "Awaiting final asset approval from design team." },
    { id: generateUUID(), agent: "CFO Agent", action: "Attempted to reconcile Stripe payments", timestamp: getRandomDate(subHours(now, 6), subHours(now, 2)), status: "failed", details: "API connection error with Stripe. Retrying in 10 minutes." },
    { id: generateUUID(), agent: "HR Agent", action: "Posted 'Senior Software Engineer' job", timestamp: getRandomDate(subDays(now, 3), subDays(now, 1)), status: "success", details: "Job posted on LinkedIn and company website." },
    { id: generateUUID(), agent: "Sales Agent", action: "Contacted 10 qualified leads", timestamp: getRandomDate(subHours(now, 10), subHours(now, 5)), status: "success", details: "Sent personalized email sequences." },
    { id: generateUUID(), agent: "CMO Agent", action: "Analyzed blog post performance", timestamp: getRandomDate(subDays(now, 5), subDays(now, 2)), status: "success", details: "Identified top 3 performing articles for promotion." },
    { id: generateUUID(), agent: "Google Calendar Agent", action: "Booked 'Project X Kickoff' meeting", timestamp: getRandomDate(subHours(now, 4), subHours(now, 2)), status: "success", details: "Meeting with John Doe and Jane Smith." },
    { id: generateUUID(), agent: "Email Agent", action: "Sent 'Follow-up on Proposal' email", timestamp: getRandomDate(subHours(now, 3), subHours(now, 1)), status: "success", details: "Sent to client@example.com." },
  ];

  const { error } = await supabase.from('agent_activity').insert(activities);
  if (error) console.error('Error seeding agent activity:', error);
  else console.log('Agent activity seeded successfully.');
};

// Mock data for Sales Leads
const seedSalesLeads = async () => {
  const { data: existingLeads } = await supabase.from('sales_leads').select('id');
  if (existingLeads && existingLeads.length > 0) { // Corrected typo here
    console.log('Sales leads already exist, skipping seed.');
    return;
  }

  const now = new Date();
  const leads = [
    { id: generateUUID(), company_name: "InnovateCorp", contact_name: "Alice Smith", email: "alice@innovatecorp.com", status: "new", lead_score: 75, industry: "SaaS", created_at: getRandomDate(subDays(now, 3), subHours(now, 1)) },
    { id: generateUUID(), company_name: "GlobalTech", contact_name: "Bob Johnson", email: "bob@globaltech.com", status: "contacted", lead_score: 82, industry: "Fintech", created_at: getRandomDate(subDays(now, 5), subDays(now, 2)) },
    { id: generateUUID(), company_name: "HealthBridge", contact_name: "Carol White", email: "carol@healthbridge.com", status: "qualified", lead_score: 90, industry: "Healthcare", created_at: getRandomDate(subDays(now, 1), subHours(now, 3)) },
    { id: generateUUID(), company_name: "EcomSolutions", contact_name: "David Green", email: "david@ecomsolutions.com", status: "meeting_booked", lead_score: 88, industry: "E-commerce", created_at: getRandomDate(subHours(now, 10), subHours(now, 5)) },
    { id: generateUUID(), company_name: "FutureAI", contact_name: "Eve Black", email: "eve@futureai.com", status: "new", lead_score: 65, industry: "AI", created_at: getRandomDate(subDays(now, 7), subDays(now, 4)) },
    { id: generateUUID(), company_name: "DataDriven Inc.", contact_name: "Frank Blue", email: "frank@datadriven.com", status: "contacted", lead_score: 78, industry: "SaaS", created_at: getRandomDate(subDays(now, 2), subHours(now, 6)) },
  ];

  const { error } = await supabase.from('sales_leads').insert(leads);
  if (error) console.error('Error seeding sales leads:', error);
  else console.log('Sales leads seeded successfully.');
};

// Mock data for Content Queue
const seedContentQueue = async () => {
  const { data: existingContent } = await supabase.from('content_queue').select('id');
  if (existingContent && existingContent.length > 0) {
    console.log('Content queue already exists, skipping seed.');
    return;
  }

  const now = new Date();

  const content = [
    {
      id: generateUUID(),
      title: "The Future of AI in Business",
      content_type: "blog",
      status: "published",
      platform: "Website",
      scheduled_date: getRandomDate(subDays(now, 10), subDays(now, 5)), // Published last week
      performance_metrics: { views: 1500, clicks: 120, engagement: 0.08 },
    },
    {
      id: generateUUID(),
      title: "Boost Your Productivity with FounderOS",
      content_type: "social",
      status: "scheduled",
      platform: "LinkedIn",
      scheduled_date: getRandomDate(addHours(now, 1), addHours(now, 5)), // Scheduled for today
      performance_metrics: { views: 0, clicks: 0, engagement: 0 },
    },
    {
      id: generateUUID(),
      title: "Q4 Marketing Strategy Overview",
      content_type: "email",
      status: "draft",
      platform: "Mailchimp",
      scheduled_date: getRandomDate(addDays(now, 2), addDays(now, 4)), // Draft for next week
      performance_metrics: { views: 0, clicks: 0, engagement: 0 },
    },
    {
      id: generateUUID(),
      title: "Understanding SaaS Metrics",
      content_type: "blog",
      status: "published",
      platform: "Website",
      scheduled_date: getRandomDate(subDays(now, 3), subHours(now, 12)), // Published a few days ago
      performance_metrics: { views: 800, clicks: 70, engagement: 0.09 },
    },
    {
      id: generateUUID(),
      title: "New Feature Announcement!",
      content_type: "social",
      status: "published",
      platform: "Twitter",
      scheduled_date: getRandomDate(subHours(now, 24), subHours(now, 1)), // Published yesterday/today
      performance_metrics: { views: 2000, clicks: 250, engagement: 0.12 },
    },
    {
      id: generateUUID(),
      title: "Upcoming Webinar Promotion",
      content_type: "social",
      status: "scheduled",
      platform: "Facebook",
      scheduled_date: getRandomDate(addDays(now, 1), addDays(now, 1)), // Scheduled for tomorrow
      performance_metrics: { views: 0, clicks: 0, engagement: 0 },
    },
    {
      id: generateUUID(),
      title: "Monthly Newsletter Draft",
      content_type: "email",
      status: "draft",
      platform: "Mailchimp",
      scheduled_date: getRandomDate(addDays(now, 7), addDays(now, 10)), // Draft for next month
      performance_metrics: { views: 0, clicks: 0, engagement: 0 },
    },
  ];

  const { error } = await supabase.from('content_queue').insert(content);
  if (error) console.error('Error seeding content queue:', error);
  else console.log('Content queue seeded successfully.');
};

// Mock data for Financials
const seedFinancials = async () => {
  const { data: existingFinancials } = await supabase.from('financials').select('id');
  if (existingFinancials && existingFinancials.length > 0) {
    console.log('Financials already exist, skipping seed.');
    return;
  }

  const now = new Date();
  const financials = [
    {
      id: generateUUID(),
      created_at: getRandomDate(subDays(now, 1), subHours(now, 1)),
      current_balance: 1250000,
      monthly_burn_rate: 80000,
      mrr_growth: 5.2,
      expenses: [
        { category: "Salaries", amount: 50000 },
        { category: "Marketing", amount: 15000 },
        { category: "Software", amount: 10000 },
        { category: "Office Rent", amount: 5000 },
      ],
      transactions: [
        { date: getRandomDate(subHours(now, 5), subHours(now, 2)), description: "Software Subscription Renewal", category: "Software", amount: -1200 },
        { date: getRandomDate(subHours(now, 10), subHours(now, 6)), description: "Client Payment - Project Alpha", category: "Revenue", amount: 25000 },
        { date: getRandomDate(subDays(now, 1), subHours(now, 12)), description: "Marketing Campaign Spend", category: "Marketing", amount: -3000 },
        { date: getRandomDate(subDays(now, 2), subDays(now, 1)), description: "Employee Salary - Jane Doe", category: "Salaries", amount: -5000 },
        { date: getRandomDate(subDays(now, 3), subDays(now, 2)), description: "Office Supplies", category: "Office", amount: -300 },
      ],
    },
  ];

  const { error } = await supabase.from('financials').insert(financials);
  if (error) console.error('Error seeding financials:', error);
  else console.log('Financials seeded successfully.');
};

// Mock data for Job Postings
const seedJobPostings = async () => {
  const { data: existingPostings } = await supabase.from('job_postings').select('id');
  if (existingPostings && existingPostings.length > 0) {
    console.log('Job postings already exist, skipping seed.');
    return;
  }

  const now = new Date();
  const postings = [
    {
      id: generateUUID(),
      title: "Senior Software Engineer",
      department: "Engineering",
      location: "Remote",
      status: "open",
      applications_count: 15,
      posted_date: getRandomDate(subDays(now, 7), subDays(now, 3)),
      platforms: ["LinkedIn", "Website"],
      description: "We are looking for a talented Senior Software Engineer...",
      experience_level: "senior",
    },
    {
      id: generateUUID(),
      title: "Product Manager",
      department: "Product",
      location: "New York",
      status: "open",
      applications_count: 8,
      posted_date: getRandomDate(subDays(now, 10), subDays(now, 5)),
      platforms: ["LinkedIn"],
      description: "Join our product team to shape the future of our platform...",
      experience_level: "mid",
    },
    {
      id: generateUUID(),
      title: "UI/UX Designer",
      department: "Design",
      location: "Remote",
      status: "draft",
      applications_count: 0,
      posted_date: getRandomDate(subDays(now, 2), subHours(now, 1)),
      platforms: [],
      description: "Help us create intuitive and beautiful user experiences...",
      experience_level: "junior",
    },
  ];

  const { error } = await supabase.from('job_postings').insert(postings);
  if (error) console.error('Error seeding job postings:', error);
  else console.log('Job postings seeded successfully.');
};

// Mock data for Applications
const seedApplications = async () => {
  const { data: jobPostings } = await supabase.from('job_postings').select('id, title');
  const seniorSWEJobId = jobPostings?.find(job => job.title === "Senior Software Engineer")?.id;
  const productManagerJobId = jobPostings?.find(job => job.title === "Product Manager")?.id;

  const { data: existingApplications } = await supabase.from('applications').select('id');
  if (existingApplications && existingApplications.length > 0) {
    console.log('Applications already exist, skipping seed.');
    return;
  }

  const now = new Date();
  const applications = [
    { id: generateUUID(), job_id: seniorSWEJobId || 'unknown-job-id-1', applicant_name: "Candidate One", status: "new", applied_date: getRandomDate(subHours(now, 5), subHours(now, 1)), score: 85 },
    { id: generateUUID(), job_id: seniorSWEJobId || 'unknown-job-id-1', applicant_name: "Candidate Two", status: "reviewed", applied_date: getRandomDate(subDays(now, 1), subHours(now, 10)), score: 78 },
    { id: generateUUID(), job_id: productManagerJobId || 'unknown-job-id-2', applicant_name: "Candidate Three", status: "interview", applied_date: getRandomDate(subDays(now, 2), subDays(now, 1)), score: 92 },
    { id: generateUUID(), job_id: seniorSWEJobId || 'unknown-job-id-1', applicant_name: "Candidate Four", status: "rejected", applied_date: getRandomDate(subDays(now, 5), subDays(now, 3)), score: 60 },
    { id: generateUUID(), job_id: productManagerJobId || 'unknown-job-id-2', applicant_name: "Candidate Five", status: "hired", applied_date: getRandomDate(subDays(now, 7), subDays(now, 4)), score: 95 },
  ];

  const { error } = await supabase.from('applications').insert(applications);
  if (error) console.error('Error seeding applications:', error);
  else console.log('Applications seeded successfully.');
};

// Mock data for CEO Reports
const seedCEOReports = async () => {
  const { data: existingReports } = await supabase.from('ceo_reports').select('id');
  if (existingReports && existingReports.length > 0) {
    console.log('CEO reports already exist, skipping seed.');
    return;
  }

  const now = new Date();
  const reports = [
    {
      id: generateUUID(),
      created_at: getRandomDate(subDays(now, 1), subHours(now, 1)),
      summary: "The company experienced strong growth in Q3, driven by new product launches and effective marketing campaigns. Revenue exceeded targets by 12%.",
      key_insights: [
        "Product-market fit for new features is excellent.",
        "Customer acquisition cost decreased by 8% this quarter.",
        "Operational efficiency improved, leading to higher profit margins.",
      ],
      action_items: [
        "Expand into new international markets.",
        "Invest further in AI-driven automation for customer support.",
        "Recruit 5 senior engineers by end of Q4.",
      ],
    },
    {
      id: generateUUID(),
      created_at: getRandomDate(subDays(now, 30), subDays(now, 15)),
      summary: "Q2 performance showed steady progress, with key initiatives in product development nearing completion. Market feedback remains positive.",
      key_insights: [
        "Beta testing for upcoming features received positive feedback.",
        "Competitor analysis indicates a strong market position.",
      ],
      action_items: [
        "Finalize Q3 product roadmap.",
        "Initiate partnership discussions with key industry players.",
      ],
    },
  ];

  const { error } = await supabase.from('ceo_reports').insert(reports);
  if (error) console.error('Error seeding CEO reports:', error);
  else console.log('CEO reports seeded successfully.');
};

// Mock data for General Reports
const seedReports = async () => {
  const { data: existingReports } = await supabase.from('reports').select('id');
  if (existingReports && existingReports.length > 0) {
    console.log('General reports already exist, skipping seed.');
    return;
  }

  const now = new Date();
  const reports = [
    {
      id: generateUUID(),
      created_at: getRandomDate(subDays(now, 1), subHours(now, 1)),
      report_type: "Financial",
      report_period: "Monthly - October 2024",
      content: "This report details the financial performance for October 2024, including revenue, expenses, and cash flow. Key highlights include a 10% increase in subscription revenue and a 5% reduction in operational costs.",
    },
    {
      id: generateUUID(),
      created_at: getRandomDate(subDays(now, 3), subDays(now, 1)),
      report_type: "Marketing",
      report_period: "Weekly - Week 42",
      content: "Weekly marketing report for Week 42. Social media engagement saw a 15% increase, and our latest blog post garnered 500 new unique visitors. Next steps involve A/B testing ad creatives.",
    },
  ];

  const { error } = await supabase.from('reports').insert(reports);
  if (error) console.error('Error seeding general reports:', error);
  else console.log('Reports seeded successfully.');
};

// Mock data for Chat Messages (optional, can be empty)
const seedChatMessages = async () => {
  const { data: existingMessages } = await supabase.from('chat_messages').select('id');
  if (existingMessages && existingMessages.length > 0) {
    console.log('Chat messages already exist, skipping seed.');
    return;
  }

  const now = new Date();
  const messages = [
    { id: generateUUID(), role: "user", content: "Hello Jarvis, what's the current MRR?", timestamp: getRandomDate(subHours(now, 2), subHours(now, 1)) },
    { id: generateUUID(), role: "assistant", content: "Our current Monthly Recurring Revenue (MRR) is $150,000, representing a 5.2% growth this month.", timestamp: getRandomDate(subHours(now, 1), subHours(now, 0.5)) },
    { id: generateUUID(), role: "user", content: "Can you generate 10 leads for the AI industry?", timestamp: getRandomDate(subHours(now, 0.5), subMinutes(now, 15)) },
    { id: generateUUID(), role: "assistant", content: "Generating 10 leads for the AI industry now. I'll let you know once they are ready!", timestamp: getRandomDate(subMinutes(now, 10), subMinutes(now, 5)) },
  ];

  const { error } = await supabase.from('chat_messages').insert(messages);
  if (error) console.error('Error seeding chat messages:', error);
  else console.log('Chat messages seeded successfully.');
};


export const seedAllData = async () => {
  console.log('Starting data seeding...');
  await seedMetrics();
  await seedAgentStatuses();
  await seedAgentActivity();
  await seedSalesLeads();
  await seedContentQueue();
  await seedFinancials();
  await seedJobPostings();
  await seedApplications();
  await seedCEOReports();
  await seedReports();
  await seedChatMessages();
  console.log('Data seeding complete!');
};