"use client";

import React, { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageSquare, Mic, Send, X, Minimize2, Volume2, Settings, Bot, User,
  LayoutDashboard, Target, Briefcase, CalendarDays, Palette, DollarSign, Lightbulb, CheckCircle, Clock, FileText,
  Loader2, // Added Loader2 here
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import MessageDisplay from './MessageDisplay';
import { ChatMessage, UserMessage, AssistantMessage, Action, ChatQuickActionCard } from '@/types';
import { format } from 'date-fns';
import { showSuccess, showError } from '@/utils/toast';
import { generateLeads, generateContent, postJob, generateReport, generateCEOReport } from '@/lib/api'; // Import API functions
import { useNavigate } from 'react-router-dom';
import { useLocation } from 'react-router-dom';
import ChatSettingsDropdown from './ChatSettingsDropdown'; // Import the new settings dropdown
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'; // Import Avatar components

// Mock data for welcome quick actions
const welcomeQuickActions: ChatQuickActionCard[] = [
  { label: "Social Media", icon: Lightbulb, message: "Create a social media post" },
  { label: "Sales Leads", icon: Target, message: "Generate new sales leads" },
  { label: "Hiring", icon: Briefcase, message: "Post a new job opening" },
  { label: "Schedule", icon: CalendarDays, message: "Schedule a meeting" },
  { label: "Creative", icon: Palette, message: "Design an ad" },
  { label: "Finance", icon: DollarSign, message: "What's my runway?" },
];

// Mock quick reply pills
const quickReplyPills = [
  "Yes, do it", "Not yet", "Tell me more",
  "Generate more", "Try again", "Show me",
];

const UniversalChat: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    chatOpen,
    setChatOpen,
    chatMessages,
    addChatMessage,
    clearChatMessages,
    isLoading, // Global loading state from store
    addActivity, // To log activities from chat
    updateSalesAgentStatus, // For sales agent status
    updateCMOAgentStatus, // For CMO agent status
    setGeneratedLeads, // For sales leads
    setGeneratedContent, // For CMO content
    setPostedJobDetails, // For HR jobs
    setGeneratedReport, // For CFO reports
    setGeneratedCEOReport, // For CEO reports
    addJobPosting,
    addContentToLibrary,
    addReport,
    addCEOReport,
    isVoiceOutputEnabled, // From store
    voiceSpeed, // From store
    selectedVoice, // From store
  } = useAppStore();

  const [messageInput, setMessageInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [currentTranscription, setCurrentTranscription] = useState('');
  const [recognition, setRecognition] = useState<SpeechRecognition | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [messageInput]);

  // Initialize Speech Recognition
  useEffect(() => {
    if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const sr = new SpeechRecognition();
      sr.continuous = false;
      sr.interimResults = true;
      sr.lang = 'en-US';

      sr.onresult = (event) => {
        let interimTranscript = '';
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }
        setCurrentTranscription(finalTranscript || interimTranscript);
        if (finalTranscript) {
          setMessageInput(finalTranscript);
        }
      };

      sr.onend = () => {
        setIsRecording(false);
        if (currentTranscription.trim()) {
          handleSendMessage(currentTranscription);
          setCurrentTranscription('');
        }
      };

      sr.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        showError(`Voice input error: ${event.error}`);
        setIsRecording(false);
      };

      setRecognition(sr);
    } else {
      console.warn('Speech Recognition API not supported in this browser.');
    }
  }, []);

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  const handleVoiceInputToggle = () => {
    if (!recognition) {
      showError("Voice input not supported in your browser.");
      return;
    }

    if (isRecording) {
      recognition.stop();
      setIsRecording(false);
    } else {
      setMessageInput('');
      setCurrentTranscription('');
      recognition.start();
      setIsRecording(true);
    }
  };

  const speakText = (text: string) => {
    if (!isVoiceOutputEnabled || !('speechSynthesis' in window)) {
      return;
    }

    stopSpeaking(); // Stop any ongoing speech before starting a new one

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US'; // Default language
    utterance.rate = voiceSpeed;

    const voices = window.speechSynthesis.getVoices();
    let voiceToUse: SpeechSynthesisVoice | undefined;

    if (selectedVoice) {
      voiceToUse = voices.find(v => v.voiceURI === selectedVoice);
    }

    // Fallback to a default English voice if selectedVoice is not found or not set
    if (!voiceToUse) {
      voiceToUse = voices.find(v => v.lang.startsWith('en'));
    }

    if (voiceToUse) {
      utterance.voice = voiceToUse;
    }

    window.speechSynthesis.speak(utterance);
  };

  const simulateJarvisResponse = async (userQuery: string): Promise<AssistantMessage> => {
    setIsSending(true);
    await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate AI processing time

    let responseContent = "I'm still learning, but I'm here to help! Could you rephrase that?";
    let responseType: AssistantMessage['type'] = 'text';
    let responseData: any = {};
    let responseActions: Action[] = [];
    let imageUrl: string | undefined = undefined;
    let progress: number | undefined = undefined;
    let status: AssistantMessage['status'] = 'success';

    const lowerQuery = userQuery.toLowerCase();

    // --- Contextual Awareness (Simplified) ---
    const currentPage = location.pathname;
    if (currentPage.includes('/salesagent') && lowerQuery.includes('results')) {
      responseContent = "Here are your sales campaign results:\n\n• 20 emails sent\n• 8 opened (40%)\n• 2 replied (10%)";
      responseType = 'action_card'; // Using action_card to display structured text
      responseData = {
        title: "Sales Campaign Results",
        description: "Overview of your latest outreach.",
        items: [
          "20 emails sent",
          "8 opened (40%)",
          "2 replied (10%)"
        ]
      };
      responseActions = [{ label: "View Sales Page", onClick: () => navigate('/salesagent') }];
    }
    // --- End Contextual Awareness ---

    // --- Conversation Flows ---
    else if (lowerQuery.includes('social media post') || lowerQuery.includes('twitter post')) {
      responseContent = "Great! I'll create a Twitter post about AI tools for you.\n\nWhat angle should we take?";
      responseActions = [
        { label: "Educational", onClick: () => handleSendMessage("Educational angle for AI tools post") },
        { label: "Listicle", onClick: () => handleSendMessage("Listicle angle for AI tools post") },
        { label: "Personal Story", onClick: () => handleSendMessage("Personal Story angle for AI tools post") },
        { label: "Question", onClick: () => handleSendMessage("Question angle for AI tools post") },
      ];
    } else if (lowerQuery.includes('listicle angle for ai tools post')) {
      responseContent = "Perfect! Give me a moment to create a compelling list post...";
      responseType = 'progress';
      progress = 0;
      status = 'pending';
      const progressMessageId = `progress-${Date.now()}`;
      addChatMessage({ id: progressMessageId, role: 'assistant', content: responseContent, timestamp: new Date(), type: responseType, progress, status });

      await new Promise(resolve => setTimeout(resolve, 2000));
      for (let p = 20; p <= 100; p += 20) {
        await new Promise(resolve => setTimeout(resolve, 500));
        addChatMessage({ id: progressMessageId, role: 'assistant', content: `Generating content... ${p}%`, timestamp: new Date(), type: 'progress', progress: p, status: p === 100 ? 'success' : 'pending' }, true);
      }

      responseContent = `Done! Here's what I created:
'5 AI Tools That Will 10x Your Productivity 🚀

1. ChatGPT - Writing & brainstorming
2. Midjourney - Visual content
3. Notion AI - Note-taking
4. Jasper - Marketing copy
5. Descript - Video editing

Which one are you using? 👇'`;
      responseType = 'image'; // Simulate a Twitter preview card with an image
      imageUrl = 'https://via.placeholder.com/600x300?text=Twitter+Post+Preview';
      responseActions = [
        { label: "Post Now", onClick: () => handleSendMessage("Post this Twitter content now") },
        { label: "Edit", onClick: () => handleSendMessage("Edit this Twitter content") },
        { label: "Regenerate", onClick: () => handleSendMessage("Regenerate this Twitter content") },
      ];
    } else if (lowerQuery.includes('post this twitter content now')) {
      responseContent = "Posting to Twitter... ✓\n\nAll done! Your post is live: [link to simulated post]\n\nWant me to create more content?";
      responseActions = [
        { label: "Yes, please", onClick: () => handleSendMessage("Create more content") },
        { label: "Not right now", onClick: () => handleSendMessage("No more content for now") },
      ];
      addActivity({
        id: `chat-post-twitter-${Date.now()}`,
        agent: 'CMO Agent',
        action: 'Published Twitter post',
        details: '5 AI Tools That Will 10x Your Productivity',
        status: 'success',
        timestamp: new Date(),
        agentIcon: Lightbulb,
        agentColor: 'bg-purple-500',
        actionType: 'post',
      });
      updateCMOAgentStatus('posting_content', 'Published Twitter post');
    }

    else if (lowerQuery.includes('generate new sales leads') || lowerQuery.includes('find me') && lowerQuery.includes('leads')) {
      const numLeadsMatch = lowerQuery.match(/(\d+)\s*leads/);
      const numLeads = numLeadsMatch ? parseInt(numLeadsMatch[1]) : 20;
      const industryMatch = lowerQuery.match(/(saas|healthcare|e-commerce|fintech|ai)\s*leads/);
      const industry = industryMatch ? industryMatch[1].toUpperCase() : 'SaaS';

      responseContent = `I'll find ${numLeads} ${industry} leads for you!\n\nA few quick questions:\n• Company size preference?`;
      responseActions = [
        { label: "Startups", onClick: () => handleSendMessage(`Find ${numLeads} ${industry} leads for startups`) },
        { label: "SMB", onClick: () => handleSendMessage(`Find ${numLeads} ${industry} leads for SMB`) },
        { label: "Enterprise", onClick: () => handleSendMessage(`Find ${numLeads} ${industry} leads for enterprise`) },
        { label: "Any", onClick: () => handleSendMessage(`Find ${numLeads} ${industry} leads for any size`) },
      ];
    } else if (lowerQuery.includes('leads for startups') || lowerQuery.includes('leads for smb') || lowerQuery.includes('leads for enterprise') || lowerQuery.includes('leads for any size')) {
      const numLeadsMatch = lowerQuery.match(/(\d+)\s*leads/);
      const numLeads = numLeadsMatch ? parseInt(numLeadsMatch[1]) : 20;
      const industryMatch = lowerQuery.match(/(saas|healthcare|e-commerce|fintech|ai)/);
      const industry = industryMatch ? industryMatch[1].toUpperCase() : 'SaaS';
      const companySize = lowerQuery.includes('startups') ? 'startup' : lowerQuery.includes('smb') ? 'small' : lowerQuery.includes('enterprise') ? 'enterprise' : null;

      responseContent = `Got it! Searching for ${companySize || 'any size'} ${industry} companies...`;
      responseType = 'progress';
      progress = 0;
      status = 'pending';
      const progressMessageId = `progress-${Date.now()}`;
      addChatMessage({ id: progressMessageId, role: 'assistant', content: responseContent, timestamp: new Date(), type: responseType, progress, status });

      await new Promise(resolve => setTimeout(resolve, 2000));
      for (let p = 20; p <= 100; p += 20) {
        await new Promise(resolve => setTimeout(resolve, 500));
        addChatMessage({ id: progressMessageId, role: 'assistant', content: `Searching... ${p}%`, timestamp: new Date(), type: 'progress', progress: p, status: p === 100 ? 'success' : 'pending' }, true);
      }

      const criteria: LeadCriteria = {
        industry,
        companySize: companySize as any,
        location: 'Worldwide',
        decisionMakerTitles: ['CEO/Founder'],
        numberOfLeads: numLeads,
      };
      const generated = await generateLeads(criteria);
      setGeneratedLeads(generated.data);

      responseContent = `✓ Found ${numLeads} qualified leads!\nAverage lead score: 76/100\n\nTop companies:\n• TechCorp (Score: 92)\n• DataPro (Score: 88)\n• CloudSys (Score: 85)`;
      responseType = 'text';
      responseActions = [
        { label: "View All Leads", onClick: () => navigate('/salesagent') },
        { label: "Send Emails", onClick: () => handleSendMessage("Send emails to these leads") },
        { label: "Make Calls", onClick: () => handleSendMessage("Make calls to these leads") },
        { label: "Just download CSV", onClick: () => handleSendMessage("Download leads CSV") },
      ];
      addActivity({
        id: `chat-lead-gen-${Date.now()}`,
        agent: 'Sales Agent',
        action: `Generated ${numLeads} leads`,
        details: `${industry} industry, ${companySize || 'any size'}`,
        status: 'success',
        timestamp: new Date(),
        agentIcon: Target,
        agentColor: 'bg-fos-blue',
        actionType: 'lead_gen',
      });
      updateSalesAgentStatus('active', `Generated ${numLeads} leads`);
    } else if (lowerQuery.includes('send emails to these leads')) {
      responseContent = "I'll write personalized cold emails for each lead.\n\n[Shows email preview]\n\nWant me to send these?";
      responseActions = [
        { label: "Yes, send them", onClick: () => handleSendMessage("Yes, send the emails") },
        { label: "Let me edit first", onClick: () => handleSendMessage("Edit emails first") },
      ];
    } else if (lowerQuery.includes('yes, send the emails')) {
      responseContent = "Sending emails now...\n\n📧 Sent 5 of 20...\n📧 Sent 12 of 20...\n📧 Sent 20 of 20 ✓\n\nAll emails sent! I'll notify you when you get replies.\n\nCampaign stats will be in the Sales Agent page.";
      responseType = 'progress';
      progress = 0;
      status = 'pending';
      const progressMessageId = `progress-${Date.now()}`;
      addChatMessage({ id: progressMessageId, role: 'assistant', content: responseContent, timestamp: new Date(), type: responseType, progress, status });

      await new Promise(resolve => setTimeout(resolve, 2000));
      for (let p = 25; p <= 100; p += 25) {
        await new Promise(resolve => setTimeout(resolve, 1000));
        addChatMessage({ id: progressMessageId, role: 'assistant', content: `Sending emails... ${p}%`, timestamp: new Date(), type: 'progress', progress: p, status: p === 100 ? 'success' : 'pending', data: { currentCount: p / 5, totalCount: 20, unit: 'emails' } }, true);
      }
      addActivity({
        id: `chat-send-emails-${Date.now()}`,
        agent: 'Sales Agent',
        action: 'Sent cold email campaign',
        details: '20 leads, personalized emails',
        status: 'success',
        timestamp: new Date(),
        agentIcon: FileText,
        agentColor: 'bg-fos-green',
        actionType: 'email',
      });
      updateSalesAgentStatus('running_campaign', 'Sending email campaign');
    }

    else if (lowerQuery.includes('hire a developer') || lowerQuery.includes('post a new job')) {
      responseContent = "I can help you hire a developer!\n\nWhat type of developer?";
      responseActions = [
        { label: "Frontend", onClick: () => handleSendMessage("Hire Frontend Developer") },
        { label: "Backend", onClick: () => handleSendMessage("Hire Backend Developer") },
        { label: "Full Stack", onClick: () => handleSendMessage("Hire Full Stack Developer") },
        { label: "Mobile", onClick: () => handleSendMessage("Hire Mobile Developer") },
      ];
    } else if (lowerQuery.includes('hire full stack developer')) {
      responseContent = "Great! What experience level?";
      responseActions = [
        { label: "Junior", onClick: () => handleSendMessage("Hire Junior Full Stack Developer") },
        { label: "Mid-level", onClick: () => handleSendMessage("Hire Mid-level Full Stack Developer") },
        { label: "Senior", onClick: () => handleSendMessage("Hire Senior Full Stack Developer") },
      ];
    } else if (lowerQuery.includes('hire mid-level full stack developer')) {
      responseContent = `Creating job description for Mid-level Full Stack Developer...
'Mid-Level Full Stack Developer

We're looking for a talented Full Stack Developer to join our growing team...

Requirements:
• 3-5 years experience
• React & Node.js
• Database design
• API development
...'

Looks good?`;
      responseType = 'action_card';
      responseData = {
        title: "Mid-Level Full Stack Developer",
        description: "We're looking for a talented Full Stack Developer to join our growing team...",
        items: [
          "3-5 years experience",
          "React & Node.js",
          "Database design",
          "API development",
        ]
      };
      responseActions = [
        { label: "Yes, post it", onClick: () => handleSendMessage("Yes, post this job") },
        { label: "Edit description", onClick: () => handleSendMessage("Edit job description") },
      ];
    } else if (lowerQuery.includes('yes, post this job')) {
      responseContent = "Where should I post this job?";
      responseActions = [
        { label: "LinkedIn", icon: Lightbulb, onClick: () => handleSendMessage("Post job to LinkedIn") },
        { label: "Twitter", icon: Lightbulb, onClick: () => handleSendMessage("Post job to Twitter") },
        { label: "Indeed", icon: Lightbulb, onClick: () => handleSendMessage("Post job to Indeed") },
        { label: "AngelList", icon: Lightbulb, onClick: () => handleSendMessage("Post job to AngelList") },
      ];
    } else if (lowerQuery.includes('post job to linkedin') || lowerQuery.includes('post job to twitter')) {
      const platforms = lowerQuery.includes('linkedin') && lowerQuery.includes('twitter') ? ['LinkedIn', 'Twitter'] : (lowerQuery.includes('linkedin') ? ['LinkedIn'] : ['Twitter']);
      responseContent = "Posting job now...\n\n";
      responseType = 'progress';
      progress = 0;
      status = 'pending';
      const progressMessageId = `progress-${Date.now()}`;
      addChatMessage({ id: progressMessageId, role: 'assistant', content: responseContent, timestamp: new Date(), type: responseType, progress, status });

      await new Promise(resolve => setTimeout(resolve, 1000));
      for (const platform of platforms) {
        await new Promise(resolve => setTimeout(resolve, 1500));
        addChatMessage({ id: progressMessageId, role: 'assistant', content: `✓ Posted to ${platform}`, timestamp: new Date(), type: 'text', status: 'success' }, true);
      }
      await new Promise(resolve => setTimeout(resolve, 1000));
      responseContent = `Your job is live! Applications will start coming in soon.\n\nI'll screen resumes and show you the best candidates.`;
      const newJob = {
        id: `job-${Date.now()}`,
        title: 'Mid-level Full Stack Developer',
        department: 'Engineering',
        location: 'Remote',
        experience_level: 'mid' as const,
        description: 'We\'re looking for a talented Full Stack Developer...',
        applications_count: 0,
        posted_date: new Date(),
      };
      addJobPosting(newJob);
      setPostedJobDetails(newJob);
      addActivity({
        id: `chat-post-job-${Date.now()}`,
        agent: 'HR Agent',
        action: `Posted new job: ${newJob.title}`,
        details: `Platforms: ${platforms.join(', ')}`,
        status: 'success',
        timestamp: new Date(),
        agentIcon: Briefcase,
        agentColor: 'bg-orange-500',
        actionType: 'job_post',
      });
    }

    else if (lowerQuery.includes('schedule a meeting')) {
      responseContent = "I'll schedule a meeting with john@example.com tomorrow at 2:00 PM.\n\nWhat's the meeting about?";
    } else if (lowerQuery.includes('product demo')) {
      responseContent = "Perfect! Creating meeting...\n\n✓ Meeting scheduled:\n• With: john@example.com\n• When: Tomorrow, Nov 5 at 2:00 PM\n• Topic: Product demo\n• Duration: 1 hour (default)\n\nCalendar invite sent!\n\nWant me to prepare anything for this meeting?";
      responseActions = [
        { label: "Create agenda", onClick: () => handleSendMessage("Create agenda for meeting") },
        { label: "Send pre-meeting materials", onClick: () => handleSendMessage("Send pre-meeting materials") },
        { label: "No thanks", onClick: () => handleSendMessage("No preparations needed") },
      ];
      addActivity({
        id: `chat-schedule-meeting-${Date.now()}`,
        agent: 'CEO Agent',
        action: 'Scheduled meeting',
        details: 'Product demo with john@example.com',
        status: 'success',
        timestamp: new Date(),
        agentIcon: CalendarDays,
        agentColor: 'bg-green-500',
        actionType: 'meeting',
      });
    }

    else if (lowerQuery.includes('what\'s my runway') || lowerQuery.includes('track money')) {
      responseContent = "Let me check your financial situation...";
      responseType = 'action_card';
      responseData = {
        title: "Financial Snapshot",
        description: "💰 Current Runway: 8.5 months",
        items: [
          "Current balance: $1,250,000",
          "Monthly burn: $80,000",
          "Projected out of cash: May 2025"
        ]
      };
      responseActions = [
        { label: "Find cost savings", onClick: () => handleSendMessage("Find cost savings") },
        { label: "Review expenses", onClick: () => handleSendMessage("Review expenses") },
        { label: "No action needed", onClick: () => handleSendMessage("No financial action") },
      ];
      addActivity({
        id: `chat-check-runway-${Date.now()}`,
        agent: 'CFO Agent',
        action: 'Checked financial runway',
        details: 'Current runway: 8.5 months',
        status: 'success',
        timestamp: new Date(),
        agentIcon: DollarSign,
        agentColor: 'bg-teal-500',
        actionType: 'finance',
      });
    } else if (lowerQuery.includes('find cost savings')) {
      responseContent = `Analyzing your expenses...
Found 3 savings opportunities:

1. Cancel unused Notion subscription
   Save: $3,200/year
   
2. Switch Figma to annual billing
   Save: $480/year
   
3. Consolidate email tools
   Save: $1,200/year

Total savings: $4,880/year (extends runway by 0.4 months)

Should I proceed with these cancellations?`;
      responseType = 'action_card';
      responseData = {
        title: "Cost Savings Opportunities",
        description: "Found these opportunities:",
        items: [
          "1. Cancel unused Notion subscription (Save: $3,200/year)",
          "2. Switch Figma to annual billing (Save: $480/year)",
          "3. Consolidate email tools (Save: $1,200/year)",
          "Total savings: $4,880/year (extends runway by 0.4 months)"
        ]
      };
      responseActions = [
        { label: "Yes, cancel them", onClick: () => handleSendMessage("Proceed with cancellations") },
        { label: "Let me review first", onClick: () => handleSendMessage("Review cancellations") },
      ];
      addActivity({
        id: `chat-find-savings-${Date.now()}`,
        agent: 'CFO Agent',
        action: 'Identified cost savings',
        details: 'Total potential savings: $4,880/year',
        status: 'success',
        timestamp: new Date(),
        agentIcon: DollarSign,
        agentColor: 'bg-teal-500',
        actionType: 'finance',
      });
    }

    else if (lowerQuery.includes('design an ad') || lowerQuery.includes('create ads')) {
      responseContent = "I'll design an ad for you!\n\nTell me about your product:";
    } else if (lowerQuery.includes('ai-powered email assistant called inboxgpt')) {
      responseContent = "Nice! What's the main benefit customers get?";
    } else if (lowerQuery.includes('saves 2 hours a day on email')) {
      responseContent = "Perfect! What style do you prefer?";
      responseActions = [
        { label: "Modern", onClick: () => handleSendMessage("Modern ad style") },
        { label: "Bold", onClick: () => handleSendMessage("Bold ad style") },
        { label: "Minimal", onClick: () => handleSendMessage("Minimal ad style") },
        { label: "Professional", onClick: () => handleSendMessage("Professional ad style") },
      ];
    } else if (lowerQuery.includes('modern ad style')) {
      responseContent = "Creating 3 ad variations for you...";
      responseType = 'progress';
      progress = 0;
      status = 'pending';
      const progressMessageId = `progress-${Date.now()}`;
      addChatMessage({ id: progressMessageId, role: 'assistant', content: responseContent, timestamp: new Date(), type: responseType, progress, status });

      await new Promise(resolve => setTimeout(resolve, 2000));
      for (let p = 33; p <= 100; p += 33) {
        await new Promise(resolve => setTimeout(resolve, 1000));
        addChatMessage({ id: progressMessageId, role: 'assistant', content: `Generating ads... ${p}%`, timestamp: new Date(), type: 'progress', progress: p, status: p >= 100 ? 'success' : 'pending' }, true);
      }

      responseContent = `Done! Here are your ads:
Ad 1: Gradient background with bold text
Ad 2: Clean minimal with product screenshot
Ad 3: Dynamic illustration style`;
      responseType = 'image';
      imageUrl = 'https://via.placeholder.com/400x200?text=AI+Ad+Designs';
      responseData = {
        title: "Ad Designs",
        description: "Here are your ad designs:",
        items: [
          "Ad 1: Gradient background with bold text",
          "Ad 2: Clean minimal with product screenshot",
          "Ad 3: Dynamic illustration style",
        ]
      };
      responseActions = [
        { label: "Use Ad 1", onClick: () => handleSendMessage("Use Ad 1") },
        { label: "Use Ad 2", onClick: () => handleSendMessage("Use Ad 2") },
        { label: "Use Ad 3", onClick: () => handleSendMessage("Use Ad 3") },
        { label: "Regenerate", onClick: () => handleSendMessage("Regenerate ads") },
      ];
      addActivity({
        id: `chat-design-ad-${Date.now()}`,
        agent: 'Creative Agent',
        action: 'Generated ad designs',
        details: 'Product: InboxGPT, Style: Modern',
        status: 'success',
        timestamp: new Date(),
        agentIcon: Palette,
        agentColor: 'bg-pink-500',
        actionType: 'design',
      });
      updateCMOAgentStatus('active', 'Generated ad designs');
    } else if (lowerQuery.includes('use ad 2')) {
      responseContent = "Great choice! What should I do with this ad?";
      responseActions = [
        { label: "Post to socials", onClick: () => handleSendMessage("Post ad to socials") },
        { label: "Run paid campaign", onClick: () => handleSendMessage("Run paid ad campaign") },
        { label: "Just download", onClick: () => handleSendMessage("Download ad") },
      ];
    }
    // --- End Conversation Flows ---

    // --- Proactive Suggestions (Simulated) ---
    else if (Math.random() < 0.1 && chatMessages.length > 5) { // 10% chance after 5 messages
      const suggestions = [
        { content: "Hey! I noticed you haven't posted on social media today.\n\nWant me to create a quick post for you?", actions: [{ label: "Sure", onClick: () => handleSendMessage("Sure, create a quick post") }, { label: "Not now", onClick: () => handleSendMessage("Not now for social post") }] },
        { content: "3 leads from yesterday's campaign opened your email but didn't reply.\n\nShould I send a follow-up?", actions: [{ label: "Yes, follow up", onClick: () => handleSendMessage("Yes, follow up with leads") }, { label: "Wait longer", onClick: () => handleSendMessage("Wait longer for leads") }] },
        { content: "Your runway dropped to 8.5 months.\n\nI found $4,880 in potential savings. Want to review?", actions: [{ label: "Show me", onClick: () => handleSendMessage("Show me cost savings") }, { label: "Later", onClick: () => handleSendMessage("Review savings later") }] },
      ];
      const suggestion = suggestions[Math.floor(Math.random() * suggestions.length)];
      responseContent = suggestion.content;
      responseActions = suggestion.actions;
    }
    // --- End Proactive Suggestions ---

    return {
      id: `jarvis-${Date.now()}`,
      role: 'assistant',
      content: responseContent,
      timestamp: new Date(),
      type: responseType,
      data: responseData,
      actions: responseActions,
      imageUrl: imageUrl,
      progress: progress,
      status: status,
    };
  };

  const handleSendMessage = async (message: string, isUpdate = false) => {
    if (!message.trim() && !isUpdate) return;

    const userMessage: UserMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: message,
      timestamp: new Date(),
    };

    if (!isUpdate) {
      addChatMessage(userMessage);
      setMessageInput('');
    }

    // Simulate Jarvis's response
    const jarvisResponse = await simulateJarvisResponse(message);
    addChatMessage(jarvisResponse);
    speakText(jarvisResponse.content); // Speak Jarvis's response
    setIsSending(false);
  };

  const handleQuickReplyClick = (reply: string) => {
    handleSendMessage(reply);
  };

  const handleMinimize = () => {
    stopSpeaking(); // Stop speaking when minimizing
    setChatOpen(false);
  };

  const handleClose = () => {
    stopSpeaking(); // Stop speaking when closing
    setChatOpen(false);
    clearChatMessages();
  };

  // Collapsed Bubble
  if (!chatOpen) {
    return (
      <motion.div
        className="fixed bottom-6 right-6 z-50"
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
      >
        <motion.button
          className={cn(
            "relative h-16 w-16 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 text-white shadow-lg flex items-center justify-center cursor-pointer",
            "animate-pulse-slow group"
          )}
          whileHover={{ scale: 1.05, boxShadow: "0 0 25px rgba(59, 130, 246, 0.8)" }}
          onClick={() => setChatOpen(true)}
          aria-label="Open chat with Jarvis"
        >
          <MessageSquare className="h-8 w-8" />
          <Badge
            variant="secondary"
            className="absolute -top-2 -right-2 px-2 py-1 text-xs font-semibold bg-purple-800 text-white rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          >
            Ask me anything
          </Badge>
          {/* Notification badge placeholder */}
          {/* <Badge className="absolute top-0 right-0 h-5 w-5 flex items-center justify-center p-0 rounded-full bg-red-500 text-white text-xs">
            3
          </Badge> */}
        </motion.button>
      </motion.div>
    );
  }

  // Expanded Chat Window
  return (
    <AnimatePresence>
      {chatOpen && (
        <motion.div
          className="fixed bottom-6 right-6 w-[450px] h-[650px] bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-2xl flex flex-col z-50"
          initial={{ opacity: 0, scale: 0.5, y: 50 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.5, y: 50 }}
          transition={{ duration: 0.3 }}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-700 bg-gradient-to-r from-purple-600/20 to-blue-600/20 backdrop-blur-sm rounded-t-xl">
            <div className="flex items-center space-x-3">
              <Avatar className="h-9 w-9">
                <AvatarImage src="/placeholder.svg" alt="Jarvis Avatar" />
                <AvatarFallback className="bg-purple-500 text-white"><Bot className="h-5 w-5" /></AvatarFallback>
              </Avatar>
              <div>
                <h3 className="text-lg font-semibold text-white">Jarvis</h3>
                <div className="flex items-center text-xs text-gray-300">
                  <span className="h-2 w-2 rounded-full bg-green-500 mr-1 animate-pulse"></span>
                  Online
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <ChatSettingsDropdown /> {/* Integrated the new settings dropdown */}
              <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white hover:bg-white/10" onClick={handleMinimize} aria-label="Minimize chat">
                <Minimize2 className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white hover:bg-white/10" onClick={handleClose} aria-label="Close chat">
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Messages Area */}
          <ScrollArea className="flex-1 p-4 space-y-6 custom-scrollbar">
            {chatMessages.length === 0 ? (
              <MessageDisplay
                message={{
                  id: 'welcome-jarvis',
                  role: 'assistant',
                  content: '',
                  timestamp: new Date(),
                  type: 'welcome',
                  data: { quickActions: welcomeQuickActions },
                }}
                onQuickReply={handleSendMessage}
              />
            ) : (
              chatMessages.map((msg) => (
                <MessageDisplay key={msg.id} message={msg} onQuickReply={handleSendMessage} />
              ))
            )}
            {isSending && (
              <div className="flex items-center space-x-2 text-gray-400 text-sm mt-4">
                <span className="animate-pulse">Jarvis is thinking...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </ScrollArea>

          {/* Quick Reply Pills */}
          {chatMessages.length > 0 && (
            <ScrollArea className="w-full whitespace-nowrap px-4 pb-2">
              <div className="flex space-x-2">
                {quickReplyPills.map((reply, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    className="flex-shrink-0 bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15"
                    onClick={() => handleQuickReplyClick(reply)}
                  >
                    {reply}
                  </Button>
                ))}
              </div>
              <ScrollBar orientation="horizontal" />
            </ScrollArea>
          )}

          {/* Input Area */}
          <div className="p-4 border-t border-gray-700 flex items-end space-x-2">
            {/* Emoji Picker (Placeholder) */}
            <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white hover:bg-white/10" aria-label="Emoji picker">
              😊
            </Button>
            <div className="flex-1 relative">
              <Textarea
                ref={textareaRef}
                placeholder={isRecording ? currentTranscription || "Speak now..." : "Ask me anything or give me a task..."}
                className={cn(
                  "w-full bg-white/5 border-gray-600 text-white placeholder:text-gray-400 rounded-lg focus:border-purple-500 focus:ring-1 focus:ring-purple-500 pr-10 resize-none overflow-hidden",
                  isRecording && "border-red-500 ring-red-500"
                )}
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage(messageInput);
                  }
                }}
                rows={1}
                style={{ minHeight: '40px', maxHeight: '120px' }} // Max 5 lines approx
                disabled={isSending}
              />
              {messageInput.length > 200 && (
                <span className="absolute bottom-2 right-2 text-xs text-gray-400">
                  {messageInput.length}/500
                </span>
              )}
            </div>
            <Button
              variant="ghost"
              size="icon"
              className={cn(
                "text-gray-400 hover:text-white hover:bg-white/10",
                isRecording && "text-red-500 animate-pulse"
              )}
              onClick={handleVoiceInputToggle}
              aria-label={isRecording ? "Stop recording" : "Start voice input"}
              disabled={isSending}
            >
              <Mic className="h-5 w-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="text-gray-400 hover:text-white hover:bg-white/10"
              onClick={() => handleSendMessage(messageInput)}
              aria-label="Send message"
              disabled={!messageInput.trim() || isSending}
            >
              {isSending ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default UniversalChat;