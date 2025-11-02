<pre>import { supabase } from './supabase'; // Import supabase client
import { useAppStore } from './store'; // Import useAppStore
import { Tables } from './supabase'; // Import Tables type
import { Activity, GeneratedLead, LeadCriteria, Content, CEOReport, ContentStyle, ContentTone, ImageStyle, ColorScheme, HashtagOption, EmojiOption, CallToActionType, AudienceType, Report } from '@/types'; // Import Activity and new sales types
import { format, addMinutes } from 'date-fns'; // Import format and addMinutes
import OpenAI from 'openai'; // Import OpenAI

// Helper to generate random data
const getRandomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
const getRandomElement = (arr: any[]) => arr[Math.floor(Math.random() * arr.length)];
const generateUUID = () => crypto.randomUUID(); // Use crypto.randomUUID() for proper UUIDs

export async function generateLeads(criteria: LeadCriteria): Promise<{ success: true; message: string; data: GeneratedLead[] }> {
  console.log(`Calling proxy to generate ${criteria.numberOfLeads} leads for ${criteria.industry}.`);
  
  try {
    // Call the local proxy path
    const response = await fetch(`/api/generate-leads`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(criteria)
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`API error: ${response.statusText} - ${errorData.message || 'Unknown error'}`);
    }

    const n8nResponse = await response.json();

    if (!n8nResponse.success || !n8nResponse.data) {
      throw new Error(n8nResponse.message || 'API returned an unsuccessful response.');
    }

    // Map n8n response to GeneratedLead type
    const generatedLeads: GeneratedLead[] = n8nResponse.data.map((n8nLead: any, i: number) => {
      const leadScore = getRandomInt(40, 99); // Generate lead score as it's not from Gemini directly
      const industry = criteria.industry === 'Other' ? getRandomElement(['SaaS', 'Healthcare', 'E-commerce', 'Fintech', 'AI']) : criteria.industry;

      return {
        id: generateUUID(), // Generate unique ID
        company_name: n8nLead.companyName,
        contact_name: n8nLead.decisionMakers?.[0]?.name || 'N/A',
        email: n8nLead.decisionMakers?.[0]?.email || `contact${i}@${n8nLead.companyName.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
        status: 'new', // Default status for newly generated leads
        lead_score: leadScore,
        industry: industry,
        created_at: new Date(), // Set creation date to now
        verified: Math.random() > 0.1, // 90% verified
        phone: n8nLead.phone || (Math.random() > 0.3 ? `+1-${getRandomInt(200, 999)}-${getRandomInt(200, 999)}-${getRandomInt(1000, 9999)}` : undefined),
        linkedinUrl: n8nLead.decisionMakers?.[0]?.linkedin || `https://www.linkedin.com/in/${(n8nLead.decisionMakers?.[0]?.name || '').toLowerCase().replace(' ', '-')}-${i}`,
        companyDetails: {
          size: n8nLead.employeeCount || criteria.companySize || 'unknown',
          revenue: n8nLead.revenue || criteria.revenueRange,
          location: n8nLead.location || criteria.location,
          techStack: n8nLead.techStack || criteria.techStack ? [criteria.techStack] : [],
          recentNews: n8nLead.fundingStage || criteria.fundingStage ? `Recently raised ${n8nLead.fundingStage || criteria.fundingStage} funding.` : undefined,
        },
        scoreReason: leadScore > 80 ? 'High alignment with target profile and recent funding.' : (leadScore > 60 ? 'Good industry fit, but company size is smaller.' : 'Basic fit, but limited public data.'),
      };
    });

    // Insert into Supabase (only the base Lead fields)
    const { data: supabaseInsertData, error: supabaseError } = await supabase
      .from('sales_leads')
      .insert(generatedLeads.map(lead => ({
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

    if (supabaseError) {
      console.error("Supabase error inserting generated leads:", supabaseError);
      throw new Error(`Failed to save generated leads to Supabase: ${supabaseError.message}`);
    }
    
    return { success: true, message: n8nResponse.message, data: generatedLeads };

  } catch (error) {
    console.error("Error calling proxy for lead generation:", error);
    // Fallback to a simulated response if API call fails or for local dev without N8n
    const industries = ['SaaS', 'Healthcare', 'E-commerce', 'Fintech', 'AI', 'Real Estate', 'Education', 'Manufacturing', 'Professional Services'];
    const companyNames = ['InnovateCorp', 'GlobalTech Solutions', 'HealthBridge Systems', 'Ecomify', 'FutureAI Labs', 'DataDriven Inc.', 'PropTech Innovations', 'EduStream', 'ManuFacto', 'ProServe Partners'];
    const contactNames = ['Alice Smith', 'Bob Johnson', 'Carol White', 'David Green', 'Eve Black', 'Frank Blue', 'Grace Lee', 'Henry Kim', 'Ivy Chen', 'Jack Davis'];
    const titles = ['CEO', 'Founder', 'CTO', 'VP Engineering', 'CMO', 'VP Marketing', 'CFO', 'Finance Director', 'Head of Sales'];
    const locations = ['New York', 'San Francisco', 'London', 'Berlin', 'Remote'];
    const techStacks = ['Stripe', 'AWS', 'React', 'Node.js', 'MongoDB', 'Salesforce', 'HubSpot'];
    const revenues = ['<$1M', '$1M-$5M', '$5M-$20M', '$20M+'];
    const fundingStages = ['Seed', 'Series A', 'Series B', 'Bootstrapped'];

    const simulatedLeads: GeneratedLead[] = Array.from({ length: criteria.numberOfLeads }).map((_, i) => {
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
        id: generateUUID(),
        company_name: companyName,
        contact_name: contactName,
        email: `${contactName.toLowerCase().replace(' ', '.')}${i}@${companyName.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
        status: 'new',
        lead_score: leadScore,
        industry: industry,
        created_at: new Date(Date.now() - getRandomInt(0, 7) * 24 * 60 * 60 * 1000), // Last 7 days
        verified: Math.random() > 0.1, // 90% verified
        phone: Math.random() > 0.3 ? `+1-${getRandomInt(200, 999)}-${getRandomInt(200, 999)}-${getRandomInt(1000, 9999)}` : undefined,
        linkedinUrl: `https://www.linkedin.com/in/${contactName.toLowerCase().replace(' ', '-')}-${i}`.substring(0, 255), // Ensure URL fits in typical DB column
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

    // Still attempt to save fallback to Supabase
    const { data: supabaseInsertData, error: supabaseError } = await supabase
      .from('sales_leads')
      .insert(simulatedLeads.map(lead => ({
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

    if (supabaseError) {
      console.error("Supabase error inserting fallback leads:", supabaseError);
      throw new Error(`Failed to save fallback leads to Supabase: ${supabaseError.message}`);
    }

    return { success: true, message: `Lead generation failed (simulated fallback).`, data: simulatedLeads };
  }
}

export async function generateContent(
  topic: string,
  contentType: Content['content_type'],
  tone: ContentTone,
  platforms: string[],
  includeImage: 'ai' | 'upload' | 'none', // Added includeImage parameter
  contentStyle?: ContentStyle,
  imageStyle?: ImageStyle,
  colorScheme?: ColorScheme,
  hashtagOption?: HashtagOption,
  emojiOption?: EmojiOption,
  callToAction?: CallToActionType,
  audience?: AudienceType
): Promise<{ success: true; message: string; data: Content; generatedImageUrl?: string }> {
  console.log(`Generating content for ${contentType} on topic: ${topic} for platforms: ${platforms.join(', ')} with tone: ${tone}.`);
  console.log('Additional criteria:', { contentStyle, imageStyle, colorScheme, hashtagOption, emojiOption, callToAction, audience, includeImage });

  const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;

  if (!OPENAI_API_KEY || OPENAI_API_KEY === 'YOUR_OPENAI_API_KEY_HERE') {
    console.warn("OpenAI API key is not set or is a placeholder. Using fallback content generation.");
  }

  const openai = new OpenAI({
    apiKey: OPENAI_API_KEY,
    dangerouslyAllowBrowser: true, // This is generally not recommended for production due to API key exposure
  });

  await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate API latency

  let generatedText = '';
  let generatedImageUrl: string | undefined = undefined;
  let characterCount: number | undefined;
  let wordCount: number | undefined;

  // --- Text Content Generation (Simulated for now, could be OpenAI chat completion) ---
  // For now, keeping the text generation as a simulation.
  // In a real app, you'd use openai.chat.completions.create here.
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

## Conclusion
The future is bright for businesses that embrace ${topic}. By integrating these advancements, companies can unlock new opportunities for growth and innovation.

*Generated by AI with a ${tone} tone for ${platforms.join(', ')} on ${new Date().toLocaleDateString()}*
      `;
      wordCount = getRandomInt(1000, 1500);
      break;
    case 'social':
      generatedText = `
📢 **New Post Alert!** 📢

Discover how **${topic}** is revolutionizing the ${platforms.join(', ')} landscape! From boosting efficiency to unlocking unparalleled personalization, the future is here.

✨ **Key Takeaways:**
- Automate tasks & save time!
- Deliver hyper-personalized customer experiences.\n- Make smarter decisions with data-driven insights.

Read more about the power of ${topic.toLowerCase()} and how it can transform your business!
#${topic.replace(/\s/g, '')} #Innovation #BusinessGrowth #AI #FounderOS

*Generated by AI with a ${tone} tone for ${platforms.join(', ')} on ${new Date().toLocaleDateString()}*
      `;
      characterCount = getRandomInt(150, 280);
      break;
    case 'email':
      generatedText = `
Subject: Unlock Growth: The Power of ${topic} for Your Business

Hi Founder,

Are you looking for ways to supercharge your business growth and efficiency? We believe **${topic.toLowerCase()}** holds the key.

In this email, we'll quickly highlight how integrating ${topic.toLowerCase()} can:
*   **Streamline Operations:** Automate repetitive tasks and free up your valuable time.\n*   **Enhance Customer Engagement:** Deliver tailored experiences that resonate with your audience.\n*   **Drive Smarter Decisions:** Leverage data to gain insights and optimize your strategies.

Ready to explore the possibilities?

[Learn More Here](https://www.example.com/learn-more-about-${topic.toLowerCase().replace(/\s/g, '-')})

Best regards,
The FounderOS Team

*Generated by AI with a ${tone} tone for ${platforms.join(', ')} on ${new Date().toLocaleDateString()}*
      `;
      wordCount = getRandomInt(500, 800);
      break;
    case 'video_script':
      generatedText = `
## Video Script: The Power of ${topic}

**[0:00-0:15] INTRO:** Hook the audience with a compelling question about ${topic}.
**[0:15-0:45] PROBLEM:** Explain the challenges businesses face without leveraging ${topic}.
**[0:45-1:30] SOLUTION:** Introduce how ${topic} provides solutions, using engaging examples.
**[1:30-2:00] CTA:** Encourage viewers to learn more or try a related product/service.

*Generated by AI with a ${tone} tone for ${platforms.join(', ')} on ${new Date().toLocaleDateString()}*
      `;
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

7/ Insight 5: [Detail about insight 5]\n
8/ What are your thoughts on ${topic.toLowerCase()}? Share below! 👇

#${topic.replace(/\s/g, '')} #TwitterThread #AIContent

*Generated by AI with a ${tone} tone for ${platforms.join(', ')} on ${new Date().toLocaleDateString()}*
      `;
      characterCount = getRandomInt(180, 280); // Per tweet
      break;
    default:
      generatedText = `(Simulated) Content for "${topic}" of type "${contentType}" with a "${tone}" tone for "${platforms.join(', ')}". This is a fallback response because the content type was not specifically handled.`;
      if (contentType === 'social' || contentType === 'twitter_thread') {
        characterCount = getRandomInt(150, 280);
      } else {
        wordCount = getRandomInt(500, 1500);
      }
      break;
  }

  // --- Image Generation (Direct OpenAI DALL-E Call) ---
  if (includeImage === 'ai' && OPENAI_API_KEY && OPENAI_API_KEY !== 'YOUR_OPENAI_API_KEY_HERE') {
    try {
      const imagePrompt = `A digital art illustration for a ${contentType.replace(/_/g, ' ')} about "${topic}". Style: ${imageStyle || 'Modern'}, Color Scheme: ${colorScheme || 'Vibrant'}.`;
      console.log("Calling OpenAI DALL-E with prompt:", imagePrompt);

      const imageResponse = await openai.images.generate({
        model: "dall-e-2", // Using dall-e-2 for broader availability, can be dall-e-3
        prompt: imagePrompt,
        n: 1,
        size: "1024x1024", // Or "512x512" for dall-e-2
      });

      generatedImageUrl = imageResponse.data[0].url;
      console.log("Generated image URL:", generatedImageUrl);
    } catch (imageError) {
      console.error("Error generating image with OpenAI DALL-E:", imageError);
      // Fallback to placeholder if DALL-E fails
      generatedImageUrl = 'https://via.placeholder.com/800x400?text=AI+Image+Generation+Failed';
    }
  } else if (includeImage === 'ai') {
    // Fallback to placeholder if API key is missing or not configured
    generatedImageUrl = 'https://via.placeholder.com/800x400?text=AI+Image+Generation+Disabled';
  }


  const newContent: Omit<Content, 'id'> = {
    id: generateUUID(), // Generate ID for new content
    title: topic,
    content_type: contentType,
    status: 'draft',
    platforms: platforms,
    platform: platforms[0] || 'Website', // Primary platform for display
    scheduled_date: new Date(),
    performance_metrics: { views: 0, clicks: 0, engagement: 0 },
    fullcontent: generatedText, // Changed to fullcontent (lowercase)
    generatedImageUrl: generatedImageUrl,
    contentStyle: contentStyle,
    tone: tone,
    imageStyle: imageStyle,
    colorScheme: colorScheme,
    hashtagOption: hashtagOption,
    emojiOption: emojiOption,
    callToAction: callToAction,
    audience: audience,
    characterCount: characterCount,
    wordCount: wordCount,
  };

  // Insert into Supabase
  const { data, error: supabaseError } = await supabase
    .from('content_queue')
    .insert({
      id: newContent.id,
      title: newContent.title,
      content_type: newContent.content_type,
      status: newContent.status,
      platform: newContent.platform,
      platforms: newContent.platforms,
      scheduled_date: newContent.scheduled_date.toISOString(),
      performance_metrics: newContent.performance_metrics,
      fullcontent: newContent.fullcontent, // Changed to fullcontent (lowercase)
      generatedImageUrl: newContent.generatedImageUrl,
      contentStyle: newContent.contentStyle,
      tone: newContent.tone,
      imageStyle: newContent.imageStyle,
      colorScheme: newContent.colorScheme,
      hashtagOption: newContent.hashtagOption,
      emojiOption: newContent.emojiOption,
      callToAction: newContent.callToAction,
      audience: newContent.audience,
      characterCount: newContent.characterCount,
      wordCount: newContent.wordCount,
    })
    .select();

  if (supabaseError) {
    console.error("Supabase error inserting generated content:", supabaseError);
    throw new Error(`Failed to save generated content to Supabase: ${supabaseError.message}`);
  }

  return { success: true, message: `Content for "${topic}" created.`, data: { ...data[0], scheduled_date: new Date(data[0].scheduled_date) }, generatedImageUrl: newContent.generatedImageUrl };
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
2  **Explore New Revenue Streams:** Investigate potential for new product lines or service offerings to diversify income.
3.  **Automate Expense Tracking:** Implement AI-driven tools to streamline expense categorization and identify cost-saving opportunities.

---

*Report generated by CFO Agent on ${new Date().toLocaleDateString()}*
  `;

  const newReport: Omit<Report, 'id'> = {
    id: generateUUID(), // Generate ID for new report
    report_type: reportType,
    report_period: reportPeriod,
    content: reportContent,
    created_at: new Date(), // Will be converted to ISO string for Supabase
  };

  const { data, error } = await supabase
    .from('reports')
    .insert({
      id: newReport.id, // Ensure ID is passed
      report_type: newReport.report_type,
      report_period: newReport.report_period,
      content: newReport.content,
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
    id: generateUUID(), // Generate ID for new job posting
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
  console.log(`Calling proxy to generate CEO report for period: ${period}, focus: ${focus}.`);

  try {
    const response = await fetch(`/api/ceo/generate-report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reportPeriod: period, reportFocus: focus })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`API error: ${response.statusText} - ${errorData.message || 'Unknown error'}`);
    }

    const n8nResponse = await response.json();

    if (!n8nResponse.success || !n8nResponse.data) {
      throw new Error(n8nResponse.message || 'API returned an unsuccessful response.');
    }

    const generatedReportData = n8nResponse.data;

    const newCEOReport: Omit<CEOReport, 'id'> = {
      id: generatedReportData.id,
      summary: generatedReportData.summary,
      key_insights: generatedReportData.key_insights,
      action_items: generatedReportData.action_items,
      created_at: new Date(generatedReportData.created_at),
      fullcontent: generatedReportData.fullcontent,
    };

    const { data, error } = await supabase
      .from('ceo_reports')
      .insert({
        id: newCEOReport.id,
        summary: newCEOReport.summary,
        key_insights: newCEOReport.key_insights,
        action_items: newCEOReport.action_items,
        created_at: newCEOReport.created_at.toISOString(),
        fullcontent: newCEOReport.fullcontent,
      })
      .select();

    if (error) {
      console.error("Supabase error inserting generated CEO report:", error);
      throw new Error(`Failed to save generated CEO report to Supabase: ${error.message}`);
    }
    
    return { success: true, message: n8nResponse.message, data: { ...data[0], created_at: new Date(data[0].created_at) } };

  } catch (error) {
    console.error("Error calling proxy for CEO report generation:", error);
    // Fallback to a simulated response if API call fails or for local dev without N8n
    await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate API latency

    const summary = `(Simulated) This ${period.toLowerCase()} CEO report provides a high-level overview focusing on **${focus.toLowerCase()}**.`;
    const keyInsights = [
      `(Simulated) Insight 1: Strong performance in ${focus.toLowerCase()} area.`,
      `(Simulated) Insight 2: Identified a key challenge related to ${focus.toLowerCase()}.`,
      `(Simulated) Insight 3: Opportunity for growth in ${focus.toLowerCase()} sector.`,
    ];
    const actionItems = [
      `(Simulated) Action 1: Address challenge in ${focus.toLowerCase()} by Q4.`,
      `(Simulated) Action 2: Capitalize on growth opportunity in ${focus.toLowerCase()} next month.`,
      `(Simulated) Action 3: Delegate task to relevant agent for ${focus.toLowerCase()} analysis.`,
    ];

    const fullContent = `
# CEO Report: ${period} - Focus on ${focus} (Simulated Fallback)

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

*Report generated by CEO Agent on ${new Date().toLocaleDateString()} (Simulated Fallback)*
    `;

    const newCEOReport = {
      id: generateUUID(),
      summary: summary,
      key_insights: keyInsights,
      action_items: actionItems,
      created_at: new Date().toISOString(),
      fullcontent: fullContent,
    };

    const { data, error: supabaseError } = await supabase
      .from('ceo_reports')
      .insert(newCEOReport)
      .select();

    if (supabaseError) {
      console.error("Supabase error inserting fallback CEO report:", supabaseError);
      throw new Error(`Failed to save fallback CEO report to Supabase: ${supabaseError.message}`);
    }
    
    return { success: true, message: `CEO report for ${period} generated (simulated fallback).`, data: { ...data[0], created_at: new Date(data[0].created_at) } };
  }
}

export async function publishContent(
  contentId: string,
  platform: string,
  generatedImageUrl?: string, // Existing image URL if already generated
): Promise<{ success: boolean; message: string; postUrl?: string }> {
  console.log(`Publishing content ID: ${contentId} to platform: ${platform}`);

  try {
    // Simulate API call success
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate network delay

    // Update content status in Supabase
    const { data, error } = await supabase
      .from('content_queue')
      .update({
        status: 'published',
        scheduled_date: new Date().toISOString(), // Set published date to now
        platforms: supabase.fn.contains('platforms', [platform]) ? supabase.fn.cast('platforms', 'jsonb') : supabase.fn.cast('platforms', 'jsonb').concat(JSON.stringify([platform])), // Add platform if not already present
        generatedImageUrl: generatedImageUrl,
        performance_metrics: { // Simulate some performance metrics on publish
          views: getRandomInt(500, 1500),
          clicks: getRandomInt(20, 80),
          engagement: parseFloat((Math.random() * 0.03 + 0.02).toFixed(3)), // 2-5% engagement
        },
      })
      .eq('id', contentId)
      .select();

    if (error) {
      console.error("Supabase error updating content status:", error);
      throw new Error(`Failed to update content status in Supabase: ${error.message}`);
    }

    if (!data || data.length === 0) {
      throw new Error("Content not found or could not be updated.");
    }

    return { success: true, message: `Content successfully published to ${platform}!`, postUrl: `https://example.com/${platform.toLowerCase()}/post/${contentId}` };

  } catch (error) {
    console.error("Error publishing content:", error);
    return {
      success: false,
      message: `Failed to publish content to ${platform} (simulated fallback). Error: ${error instanceof Error ? error.message : String(error)}`,
      postUrl: `https://example.com/simulated_post/${contentId}` // Simulated URL
    };
  }
}

// NEW: Function to send Telegram message to email via n8n webhook
export async function sendTelegramMessageToEmail(message: string, email: string): Promise<{ success: boolean; message: string }> {
  console.log(`Sending Telegram message to email: ${email} with content: "${message}"`);

  try {
    const response = await fetch(`/api/telegram-email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, email })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`API error: ${response.statusText} - ${errorData.message || 'Unknown error'}`);
    }

    const n8nResponse = await response.json();

    if (n8nResponse.success) {
      return { success: true, message: n8nResponse.message || "Telegram message sent to email successfully!" };
    } else {
      return { success: false, message: n8nResponse.message || "Failed to send Telegram message to email." };
    }

  } catch (error) {
    console.error("Error sending Telegram message to email via proxy:", error);
    return { success: false, message: `Failed to send Telegram message to email. Error: ${error instanceof Error ? error.message : String(error)}` };
  }
}

// NEW: Function to send a general email via n8n webhook
export async function sendEmail(recipient: string, subject: string, body: string): Promise<{ success: boolean; message: string }> {
  console.log(`Sending email to: ${recipient} with subject: "${subject}"`);

  try {
    const response = await fetch(`/api/send-email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ recipient, subject, body })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`API error: ${response.statusText} - ${errorData.message || 'Unknown error'}`);
    }

    const n8nResponse = await response.json();

    if (n8nResponse.success) {
      return { success: true, message: n8nResponse.message || "Email sent successfully!" };
    } else {
      return { success: false, message: n8nResponse.message || "Failed to send email." };
    }

  } catch (error) {
    console.error("Error sending email via proxy:", error);
    return { success: false, message: `Failed to send email. Error: ${error instanceof Error ? error.message : String(error)}` };
  }
}

// NEW: Function to ask someone for reports via n8n webhook
export async function askForReports(recipientEmail: string, reportType: string, timeframe: string): Promise<{ success: boolean; message: string }> {
  console.log(`Asking ${recipientEmail} for ${reportType} reports for ${timeframe}.`);

  const subject = `Request for ${reportType} Reports (${timeframe})`;
  const body = `Hi,

Could you please provide the ${reportType} reports for ${timeframe}?

Thanks,
Jarvis (Your AI Assistant)`;

  try {
    const response = await fetch(`/api/ask-for-reports`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ recipientEmail, subject, body })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`API error: ${response.statusText} - ${errorData.message || 'Unknown error'}`);
    }

    const n8nResponse = await response.json();

    if (n8nResponse.success) {
      return { success: true, message: n8nResponse.message || `Request for ${reportType} reports sent to ${recipientEmail} successfully!` };
    } else {
      return { success: false, message: n8nResponse.message || `Failed to send request for ${reportType} reports to ${recipientEmail}.` };
    }

  } catch (error) {
    console.error("Error asking for reports via proxy:", error);
    return { success: false, message: `Failed to send request for reports. Error: ${error instanceof Error ? error.message : String(error)}` };
  }
}


