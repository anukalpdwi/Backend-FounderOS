import { supabase } from './supabase'; // Import supabase client
import { useAppStore } from './store'; // Import useAppStore
import { Tables } from './supabase'; // Import Tables type
import { Activity, GeneratedLead, LeadCriteria, Content, CEOReport, ContentStyle, ContentTone, ImageStyle, ColorScheme, HashtagOption, EmojiOption, CallToActionType, AudienceType, Report } from '@/types'; // Import Activity and new sales types

const N8N_BASE_URL = import.meta.env.VITE_N8N_URL || 'http://localhost:5678'; // Fallback for development

// Helper to generate random data
const getRandomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
const getRandomElement = (arr: any[]) => arr[Math.floor(Math.random() * arr.length)];

export async function generateLeads(criteria: LeadCriteria): Promise<{ success: true; message: string; data: GeneratedLead[] }> {
  console.log(`Generating ${criteria.numberOfLeads} leads for ${criteria.industry} using Supabase.`);
  
  const industries = ['SaaS', 'Healthcare', 'E-commerce', 'Fintech', 'AI', 'Real Estate', 'Education', 'Manufacturing', 'Professional Services'];
  const companyNames = ['InnovateCorp', 'GlobalTech Solutions', 'HealthBridge Systems', 'Ecomify', 'FutureAI Labs', 'DataDriven Inc.', 'PropTech Innovations', 'EduStream', 'ManuFacto', 'ProServe Partners'];
  const contactNames = ['Alice Smith', 'Bob Johnson', 'Carol White', 'David Green', 'Eve Black', 'Frank Blue', 'Grace Lee', 'Henry Kim', 'Ivy Chen', 'Jack Davis'];
  const titles = ['CEO', 'Founder', 'CTO', 'VP Engineering', 'CMO', 'VP Marketing', 'CFO', 'Finance Director', 'Head of Sales'];
  const locations = ['New York', 'San Francisco', 'London', 'Berlin', 'Remote'];
  const techStacks = ['Stripe', 'AWS', 'React', 'Node.js', 'MongoDB', 'Salesforce', 'HubSpot'];
  const revenues = ['<$1M', '$1M-$5M', '$5M-$20M', '$20M+'];
  const fundingStages = ['Seed', 'Series A', 'Series B', 'Bootstrapped'];

  const newLeads: GeneratedLead[] = Array.from({ length: criteria.numberOfLeads }).map((_, i) => {
    const companyName = getRandomElement(companyNames) + ` ${getRandomInt(100, 999)}`;
    const contactName = getRandomElement(contactNames);
    const industry = criteria.industry === 'Other' ? getRandomElement(industries) : criteria.industry;
    const leadScore = getRandomInt(40, 99);
    const companySize = criteria.companySize || getRandomElement(['startup', 'small', 'medium', 'enterprise']);
    const location = criteria.location === 'Worldwide' ? getRandomElement(locations) : criteria.location;
    const decisionMakerTitle = getRandomElement(criteria.decisionMakerTitles.length > 0 ? criteria.decisionMakerTitles : titles);
    const techStack = criteria.techStack ? [criteria.techStack] : (Math.random() > 0.5 ? [getRandomElement(techStacks)] : []);
    const revenue = criteria.revenueRange || getRandomElement(revenues);
    const funding = criteria.fundingStage || getRandomElement(fundingStages);

    return {
      id: `lead-${Date.now()}-${i}`,
      company_name: companyName,
      contact_name: contactName,
      email: `${contactName.toLowerCase().replace(' ', '.')}${i}@${companyName.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
      status: 'new',
      lead_score: leadScore,
      industry: industry,
      created_at: new Date(Date.now() - getRandomInt(0, 7) * 24 * 60 * 60 * 1000), // Last 7 days
      verified: Math.random() > 0.1, // 90% verified
      phone: Math.random() > 0.3 ? `+1-${getRandomInt(200, 999)}-${getRandomInt(200, 999)}-${getRandomInt(1000, 9999)}` : undefined,
      linkedinUrl: `https://www.linkedin.com/in/${contactName.toLowerCase().replace(' ', '-')}-${i}`,
      companyDetails: {
        size: companySize,
        revenue: revenue,
        location: location,
        techStack: techStack,
        recentNews: Math.random() > 0.5 ? `Recently raised ${funding} funding.` : undefined,
      },
      scoreReason: leadScore > 80 ? 'High alignment with target profile and recent funding.' : (leadScore > 60 ? 'Good industry fit, but company size is smaller.' : 'Basic fit, but limited public data.'),
    };
  });

  // Insert into Supabase (only the base Lead fields)
  const { data, error } = await supabase
    .from('sales_leads')
    .insert(newLeads.map(lead => ({
      id: lead.id,
      company_name: lead.company_name,
      contact_name: lead.contact_name,
      email: lead.email,
      status: lead.status,
      lead_score: lead.lead_score,
      industry: lead.industry,
      created_at: lead.created_at.toISOString(),
    })))
    .select();

  if (error) {
    console.error("Supabase error generating leads:", error);
    throw new Error(`Failed to generate leads: ${error.message}`);
  }
  
  return { success: true, message: `${criteria.numberOfLeads} leads generated.`, data: newLeads };
}

