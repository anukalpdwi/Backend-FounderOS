import { supabase } from './supabase'; // Import supabase client
import { useAppStore } from './store'; // Import useAppStore
import { Tables } from './supabase'; // Import Tables type

const N8N_BASE_URL = import.meta.env.VITE_N8N_URL || 'http://localhost:5678'; // Fallback for development

export async function generateLeads(industry: string, count: number) {
  console.log(`Generating ${count} leads for ${industry} using Supabase.`);
  
  // Simulate lead generation and then insert into Supabase
  const newLeads = Array.from({ length: count }).map((_, i) => ({
    company_name: `Generated Company ${Date.now() + i}`,
    contact_name: `Contact ${Date.now() + i}`,
    email: `contact${Date.now() + i}@example.com`,
    status: 'new',
    lead_score: Math.floor(Math.random() * 50) + 50, // Score between 50-99
    industry: industry,
    created_at: new Date().toISOString(),
  }));

  const { data, error } = await supabase
    .from('sales_leads')
    .insert(newLeads)
    .select();

  if (error) {
    console.error("Supabase error generating leads:", error);
    throw new Error(`Failed to generate leads: ${error.message}`);
  }
  
  return { success: true, message: `${count} leads generated.`, data: data || [] };
}

export async function generateContent(topic: string, type: Tables['content_queue']['Row']['content_type']) {
  console.log(`Generating ${type} content on topic: ${topic} via Supabase.`);

  const newContent = {
    title: topic,
    content_type: type,
    status: 'draft',
    platform: 'Website', // Default platform
    scheduled_date: new Date().toISOString(),
    performance_metrics: {},
  };

  const { data, error } = await supabase
    .from('content_queue')
    .insert(newContent)
    .select();

  if (error) {
    console.error("Supabase error generating content:", error);
    throw new Error(`Failed to generate content: ${error.message}`);
  }
  
  return { success: true, message: `Content for "${topic}" created.`, data: data ? data[0] : null };
}

export async function generateReport(reportType: string, reportPeriod: string) {
  console.log(`Generating ${reportType} report for ${reportPeriod} via Supabase.`);

  const newReport = {
    report_type: reportType,
    report_period: reportPeriod,
    content: `This is a detailed ${reportType} report for the period of ${reportPeriod}. It includes key financial summaries, performance indicators, and strategic recommendations.`,
    created_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from('reports')
    .insert(newReport)
    .select();

  if (error) {
    console.error("Supabase error generating report:", error);
    throw new Error(`Failed to generate report: ${error.message}`);
  }
  
  return { success: true, message: `Report generated for ${reportPeriod}.`, data: data ? data[0] : null };
}

export async function postJob(jobDetails: { title: string; department: string; location: string; experience_level: Tables['job_postings']['Row']['experience_level']; description: string; }) {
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

export async function generateCEOReport(period: string, focus: string) {
  console.log(`Generating CEO report for period: ${period}, focus: ${focus} via Supabase.`);

  const newCEOReport = {
    summary: `Generated ${period} report focusing on ${focus}.`,
    key_insights: [`Insight 1 for ${focus}`, `Insight 2 for ${focus}`],
    action_items: [`Action 1 for ${focus}`, `Action 2 for ${focus}`],
    created_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from('ceo_reports')
    .insert(newCEOReport)
    .select();

  if (error) {
    console.error("Supabase error generating CEO report:", error);
    throw new Error(`Failed to generate CEO report: ${error.message}`);
  }
  
  return { success: true, message: `CEO report for ${period} generated.`, data: data ? data[0] : null };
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
  const response = await fetch(`${N8N_BASE_URL}/webhook/ai/query`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query })
  });
  if (!response.ok) {
    throw new Error(`API error: ${response.statusText}`);
  }
  return response.json();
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