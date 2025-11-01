import { Activity, AgentActionCard, QuickStat, NewsItem, Priority, Goal, Competitor } from "@/types";
import { addMinutes, addHours, addDays, subDays, format } from 'date-fns';
import { iconMap } from './iconMap'; // Import iconMap
import { toast } from 'sonner'; // Import toast for real-time simulation

// Helper to get a random date within the last few days
const getRandomRecentDate = (daysAgo: number = 7) => {
  const now = new Date();
  const randomOffset = Math.random() * daysAgo * 24 * 60 * 60 * 1000;
  return new Date(now.getTime() - randomOffset);
};

// Helper functions for activity generation
const getAgentIcon = (agentName: string) => {
  switch (agentName) {
    case 'Social': return iconMap.Megaphone;
    case 'Sales': return iconMap.Target;
    case 'HR': return iconMap.Users;
    case 'CEO': return iconMap.CalendarDays;
    case 'Creative': return iconMap.Sparkles;
    case 'Finance': return iconMap.DollarSign;
    default: return iconMap.Home;
  }
};

const getAgentColor = (agentName: string) => {
  switch (agentName) {
    case 'Social': return 'bg-purple-500';
    case 'Sales': return 'bg-blue-500';
    case 'HR': return 'bg-orange-500';
    case 'CEO': return 'bg-green-500';
    case 'Creative': return 'bg-pink-500';
    case 'Finance': return 'bg-teal-500';
    default: return 'bg-gray-500';
  }
};

const generateDetails = (agent: string, action: string): string | undefined => {
  if (agent === 'Sales' && action.includes('leads')) return 'Healthcare industry • Average score: 76';
  if (agent === 'Social' && action.includes('Twitter')) return '"5 AI Tools Every Founder Needs" - 847 impressions';
  if (agent === 'Finance' && action.includes('invoice')) return 'Total: $12,450 • Payment reminders scheduled';
  return undefined;
};

const getActionType = (action: string): Activity['actionType'] => {
  if (action.includes('post') || action.includes('Published') || action.includes('thread')) return 'post';
  if (action.includes('leads') || action.includes('phone calls')) return 'lead_gen';
  if (action.includes('email')) return 'email';
  if (action.includes('job') || action.includes('resumes') || action.includes('interview') || action.includes('offer')) return 'job_post';
  if (action.includes('meeting') || action.includes('reminder') || action.includes('calendar') || action.includes('focus time')) return 'meeting';
  if (action.includes('design') || action.includes('banner') || action.includes('image') || action.includes('thumbnail')) return 'design';
  if (action.includes('invoice') || action.includes('expenses') || action.includes('runway') || action.includes('subscription')) return 'finance';
  return 'other';
};

// --- Mock Data Generators ---

export const generateMockActivities = (count: number): Activity[] => {
  const agents = ['Social', 'Sales', 'HR', 'CEO', 'Creative', 'Finance'];
  const actionsMap = {
    Social: ['Posted to Twitter', 'Published on LinkedIn', 'Scheduled Instagram post', 'Created thread'],
    Sales: ['Generated leads', 'Sent email campaign', 'Made phone calls', 'Booked meeting'],
    HR: ['Posted job listing', 'Screened resumes', 'Scheduled interview', 'Sent offer letter'],
    CEO: ['Scheduled meeting', 'Set reminder', 'Blocked focus time', 'Updated calendar'],
    Creative: ['Generated ad designs', 'Created banner', 'Designed social image', 'Made video thumbnail'],
    Finance: ['Sent invoice', 'Tracked expenses', 'Updated runway', 'Cut subscription']
  };

  const activities: Activity[] = [];
  for (let i = 0; i < count; i++) {
    const agentKey = agents[Math.floor(Math.random() * agents.length)];
    const agentName = `${agentKey} Agent`;
    const agentActions = actionsMap[agentKey as keyof typeof actionsMap];
    const action = agentActions[Math.floor(Math.random() * agentActions.length)];

    activities.push({
      id: `activity-${i}-${Date.now()}`,
      agent: agentName,
      agentIcon: getAgentIcon(agentKey),
      agentColor: getAgentColor(agentKey),
      action,
      details: generateDetails(agentKey, action),
      timestamp: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000), // Last 7 days
      status: Math.random() > 0.1 ? 'success' : 'pending', // 90% success, 10% pending
      actionType: getActionType(action)
    });
  }

  return activities.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
};