export async function generateContent(
  topic: string,
  contentType: Content['content_type'],
  tone: ContentTone, // Use new ContentTone type
  platform: string,
  contentStyle?: ContentStyle, // New parameter
  imageStyle?: ImageStyle, // New parameter
  colorScheme?: ColorScheme, // New parameter
  hashtagOption?: HashtagOption, // New parameter
  emojiOption?: EmojiOption, // New parameter
  callToAction?: CallToActionType, // New parameter
  audience?: AudienceType // New parameter
): Promise<{ success: true; message: string; data: Content; generatedImageUrl?: string }> {
  console.log(`Generating ${contentType} content on topic: ${topic} for platform: ${platform} with tone: ${tone} via Supabase.`);
  console.log('Additional criteria:', { contentStyle, imageStyle, colorScheme, hashtagOption, emojiOption, callToAction, audience });

  let generatedText = '';
  let generatedImageUrl = '';
  let characterCount: number | undefined;
  let wordCount: number | undefined;

  // Simulate content generation based on parameters
  const baseContent = `This is a draft about "${topic}" for ${platform}.
  Content Style: ${contentStyle || 'N/A'}, Tone: ${tone}, Image Style: ${imageStyle || 'N/A'}, Color Scheme: ${colorScheme || 'N/A'}.
  Hashtags: ${hashtagOption || 'N/A'}, Emojis: ${emojiOption || 'N/A'}, CTA: ${callToAction || 'N/A'}, Audience: ${audience || 'N/A'}.`;

  switch (contentType) {
    case 'blog':
      generatedText = `
# The Future of ${topic} in Business

## Introduction
In today's rapidly evolving digital landscape, the role of **${topic.toLowerCase()}** is becoming increasingly critical for businesses aiming to stay competitive. This blog post explores the transformative impact of ${topic.toLowerCase()} and how it's reshaping various industries.

## Key Trends
1.  **Automation & Efficiency:** ${topic} is driving unprecedented levels of automation, streamlining operations and reducing manual effort.
2.  **Personalization at Scale:** Leveraging ${topic}, companies can now offer highly personalized experiences to their customers, enhancing engagement and loyalty.
3.  **Data-Driven Insights:** The ability to analyze vast amounts of data through ${topic} provides actionable insights, enabling smarter business decisions.

## Impact on Industries
*   **SaaS:** Faster product development cycles and more intelligent features.
*   **Healthcare:** Improved diagnostics and personalized patient care.
*   **E-commerce:** Enhanced customer recommendations and optimized supply chains.

## Conclusion
The future is bright for businesses that embrace ${topic}. By integrating these advancements, companies can unlock new opportunities for growth and innovation.

*Generated by CMO Agent with a ${tone} tone for ${platform} on ${new Date().toLocaleDateString()}*
      `;
      generatedImageUrl = 'https://via.placeholder.com/800x400?text=AI+Generated+Blog+Header';
      wordCount = getRandomInt(1000, 1500);
      break;
    case 'social':
      generatedText = `
📢 **New Post Alert!** 📢

Discover how **${topic}** is revolutionizing the ${platform} landscape! From boosting efficiency to unlocking unparalleled personalization, the future is here.

✨ **Key Takeaways:**
- Automate tasks & save time!
- Deliver hyper-personalized customer experiences.
- Make smarter decisions with data-driven insights.

Read more about the power of ${topic.toLowerCase()} and how it can transform your business!
#${topic.replace(/\s/g, '')} #Innovation #BusinessGrowth #AI #FounderOS

*Generated by CMO Agent with a ${tone} tone for ${platform} on ${new Date().toLocaleDateString()}*
      `;
      generatedImageUrl = 'https://via.placeholder.com/600x300?text=AI+Generated+Social+Graphic';
      characterCount = getRandomInt(150, 280);
      break;
    case 'email':
      generatedText = `
Subject: Unlock Growth: The Power of ${topic} for Your Business

Hi Founder,

Are you looking for ways to supercharge your business growth and efficiency? We believe **${topic.toLowerCase()}** holds the key.

In this email, we'll quickly highlight how integrating ${topic.toLowerCase()} can:
*   **Streamline Operations:** Automate repetitive tasks and free up your valuable time.
*   **Enhance Customer Engagement:** Deliver tailored experiences that resonate with your audience.
*   **Drive Smarter Decisions:** Leverage data to gain insights and optimize your strategies.

Ready to explore the possibilities?

[Learn More Here](https://www.example.com/learn-more-about-${topic.toLowerCase().replace(/\s/g, '-')})

Best regards,

The FounderOS Team

*Generated by CMO Agent with a ${tone} tone for ${platform} on ${new Date().toLocaleDateString()}*
      `;
      generatedImageUrl = ''; // Emails typically don't have a primary generated image like this
      wordCount = getRandomInt(500, 800);
      break;
    case 'video_script':
      generatedText = `
## Video Script: The Power of ${topic}

**[0:00-0:15] INTRO:** Hook the audience with a compelling question about ${topic}.
**[0:15-0:45] PROBLEM:** Explain the challenges businesses face without leveraging ${topic}.
**[0:45-1:30] SOLUTION:** Introduce how ${topic} provides solutions, using engaging examples.
**[1:30-2:00] CTA:** Encourage viewers to learn more or try a related product/service.

*Generated by CMO Agent with a ${tone} tone for ${platform} on ${new Date().toLocaleDateString()}*
      `;
      generatedImageUrl = 'https://via.placeholder.com/800x450?text=AI+Generated+Video+Thumbnail';
      wordCount = getRandomInt(300, 500);
      break;
    case 'twitter_thread':
      generatedText = `
1/🧵 The ultimate guide to **${topic}**!

2/ Here are 5 key insights you NEED to know to master ${topic.toLowerCase()} and boost your business.

3/ Insight 1: [Detail about insight 1]

4/ Insight 2: [Detail about insight 2]

5/ Insight 3: [Detail about insight 3]

6/ Insight 4: [Detail about insight 4]

7/ Insight 5: [Detail about insight 5]

8/ What are your thoughts on ${topic.toLowerCase()}? Share below! 👇

#${topic.replace(/\s/g, '')} #TwitterThread #AIContent

*Generated by CMO Agent with a ${tone} tone for ${platform} on ${new Date().toLocaleDateString()}*
      `;
      generatedImageUrl = 'https://via.placeholder.com/600x300?text=AI+Generated+Thread+Graphic';
      characterCount = getRandomInt(180, 280); // Per tweet
      break;
    default:
      generatedText = `(Simulated) Content for "${topic}" of type "${contentType}" with a "${tone}" tone for "${platform}".`;
      generatedImageUrl = 'https://via.placeholder.com/400x200?text=AI+Generated+Content';
      break;
  }

  const newContent: Omit<Content, 'id'> = {
    title: topic,
    content_type: contentType,
    status: 'draft',
    platform: platform,
    scheduled_date: new Date(), // Will be converted to ISO string for Supabase
    performance_metrics: { views: 0, clicks: 0, engagement: 0 },
    fullContent: generatedText, // Store full markdown content
    generatedImageUrl: generatedImageUrl, // Store generated image URL
    contentStyle: contentStyle,
    tone: tone,
    platforms: [platform], // Assuming single platform for now, can be extended
    imageStyle: imageStyle,
    colorScheme: colorScheme,
    hashtagOption: hashtagOption,
    emojiOption: emojiOption,
    callToAction: callToAction,
    audience: audience,
    characterCount: characterCount,
    wordCount: wordCount,
  };

  const { data, error } = await supabase
    .from('content_queue')
    .insert({
      ...newContent,
      scheduled_date: newContent.scheduled_date.toISOString(), // Convert Date to ISO string for Supabase
    })
    .select();

  if (error) {
    console.error("Supabase error generating content:", error);
    throw new Error(`Failed to generate content: ${error.message}`);
  }
  
  return { success: true, message: `Content for "${topic}" created.`, data: { ...data[0], scheduled_date: new Date(data[0].scheduled_date) }, generatedImageUrl };
}

