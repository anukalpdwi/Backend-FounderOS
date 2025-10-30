import { supabase } from './supabase'; // Import supabase client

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
  
  return { success: true, message: `${count} leads generated.`, data };
}

export async function generateContent(topic: string, type: string) {
  console.log(`Simulating API call to generate ${type} content on topic: ${topic}.`);
  // In a real application, you would make a fetch call here:
  // const response = await fetch(`${N8N_BASE_URL}/webhook/cmo/generate-content`, {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify({ topic, type })
  // });
  // if (!response.ok) {
  //   throw new Error(`API error: ${response.statusText}`);
  // }
  // return response.json();
  return { success: true, message: `Content for "${topic}" created.` };
}

export async function generateReport(reportType: string, reportPeriod: string) {
  console.log(`Simulating API call to generate ${reportType} report for ${reportPeriod}.`);
  // In a real application, you would make a fetch call here:
  // const response = await fetch(`${N8N_BASE_URL}/webhook/cfo/generate-report`, {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify({ reportType, reportPeriod })
  // });
  // if (!response.ok) {
  //   throw new Error(`API error: ${response.statusText}`);
  // }
  // return response.json();
  return { success: true, message: `Report generated for ${reportPeriod}.` };
}

export async function postJob(jobDetails: { title: string; department: string; location: string; experience_level: string; description: string; }) {
  console.log(`Simulating API call to post new job: "${jobDetails.title}".`);
  // In a real application, you would make a fetch call here:
  // const response = await fetch(`${N8N_BASE_URL}/webhook/hr/post-job`, {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify(jobDetails)
  // });
  // if (!response.ok) {
  //   throw new Error(`API error: ${response.statusText}`);
  // }
  // return response.json();
  return { success: true, message: `Job "${jobDetails.title}" posted.` };
}

export async function generateCEOReport(period: string, focus: string) {
  console.log(`Simulating API call to generate CEO report for period: ${period}, focus: ${focus}.`);
  // In a real application, you would make a fetch call here:
  // const response = await fetch(`${N8N_BASE_URL}/webhook/ceo/generate-report`, {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify({ period, focus })
  // });
  // if (!response.ok) {
  //   throw new Error(`API error: ${response.statusText}`);
  // }
  // return response.json();
  return { success: true, message: `CEO report for ${period} generated.` };
}

export async function sendAIQuery(query: string) {
  console.log(`Simulating API call for AI query: "${query}".`);
  // In a real application, you would make a fetch call here:
  // const response = await fetch(`${N8N_BASE_URL}/webhook/ai/query`, {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify({ query })
  // });
  // if (!response.ok) {
  //   throw new Error(`API error: ${response.statusText}`);
  // }
  // return response.json();
  return { success: true, response: `AI processed your query: "${query}".` };
}

// Add more API functions for each N8n workflow