export const generateMockNews = (count: number): NewsItem[] => {
  const categories = ['startup', 'tech', 'funding', 'ai', 'market', 'your_industry'];
  const sources = ['TechCrunch', 'VentureBeat', 'The Verge', 'Hacker News', 'Forbes', 'Industry Insider'];
  const headlines = [
    'OpenAI announces GPT-5 with breakthrough capabilities',
    'Series A funding down 40% year-over-year',
    'New AI regulations approved in European Union',
    'Startup valuations continue to normalize',
    'Remote work trend reverses as offices reopen',
    'Your Industry: Key Player X launches new product line',
    'Google DeepMind achieves new AI milestone',
    'Seed funding remains resilient despite market shifts',
    'The rise of no-code platforms for founders',
    'Cybersecurity threats on the rise for startups',
    'E-commerce growth slows, focus shifts to retention',
    'Biotech innovations attracting record investments',
    'Future of work: hybrid models dominate discussion',
    'Decentralized finance (DeFi) gains mainstream traction',
    'Impact of global supply chain issues on tech manufacturing',
    'New report highlights mental health challenges for founders',
    'Sustainable tech solutions gain investor interest',
    'The evolving landscape of venture debt',
    'AI ethics and responsible development in focus',
    'Consumer spending habits post-pandemic',
  ];

  const newsItems: NewsItem[] = [];
  for (let i = 0; i < count; i++) {
    const title = headlines[i % headlines.length]; // Cycle through headlines if count > headlines.length
    const category = categories[Math.floor(Math.random() * categories.length)] as NewsItem['category'];
    const source = sources[Math.floor(Math.random() * sources.length)];
    const publishedAt = new Date(Date.now() - Math.random() * 3 * 24 * 60 * 60 * 1000); // Last 3 days

    newsItems.push({
      id: `news-${i}-${Date.now()}`,
      title,
      source,
      category,
      summary: `A brief summary of the article "${title}". It discusses recent developments in the ${category} sector and its implications for businesses.`,
      url: `https://example.com/article-${i}`,
      publishedAt,
      relevance: Math.floor(Math.random() * 100),
      isSaved: Math.random() > 0.8, // 20% chance of being saved
    });
  }
  return newsItems.sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime()).slice(0, count);
};

export const generateMockPriorities = (count: number): Priority[] => {
  const levels: Priority['level'][] = ['urgent', 'important', 'opportunity'];
  const titles = [
    "Your runway is below 9 months",
    "3 hot leads haven't been followed up",
    "Your last post got 2x engagement",
    "Critical security update required for backend",
    "Team morale survey results are in",
    "New competitor launched a similar product",
    "Opportunity to speak at industry conference",
    "High-value client expressing dissatisfaction",
  ];
  const descriptions = [
    "Immediate action needed to extend cash runway and ensure business continuity.",
    "These leads are highly qualified and require prompt attention to convert.",
    "Leverage this success by creating more content on similar topics or platforms.",
    "Failure to update could lead to vulnerabilities. Schedule maintenance ASAP.",
    "Review feedback to address concerns and improve team satisfaction.",
    "Analyze their offering and strategize a response to maintain market share.",
    "This could significantly boost brand visibility and attract new customers.",
    "Address their concerns proactively to prevent churn and maintain reputation.",
  ];

  const priorities: Priority[] = [];
  for (let i = 0; i < count; i++) {
    const level = levels[Math.floor(Math.random() * levels.length)];
    const title = titles[i % titles.length];
    const description = descriptions[i % descriptions.length];

    const actions = [];
    if (level === 'urgent') {
      actions.push({ label: "Take Action", onClick: () => console.log("Urgent action!"), variant: 'destructive' });
    } else if (level === 'important') {
      actions.push({ label: "Review Now", onClick: () => console.log("Important review!") });
    } else {
      actions.push({ label: "Explore", onClick: () => console.log("Explore opportunity!") });
    }
    actions.push({ label: "Delegate", onClick: () => console.log("Delegate task!"), variant: 'outline' });

    priorities.push({
      id: `priority-${i}-${Date.now()}`,
      level,
      title,
      description,
      actions,
      isDismissed: Math.random() > 0.9, // 10% chance of being dismissed
    });
  }
  return priorities;
};

export const generateMockGoals = (count: number): Goal[] => {
  const statuses: Goal['status'][] = ['on_track', 'behind', 'at_risk'];
  const units = ['$', 'leads', 'tasks', 'hires', 'progress'];
  const names = [
    "Achieve $15,000 MRR",
    "Hire 2 Senior Engineers",
    "Launch new feature X",
    "Increase website traffic by 20%",
    "Reduce monthly burn by 10%",
    "Secure 5 strategic partnerships",
    "Improve customer satisfaction score to 90%",
  ];

  const goals: Goal[] = [];
  for (let i = 0; i < count; i++) {
    const name = names[i % names.length];
    const unit = units[Math.floor(Math.random() * units.length)];
    const target = unit === '$' ? Math.floor(Math.random() * 10000) + 10000 :
                   unit === 'leads' ? Math.floor(Math.random() * 50) + 100 :
                   unit === 'tasks' ? Math.floor(Math.random() * 100) + 200 :
                   unit === 'hires' ? Math.floor(Math.random() * 2) + 1 :
                   100; // progress
    const current = Math.floor(Math.random() * target * 0.8) + (target * 0.2); // 20-80% of target
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const deadline = addDays(new Date(), Math.floor(Math.random() * 60) + 10); // 10-70 days from now

    goals.push({
      id: `goal-${i}-${Date.now()}`,
      name,
      target,
      current,
      unit,
      status,
      deadline,
    });
  }
  return goals;
};