export async function generateReport(reportType: string, reportPeriod: string, reportFocus: string): Promise<{ success: true; message: string; data: Report }> {
  console.log(`Generating ${reportType} report for ${reportPeriod} focusing on ${reportFocus} via Supabase.`);

  const reportContent = `
# ${reportType} Financial Report - ${reportPeriod}
## Focus: ${reportFocus}

---

### Executive Summary
This report provides a comprehensive overview of the company's financial performance for the ${reportPeriod} period, with a specific focus on **${reportFocus.toLowerCase()}**. Key highlights include:
*   **Revenue Growth:** Achieved a 12% increase in MRR, reaching $15,000.
*   **Expense Management:** Operational expenses were reduced by 5% compared to the previous period.
*   **Cash Flow:** Maintained a healthy cash reserve, with a runway of 8.5 months.

---

### Key Financial Metrics
*   **Current Balance:** $1,250,000
*   **Monthly Recurring Revenue (MRR):** $15,000 (↑12%)
*   **Monthly Burn Rate:** $80,000 (↓5%)
*   **Cash Runway:** 8.5 months

---

### Detailed Analysis: ${reportFocus}

#### Revenue Breakdown
| Source        | Amount      | % of Total |
| :------------ | :---------- | :--------- |
| Subscriptions | $14,000     | 93.3%      |
| Services      | $1,000      | 6.7%       |
| **Total**     | **$15,000** | **100%**   |

#### Expense Categories
| Category      | Amount    | % of Total |
| :------------ | :-------- | :--------- |
| Salaries      | $50,000   | 62.5%      |
| Marketing     | $15,000   | 18.75%     |
| Software      | $10,000   | 12.5%      |
| Office Rent   | $5,000    | 6.25%      |
| **Total**     | **$80,000** | **100%**   |

---

### Recommendations
1.  **Optimize Marketing Spend:** Further analyze marketing channel ROI to reallocate budget to top-performing campaigns.
2.  **Explore New Revenue Streams:** Investigate potential for new product lines or service offerings to diversify income.
3.  **Automate Expense Tracking:** Implement AI-driven tools to streamline expense categorization and identify cost-saving opportunities.

---

*Report generated by CFO Agent on ${new Date().toLocaleDateString()}*
  `;

  const newReport: Omit<Report, 'id'> = {
    report_type: reportType,
    report_period: reportPeriod,
    content: reportContent,
    created_at: new Date(), // Will be converted to ISO string for Supabase
  };

  const { data, error } = await supabase
    .from('reports')
    .insert({
      ...newReport,
      created_at: newReport.created_at.toISOString(), // Convert Date to ISO string for Supabase
    })
    .select();

  if (error) {
    console.error("Supabase error generating report:", error);
    throw new Error(`Failed to generate report: ${error.message}`);
  }
  
  return { success: true, message: `Report generated for ${reportPeriod}.`, data: { ...data[0], created_at: new Date(data[0].created_at) } };
}