// NEW: Simulated Google Calendar event booking
export async function bookGoogleCalendarEvent(title: string, date: Date, time: string, durationMinutes: number, attendees: string[], retry: boolean = false): Promise<{ success: boolean; message: string; eventLink?: string }> {
  console.log(`Simulating Google Calendar event booking: "${title}" on ${date.toDateString()} at ${time}. Retry: ${retry}`);
  await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate API latency

  // Generate a Google Calendar URL for manual saving (as direct API integration is complex)
  const startTime = `${format(date, 'yyyyMMdd')}T${time.replace(':', '')}00`;
  const endTime = `${format(date, 'yyyyMMdd')}T${format(addMinutes(date, durationMinutes), 'HHmm')}00`;
  
  const eventLink = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${startTime}/${endTime}&details=Simulated+event+details&add=${attendees.map(encodeURIComponent).join(',')}`;

  // Simulate failure on first attempt, success on retry
  if (!retry && Math.random() < 0.6) { // 60% chance of failure on first attempt
    return { success: false, message: "Failed to connect to Google Calendar API (simulated error). Please try again." };
  } else {
    return { 
      success: true, 
      message: `Meeting "${title}" is ready to be saved to your calendar. Click the link below to finalize the booking.`, 
      eventLink 
    };
  }
}

// NEW: Simulated Google Calendar reminder setting
export async function setGoogleCalendarReminder(text: string, date: Date, time: string, retry: boolean = false): Promise<{ success: boolean; message: string; eventLink?: string }> {
  console.log(`Simulating Google Calendar reminder: "${text}" on ${date.toDateString()} at ${time}. Retry: ${retry}`);
  await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate API latency

  // Generate a Google Calendar URL for manual saving (as direct API integration is complex)
  const startTime = `${format(date, 'yyyyMMdd')}T${time.replace(':', '')}00`;
  const endTime = `${format(date, 'yyyyMMdd')}T${time.replace(':', '')}00`; // Reminders are typically zero duration events

  const eventLink = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`REMINDER: ${text}`)}&dates=${startTime}/${endTime}&details=Set+by+Jarvis&sf=true&output=xml`;

  // Simulate failure on first attempt, success on retry
  if (!retry && Math.random() < 0.6) { // 60% chance of failure on first attempt
    return { success: false, message: "Failed to set reminder. Google Calendar API error (simulated). Please try again." };
  } else {
    return { 
      success: true, 
      message: `Reminder "${text}" is ready to be saved to your calendar. Click the link below to finalize the reminder.`,
      eventLink
    };
  }
}