// --- Agent Action Cards ---
export const mockAgentActionCards: AgentActionCard[] = [
  {
    id: "agent-social",
    agent: "Social Media Agent",
    icon: iconMap.Megaphone,
    gradient: "from-purple-500 to-purple-700",
    title: "Build My Social Presence",
    description: "Create posts, generate images, publish automatically",
    lastActivity: "Posted to Twitter",
    lastActivityTime: addHours(new Date(), -2),
    buttonText: "Create Content",
    path: "/cmoagent",
  },
  {
    agent: "Sales Agent",
    icon: iconMap.Target,
    gradient: "from-blue-500 to-blue-700",
    title: "Get Me New Leads",
    description: "Find prospects, send emails, make AI calls",
    lastActivity: "Generated 20 leads",
    lastActivityTime: addHours(new Date(), -5),
    buttonText: "Generate Leads",
    path: "/salesagent",
  },
  {
    agent: "HR Agent",
    icon: iconMap.Users,
    gradient: "from-orange-500 to-orange-700",
    title: "Help Me Hire",
    description: "Post jobs, screen resumes, find candidates",
    lastActivity: "Screened 5 resumes",
    lastActivityTime: addHours(new Date(), -1),
    buttonText: "Post a Job",
    path: "/hragent",
  },
  {
    agent: "CEO Assistant",
    icon: iconMap.CalendarDays,
    gradient: "from-green-500 to-green-700",
    title: "Manage My Schedule",
    description: "Book meetings, set reminders, organize calendar",
    lastActivity: "Scheduled meeting",
    lastActivityTime: addMinutes(new Date(), -30),
    buttonText: "Schedule Something",
    path: "/ceoagent",
  },
  {
    agent: "Creative Agent",
    icon: iconMap.Sparkles,
    gradient: "from-pink-500 to-pink-700",
    title: "Create Marketing Assets",
    description: "Design ads, banners, social images",
    lastActivity: "Generated 3 ad designs",
    lastActivityTime: addHours(new Date(), -3),
    buttonText: "Design Something",
    path: "/cmoagent", // Creative agent actions might live under CMO for now
  },
  {
    agent: "Finance Agent",
    icon: iconMap.DollarSign,
    gradient: "from-teal-500 to-teal-700",
    title: "Track My Money",
    description: "Monitor expenses, send invoices, watch runway",
    lastActivity: "Calculated runway",
    lastActivityTime: addHours(new Date(), -6),
    buttonText: "Check Finances",
    path: "/cfoagent",
  },
];

// --- Quick Stats ---
export const mockQuickStats: QuickStat[] = [
  { label: "Active Campaigns", value: 3, icon: iconMap.Megaphone, path: "/cmoagent" },
  { label: "Leads This Week", value: 87, icon: iconMap.Target, path: "/salesagent" },
  { label: "Posts Scheduled", value: 12, icon: iconMap.CalendarDays, path: "/cmoagent" },
  { label: "Open Applications", value: 23, icon: iconMap.Users, path: "/hragent" },
  { label: "Meetings Today", value: 2, icon: iconMap.CalendarDays, path: "/ceoagent" },
  { label: "Unpaid Invoices", value: 5, icon: iconMap.DollarSign, path: "/cfoagent" },
];

// --- CEO Dashboard Mock Data (updated to use new types) ---
export const mockCEOMetrics = [
  {
    label: "Runway",
    value: "8.5 months",
    trendText: "↓ 0.5 months from last month",
    trendColor: "text-fos-yellow",
    chartData: Array.from({ length: 7 }).map((_, i) => ({ name: `W${i + 1}`, value: parseFloat((Math.random() * 2 + 8).toFixed(1)) })),
    chartColor: "#f59e0b", // fos-yellow
    path: "/cfoagent",
  },
  {
    label: "MRR",
    value: "$12,450",
    trendText: "↑ 12% from last month",
    trendColor: "text-fos-green",
    chartData: Array.from({ length: 7 }).map((_, i) => ({ name: `W${i + 1}`, value: Math.floor(Math.random() * 2000) + 10000 })),
    chartColor: "#10b981", // fos-green
    path: "/cfoagent",
  },
  {
    label: "Team Productivity",
    value: "142 tasks completed",
    trendText: "This week by AI agents",
    trendColor: "text-fos-blue",
    chartData: [
      { name: 'Sales', value: 40 },
      { name: 'CMO', value: 55 },
      { name: 'HR', value: 20 },
      { name: 'CEO', value: 27 },
    ],
    chartColor: "#3b82f6", // fos-blue
    path: "/", // Link to dashboard activity feed
  },
  {
    label: "Growth Score",
    value: "78/100",
    trendText: "Based on key metrics",
    trendColor: "text-purple-500",
    chartData: Array.from({ length: 7 }).map((_, i) => ({ name: `W${i + 1}`, value: Math.floor(Math.random() * 10) + 70 })),
    chartColor: "#a855f7", // purple-500
    path: "/ceodashboard",
  },
];