export async function postJob(jobDetails: { title: string; department: string; location: string; experience_level: Tables['job_postings']['Row']['experience_level']; description: string; }): Promise<{ success: true; message: string; data: Tables['job_postings']['Row'] | null }> {
  console.log(`Posting new job: "${jobDetails.title}" via Supabase.`);

  const newJobPosting = {
    title: jobDetails.title,
    department: jobDetails.department,
    location: jobDetails.location,
    experience_level: jobDetails.experience_level,
    description: jobDetails.description,
    platforms: ['LinkedIn', 'Website'], // Default platforms
    status: 'open', // New jobs are open by default
    applications_count: 0,
    posted_date: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from('job_postings')
    .insert(newJobPosting)
    .select();

  if (error) {
    console.error("Supabase error posting job:", error);
    throw new Error(`Failed to post job: ${error.message}`);
  }
  
  return { success: true, message: `Job "${jobDetails.title}" posted.`, data: data ? data[0] : null };
}

export async function generateCEOReport(period: string, focus: string): Promise<{ success: true; message: string; data: CEOReport }> {
  console.log(`Generating CEO report for period: ${period}, focus: ${focus} via Supabase.`);

  const summary = `This ${period.toLowerCase()} CEO report provides a high-level overview focusing on **${focus.toLowerCase()}**.`;
  const keyInsights = [
    `Insight 1: Strong performance in ${focus.toLowerCase()} area.`,
    `Insight 2: Identified a key challenge related to ${focus.toLowerCase()}.`,
    `Insight 3: Opportunity for growth in ${focus.toLowerCase()} sector.`,
  ];
  const actionItems = [
    `Action 1: Address challenge in ${focus.toLowerCase()} by Q4.`,
    `Action 2: Capitalize on growth opportunity in ${focus.toLowerCase()} next month.`,
    `Action 3: Delegate task to relevant agent for ${focus.toLowerCase()} analysis.`,
  ];

  const fullContent = `
# CEO Report: ${period} - Focus on ${focus}

---

## Executive Summary
${summary} This report synthesizes critical data points and strategic implications to guide executive decision-making.

---

## Key Insights
${keyInsights.map(insight => `*   ${insight}`).join('\n')}

---

## Strategic Action Items
${actionItems.map(item => `*   ${item}`).join('\n')}

---

## Detailed Analysis (Simulated)
This section would typically contain detailed charts, graphs, and data tables supporting the executive summary and insights. For instance, if the focus is "Financial Health", you'd see:

### Financial Health Snapshot
*   **MRR Growth:** +12%
*   **Cash Runway:** 8.5 months
*   **Burn Rate:** $80,000/month

### Market Trends
Analysis of recent market shifts and their potential impact on our ${focus.toLowerCase()} strategy.

### Operational Efficiency
Review of internal processes and identification of areas for improvement in relation to ${focus.toLowerCase()}.

---

*Report generated by CEO Agent on ${new Date().toLocaleDateString()}*
  `;

  const newCEOReport = {
    summary: summary,
    key_insights: keyInsights,
    action_items: actionItems,
    created_at: new Date().toISOString(),
    fullContent: fullContent, // Add fullContent to the CEOReport
  };

  const { data, error } = await supabase
    .from('ceo_reports')
    .insert(newCEOReport)
    .select();

  if (error) {
    console.error("Supabase error generating CEO report:", error);
    throw new Error(`Failed to generate CEO report: ${error.message}`);
  }
  
  return { success: true, message: `CEO report for ${period} generated.`, data: { ...data[0], created_at: new Date(data[0].created_at) } };
}

export async function generateSocialMediaPost(topic: string, platform: string, tone: string) {
  console.log(`Calling N8n to generate social media post for topic: "${topic}" on ${platform} with tone: ${tone}`);
  
  try {
    const response = await fetch(`${N8N_BASE_URL}/webhook/cmo/generate-social-post`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic, platform, tone })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`N8n API error: ${response.statusText} - ${errorData.message || 'Unknown error'}`);
    }

    const data = await response.json();
    // Simulate N8n response structure for now
    return {
      success: true,
      description: data.description || `Here's a ${tone} post about "${topic}" for ${platform}: AI is transforming how solopreneurs manage their social media. Automate content creation, scheduling, and engagement to free up your time! #AI #Solopreneur #SocialMedia`,
      imageUrl: data.imageUrl || 'https://via.placeholder.com/400x200?text=AI+Generated+Image', // Placeholder image
    };
  } catch (error) {
    console.error("Error calling N8n for social media post generation:", error);
    // Fallback to a simulated response if N8n call fails
    return {
      success: true,
      description: `(Simulated) Here's a ${tone} post about "${topic}" for ${platform}: AI is transforming how solopreneurs manage their social media. Automate content creation, scheduling, and engagement to free up your time! #AI #Solopreneur #SocialMedia`,
      imageUrl: 'https://via.placeholder.com/400x200?text=AI+Generated+Image+(Fallback)',
    };
  }
}


