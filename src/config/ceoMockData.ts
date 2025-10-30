import { CEOMetric, PriorityItem, UpcomingEvent, NewsItem, MarketInsight, RecommendationItem, FounderResource, WeeklyReportHighlight, Goal, Competitor } from '@/types';
import { addDays, subDays, addHours, format } from 'date-fns';

// Helper to generate random dates
const getRandomDate = (start: Date, end: Date) => {
  const diff = end.getTime() - start.getTime();
  const newDate = new Date(start.getTime() + Math.random() * diff);
  return newDate;
};

// --- CEO Metrics ---
export const mockCEOMetrics: CEOMetric[] = [
  {
    label: "Runway",
    value: "8.5 months",
    trendText: "↓ 0.5 months from last month",
    trendColor: "text-fos-yellow",
    chartData: Array.from({ length: 7 }).map((_, i) => ({ name: `W${i + 1}`, value: Math.floor(Math.random() * 2) + 8 })),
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

// --- Today's Focus ---
export const mockPriorities: PriorityItem[] = [
  {
    id: "p1",
    level: "urgent",
    title: "Your runway is below 9 months",
    suggestedActions: [
      "Review and cut unnecessary expenses",
      "Speed up sales pipeline",
      "Consider fundraising",
    ],
    buttonText: "Take Action",
    buttonAction: () => console.log("Taking action on runway"),
  },
  {
    id: "p2",
    level: "important",
    title: "3 hot leads haven't been followed up",
    suggestedActions: [],
    buttonText: "View Leads",
    buttonAction: () => console.log("Viewing hot leads"),
  },
  {
    id: "p3",
    level: "opportunity",
    title: "Your last post got 2x engagement",
    suggestedActions: ["Create similar content"],
    buttonText: "Generate Content",
    buttonAction: () => console.log("Generating similar content"),
  },
];

// --- Upcoming Events ---
export const mockUpcomingEvents: UpcomingEvent[] = [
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

// --- Industry News ---
export const mockNews: NewsItem[] = [
  {
    id: "n1",
    title: "OpenAI announces GPT-5 with major reasoning improvements",
    source: "TechCrunch",
    category: "ai",
    summary: "OpenAI's latest model, GPT-5, promises significant advancements in logical reasoning and multimodal capabilities, setting a new benchmark for AI performance.",
    url: "#",
    publishedAt: addHours(new Date(), -2),
    relevance: 0.9,
  },
  {
    id: "n2",
    title: "Series A rounds down 40% YoY in Q4 2024",
    source: "VentureBeat",
    category: "funding",
    summary: "Venture Capital funding continues its downward trend, with Series A rounds experiencing a sharp decline compared to the previous year, signaling a cautious market.",
    url: "#",
    publishedAt: addHours(new Date(), -5),
    relevance: 0.8,
  },
  {
    id: "n3",
    title: "EU finalizes AI Act affecting all AI companies",
    source: "The Verge",
    category: "tech",
    summary: "The European Union has officially passed its landmark AI Act, introducing strict regulations for AI systems, which will impact global tech companies operating in the region.",
    url: "#",
    publishedAt: subDays(new Date(), 1),
    relevance: 0.7,
  },
  {
    id: "n4",
    title: "New trends in remote work productivity tools",
    source: "Forbes",
    category: "startup",
    summary: "As remote work solidifies, startups are innovating with new tools designed to boost productivity and collaboration for distributed teams.",
    url: "#",
    publishedAt: subDays(new Date(), 2),
    relevance: 0.6,
  },
  {
    id: "n5",
    title: "Market analysis: SaaS valuations stabilize after dip",
    source: "Crunchbase News",
    category: "market",
    summary: "After a period of volatility, SaaS company valuations are showing signs of stabilization, offering a clearer outlook for investors and founders.",
    url: "#",
    publishedAt: subDays(new Date(), 3),
    relevance: 0.85,
  },
  {
    id: "n6",
    title: "Your Industry: Key Player X launches new product line",
    source: "Industry Insider",
    category: "your_industry",
    summary: "A major competitor in your industry has just unveiled a new product line, potentially shifting market dynamics and competitive landscapes.",
    url: "#",
    publishedAt: addHours(new Date(), -1),
    relevance: 0.95,
  },
];

// --- Market Insights ---
export const mockMarketInsights: MarketInsight[] = [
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

// --- AI Recommendations ---
export const mockRecommendations: RecommendationItem[] = [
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

// --- Founder Resources ---
export const mockFounderResources: FounderResource[] = [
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

// --- Weekly Report Summary ---
export const mockWeeklyReportHighlights: WeeklyReportHighlight[] = [
  { id: "wh1", text: "Generated 87 new leads" },
  { id: "wh2", text: "Published 12 pieces of content" },
  { id: "wh3", text: "Booked 3 demo calls" },
  { id: "wh4", text: "Saved $450 in expenses" },
];

// --- Goals ---
export const mockGoals: Goal[] = [
  {
    id: "g1",
    name: "Achieve $15,000 MRR",
    target: 15000,
    current: 12450,
    unit: "$",
    status: "on_track",
    deadline: addDays(new Date(), 30),
  },
  {
    id: "g2",
    name: "Hire 2 Senior Engineers",
    target: 2,
    current: 1,
    unit: "hires",
    status: "at_risk",
    deadline: addDays(new Date(), 45),
  },
  {
    id: "g3",
    name: "Launch new feature X",
    target: 1,
    current: 0.7, // 70% complete
    unit: "progress",
    status: "behind",
    deadline: subDays(new Date(), 5), // Past deadline
  },
  {
    id: "g4",
    name: "Increase website traffic by 20%",
    target: 10000,
    current: 8500,
    unit: "visitors",
    status: "on_track",
    deadline: addDays(new Date(), 60),
  },
];

// --- Competitors ---
export const mockCompetitors: Competitor[] = [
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