export const mockUpcomingEvents = [
  {
    id: "e1",
    time: "10:00 AM",
    title: "Team Standup",
    participants: ["Alice", "Bob", "Charlie"],
    isVideoCall: true,
    joinUrl: "#",
  },
  {
    id: "e2",
    time: "02:00 PM",
    title: "Investor Update Call",
    participants: ["Investor A", "Investor B"],
    isVideoCall: true,
    joinUrl: "#",
  },
  {
    id: "e3",
    time: "04:30 PM",
    title: "Product Brainstorm Session",
    participants: ["Dev Team", "Design Team"],
    isVideoCall: false,
  },
];

export const mockMarketInsights = [
  {
    id: "mi1",
    title: "Average Startup Runway",
    description: "Your industry's average cash runway is 10.2 months.",
    chartData: [
      { name: 'Q1', value: 11 },
      { name: 'Q2', value: 10.5 },
      { name: 'Q3', value: 10.2 },
    ],
    chartColor: "#3b82f6",
    source: "Based on 1,247 similar startups",
  },
  {
    id: "mi2",
    title: "Typical MRR Growth Rates",
    description: "Median MRR growth for similar startups is 8% per month.",
    chartData: [
      { name: 'Jan', value: 7 },
      { name: 'Feb', value: 8 },
      { name: 'Mar', value: 8.5 },
    ],
    chartColor: "#10b981",
    source: "Based on 1,247 similar startups",
  },
];

export const mockRecommendations = [
  {
    id: "rec1",
    title: "Post on LinkedIn this week",
    why: "Your last LinkedIn post got 3x engagement compared to other platforms.",
    buttonText: "Generate Post",
    buttonAction: () => console.log("Generate LinkedIn post"),
  },
  {
    id: "rec2",
    title: "Follow up with warm leads",
    why: "5 leads opened your email but didn't reply. A quick nudge could convert them.",
    buttonText: "Send Follow-ups",
    buttonAction: () => console.log("Send follow-up emails"),
  },
  {
    id: "rec3",
    title: "Review your SaaS subscriptions",
    why: "You're spending $1,200/mo on tools. There might be opportunities to consolidate or cut costs.",
    buttonText: "Audit Tools",
    buttonAction: () => console.log("Audit SaaS tools"),
  },
];

export const mockFounderResources = [
  {
    id: "res1",
    title: "YC Startup Library: How to Build a Product",
    description: "Essential guide from Y Combinator on product development.",
    url: "https://www.ycombinator.com/library/4-how-to-build-a-product",
    category: "article",
  },
  {
    id: "res2",
    title: "Acquired Podcast: Stripe",
    description: "Deep dive into the history and strategy of Stripe.",
    url: "https://www.acquired.fm/episodes/stripe",
    category: "podcast",
  },
  {
    id: "res3",
    title: "Notion Startup OS Template",
    description: "A comprehensive Notion template for managing your startup.",
    url: "#",
    category: "template",
  },
  {
    id: "res4",
    title: "Indie Hackers Community",
    description: "Connect with other bootstrapped founders.",
    url: "https://www.indiehackers.com/",
    category: "community",
  },
];

export const mockWeeklyReportHighlights = [
  { id: "wh1", text: "Generated 87 new leads" },
  { id: "wh2", text: "Published 12 pieces of content" },
  { id: "wh3", text: "Booked 3 demo calls" },
  { id: "wh4", text: "Saved $450 in expenses" },
];

export const mockCompetitors = [
  {
    id: "c1",
    name: "Competitor A",
    logoUrl: "/placeholder.svg",
    recentActivity: "Raised $10M Series B funding",
    lastUpdated: subDays(new Date(), 3),
  },
  {
    id: "c2",
    name: "Competitor B",
    logoUrl: "/placeholder.svg",
    recentActivity: "Launched new AI-powered analytics feature",
    lastUpdated: subDays(new Date(), 1),
  },
  {
    id: "c3",
    name: "Competitor C",
    logoUrl: "/placeholder.svg",
    recentActivity: "Hired new Head of Marketing",
    lastUpdated: subDays(new Date(), 7),
  },
];