export async function sendAIQuery(query: string) {
  console.log(`Sending AI query to n8n: "${query}".`);
  // This is an example of how an N8n workflow could post back an activity
  // Example N8n workflow output to trigger a new activity:
  /*
  {
    "agent": "CEO Assistant",
    "action": "Responded to query: 'What's my MRR?'",
    "details": "Current MRR is $12,450 with 12% growth.",
    "status": "success",
    "actionType": "other"
  }
  */
  try {
    const response = await fetch(`${N8N_BASE_URL}/webhook/ai/query`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query })
    });
    if (!response.ok) {
      throw new Error(`API error: ${response.statusText}`);
    }
    return response.json();
  } catch (error) {
    console.error("Error sending AI query to N8n:", error);
    // Fallback for local development if N8n is not running
    return {
      response: `(Simulated) I received your query: "${query}". In a real scenario, I would process this and provide a detailed answer.`,
    };
  }
}

export async function clearAllSupabaseData() {
  console.log("Clearing all Supabase data...");
  const tablesToClear: Array<keyof Tables> = [
    'metrics',
    'agent_statuses',
    'agent_activity',
    'sales_leads',
    'content_queue',
    'financials',
    'job_postings',
    'applications',
    'ceo_reports',
    'reports',
    'chat_messages',
  ];

  for (const tableName of tablesToClear) {
    console.log(`Clearing table: ${tableName}`);
    const { error } = await supabase.from(tableName).delete().neq('id', '0'); // Delete all rows
    if (error) {
      console.error(`Error clearing table ${tableName}:`, error);
      throw new Error(`Failed to clear table ${tableName}: ${error.message}`);
    }
  }
  console.log("All Supabase data cleared.");
}