// NEW: Function to generate CEO email draft
export async function generateCEOEmailDraft(topic: string, context?: string): Promise<{ success: boolean; message: string; subject?: string; body?: string }> {
  console.log(`Generating CEO email draft for topic: "${topic}" with context: "${context}"`);

  try {
    const response = await fetch(`/api/ceo/generate-email-draft`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic, context })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`API error: ${response.statusText} - ${errorData.message || 'Unknown error'}`);
    }

    const n8nResponse = await response.json();

    if (n8nResponse.success) {
      return {
        success: true,
        message: n8nResponse.message || "Email draft generated successfully!",
        subject: n8nResponse.data?.subject,
        body: n8nResponse.data?.body,
      };
    } else {
      return { success: false, message: n8nResponse.message || "Failed to generate email draft." };
    }

  } catch (error) {
    console.error("Error generating CEO email draft via proxy:", error);
    // Fallback to a simulated response if API call fails
    await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate latency
    return {
      success: true,
      message: "Simulated email draft generated.",
      subject: `[Simulated] Update on ${topic} - Important Information`,
      body: `Dear Team,

This is a simulated email draft regarding "${topic}".

${context ? `Based on your context: "${context}", here is a detailed message.` : 'Here is a general message related to the topic.'}

Please review the following key points:
*   Point 1: Lorem ipsum dolor sit amet, consectetur adipiscing elit.
*   Point 2: Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
*   Point 3: Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.

Further actions will be communicated shortly.

Best regards,
[Your Name]
CEO, FounderOS

*This is a simulated draft. In a real scenario, this would be generated by AI.*`,
    };
  }
}


export async function sendAIQuery(query: string) {
  console.log(`Sending AI query to proxy: "${query}".`);
  try {
    // Call the local proxy path for AI queries
    const response = await fetch(`/api/ai/query`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query })
    });
    if (!response.ok) {
      throw new Error(`API error: ${response.statusText}`);
    }
    return response.json();
  } catch (error) {
    console.error("Error sending AI query to proxy:", error);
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
}</pre>