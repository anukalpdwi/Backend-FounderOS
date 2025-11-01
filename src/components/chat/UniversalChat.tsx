"use client";

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageSquare, Mic, Send, X, Minimize2, Volume2, Settings, Bot, User,
  LayoutDashboard, Target, Briefcase, CalendarDays, Palette, DollarSign, Lightbulb, CheckCircle, Clock, FileText,
  Loader2, // Added Loader2 here
  RefreshCw, AlertTriangle,
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import MessageDisplay from './MessageDisplay';
import { ChatMessage, UserMessage, AssistantMessage, Action, ChatQuickActionCard, LeadCriteria, Content, JobPosting, Report, CEOReport } from '@/types';
import { format } from 'date-fns';
import { showSuccess, showError } from '@/utils/toast';
import { generateLeads, generateContent, postJob, generateReport, generateCEOReport } from '@/lib/api'; // Import API functions
import { useNavigate } from 'react-router-dom';
import { useLocation } from 'react-router-dom';
import ChatSettingsDropdown from './ChatSettingsDropdown'; // Import the new settings dropdown
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'; // Import Avatar components
import Modal from '@/components/common/Modal'; // Import generic Modal for confirmations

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

interface ConversationContext {
  lastIntent: string | null;
  entities: Map<string, any>;
  pendingTasks: string[]; // For multi-step tasks
  awaitingConfirmation: boolean;
  confirmationDetails: any;
}

const UniversalChat: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    chatOpen,
    setChatOpen,
    chatMessages,
    addChatMessage,
    clearChatMessages,
    isLoading: globalLoading, // Renamed to avoid conflict with local isLoading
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
    metrics, // For runway
    activities, // For history
  } = useAppStore();

  const [messageInput, setMessageInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [currentTranscription, setCurrentTranscription] = useState(''); // Kept for internal tracking if needed, but messageInput is primary
  const [recognition, setRecognition] = useState<SpeechRecognition | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [conversationContext, setConversationContext] = useState<ConversationContext>({
    lastIntent: null,
    entities: new Map(),
    pendingTasks: [],
    awaitingConfirmation: false,
    confirmationDetails: null,
  });
  const [isConfirmationModalOpen, setIsConfirmationModalOpen] = useState(false);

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
        // Update messageInput with the most recent transcription (final or interim)
        setMessageInput(finalTranscript || interimTranscript);
        // Also update currentTranscription for internal tracking if needed
        setCurrentTranscription(finalTranscript || interimTranscript);
      };

      sr.onend = () => {
        setIsRecording(false);
        if (messageInput.trim()) { // Use messageInput directly as it's updated in real-time
          handleSendMessage(messageInput);
          setMessageInput(''); // Clear after sending
        }
        setCurrentTranscription(''); // Clear interim transcription
      };

      sr.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        if (event.error === 'no-speech') {
          showError("No speech detected. Please try again.");
        } else if (event.error === 'audio-capture') {
          showError("Microphone access denied or not available.");
        } else {
          showError(`Voice input error: ${event.error}`);
        }
        setIsRecording(false);
      };

      setRecognition(sr);
    } else {
      console.warn('Speech Recognition API not supported in this browser.');
    }
  }, [messageInput]); // Added messageInput to dependencies to ensure onend uses latest value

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

  // --- Conversation Patterns: Intent Detection & Entity Extraction ---
  const detectIntent = (message: string): string => {
    const lowerMessage = message.toLowerCase();
    if (lowerMessage.includes('help')) return 'help';
    if (lowerMessage.includes('history') || lowerMessage.includes('activities') || lowerMessage.includes('updates')) return 'history';
    if (lowerMessage.includes('clear')) return 'clear_chat';
    if (lowerMessage.includes('cancel')) return 'cancel_task';
    if (lowerMessage.includes('settings')) return 'settings';
    if (lowerMessage.includes('social media post') || lowerMessage.includes('create post') || lowerMessage.includes('tweet') || lowerMessage.includes('linkedin post')) return 'content_creation';
    if (lowerMessage.includes('generate leads') || lowerMessage.includes('find leads') || lowerMessage.includes('prospects')) return 'lead_generation';
    if (lowerMessage.includes('post job') || lowerMessage.includes('hire') || lowerMessage.includes('recruit')) return 'hiring';
    if (lowerMessage.includes('schedule meeting') || lowerMessage.includes('book meeting') || lowerMessage.includes('calendar')) return 'scheduling';
    if (lowerMessage.includes('runway') || lowerMessage.includes('finances') || lowerMessage.includes('burn rate') || lowerMessage.includes('money')) return 'finance_query';
    if (lowerMessage.includes('design ad') || lowerMessage.includes('create ad') || lowerMessage.includes('visual')) return 'creative_design';
    if (lowerMessage.includes('status report') || lowerMessage.includes('daily summary')) return 'status_report';
    if (lowerMessage.includes('cancel subscriptions')) return 'cancel_subscriptions';
    if (lowerMessage.includes('generate report') || lowerMessage.includes('financial report')) return 'generate_financial_report';
    if (lowerMessage.includes('generate ceo report') || lowerMessage.includes('executive report')) return 'generate_ceo_report';
    return 'general';
  };

  const extractEntities = (message: string): Map<string, any> => {
    const entities = new Map<string, any>();
    const lowerMessage = message.toLowerCase();

    const numMatch = lowerMessage.match(/(\d+)\s*(leads|posts|meetings|items|subscriptions)/);
    if (numMatch) {
      entities.set('count', parseInt(numMatch[1]));
      entities.set('itemType', numMatch[2]);
    }

    const industryMatch = lowerMessage.match(/(saas|healthcare|e-commerce|fintech|ai|real estate|education|manufacturing|professional services)\s*leads?/);
    if (industryMatch) {
      entities.set('industry', industryMatch[1].toUpperCase());
    }

    const emailMatch = lowerMessage.match(/[\w.-]+@[\w.-]+\.\w+/);
    if (emailMatch) {
      entities.set('email', emailMatch[0]);
    }

    const dateMatch = lowerMessage.match(/(today|tomorrow|next week|monday|tuesday|wednesday|thursday|friday|saturday|sunday)/);
    if (dateMatch) {
      entities.set('date', dateMatch[0]);
    }

    return entities;
  };

  // --- Jarvis Response Simulation ---
  const simulateJarvisResponse = useCallback(async (userQuery: string): Promise<AssistantMessage> => {
    setIsSending(true);
    await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate AI processing time

    let responseContent = "I'm still learning, but I'm here to help! Could you rephrase that?";
    let responseType: AssistantMessage['type'] = 'text';
    let responseData: any = {};
    let responseActions: Action[] = [];
    let imageUrl: string | undefined = undefined;
    let progress: number | undefined = undefined;
    let status: AssistantMessage['status'] = 'success';
    let newContext = { ...conversationContext };

    const lowerQuery = userQuery.toLowerCase();
    const entities = extractEntities(userQuery);
    const intent = detectIntent(userQuery);

    // Handle confirmation first
    if (newContext.awaitingConfirmation) {
      if (lowerQuery.includes('yes') || lowerQuery.includes('confirm')) {
        responseContent = `Confirmed! Proceeding with: ${newContext.confirmationDetails.actionLabel}`;
        // Execute the confirmed action
        if (newContext.confirmationDetails.action === 'cancel_subscriptions') {
          showSuccess("Simulating cancellation of subscriptions!");
          responseContent = "All 8 subscriptions have been cancelled. You've saved $170/month!";
          addActivity({
            id: `chat-cancel-subs-${Date.now()}`,
            agent: 'CFO Agent',
            action: 'Cancelled subscriptions',
            details: 'Total savings: $170/month',
            status: 'success',
            timestamp: new Date(),
            agentIcon: DollarSign,
            agentColor: 'bg-teal-500',
            actionType: 'finance',
          });
        }
        newContext.awaitingConfirmation = false;
        newContext.confirmationDetails = null;
        setConversationContext(newContext);
        return { id: `jarvis-${Date.now()}`, role: 'assistant', content: responseContent, timestamp: new Date(), type: responseType, data: responseData, actions: responseActions, imageUrl, progress, status };
      } else if (lowerQuery.includes('no') || lowerQuery.includes('never mind')) {
        responseContent = "Understood. Action cancelled.";
        newContext.awaitingConfirmation = false;
        newContext.confirmationDetails = null;
        setConversationContext(newContext);
        return { id: `jarvis-${Date.now()}`, role: 'assistant', content: responseContent, timestamp: new Date(), type: responseType, data: responseData, actions: responseActions, imageUrl, progress, status };
      }
    }

    // Handle shortcuts and commands
    if (lowerQuery.startsWith('/')) {
      switch (intent) {
        case 'help':
          responseContent = `Here are some commands you can use:
- \`/help\`: Show all commands
- \`/history\`: Show recent activities
- \`/clear\`: Clear conversation
- \`/cancel\`: Cancel current task
- \`/settings\`: Open chat settings
You can also ask quick phrases like "What's my runway?" or "Post something."`;
          break;
        case 'history':
          const recentActivities = activities.slice(0, 5).map(a => `• ${a.agent}: ${a.action} (${formatDistanceToNow(a.timestamp, { addSuffix: true })})`).join('\n');
          responseContent = `Here are your 5 most recent activities:\n${recentActivities || 'No recent activities.'}`;
          responseType = 'text';
          break;
        case 'clear_chat':
          clearChatMessages();
          responseContent = "Conversation cleared!";
          break;
        case 'cancel_task':
          if (newContext.pendingTasks.length > 0) {
            responseContent = `Cancelled current task: ${newContext.pendingTasks[0]}.`;
            newContext.pendingTasks.shift(); // Remove the first pending task
            setConversationContext(newContext);
          } else {
            responseContent = "No active task to cancel.";
          }
          break;
        case 'settings':
          setChatOpen(true); // Ensure chat is open
          // This would typically open a modal or navigate to settings.
          // For now, we'll just acknowledge. The ChatSettingsDropdown is already in the header.
          responseContent = "Opening chat settings. You can find them in the top right corner of this chat window.";
          break;
        default:
          responseContent = `Unknown command: \`${userQuery}\`. Try \`/help\` for a list of commands.`;
      }
      setConversationContext(newContext);
      return { id: `jarvis-${Date.now()}`, role: 'assistant', content: responseContent, timestamp: new Date(), type: responseType, data: responseData, actions: responseActions, imageUrl, progress, status };
    }

    // Handle quick phrases
    if (intent === 'finance_query' && lowerQuery.includes('runway')) {
      responseContent = `Your current runway is **${metrics.runway} months**.
Current MRR: $${metrics.mrr.toLocaleString()}
Monthly Burn Rate: $80,000 (simulated)`;
      responseActions = [
        { label: "Find cost savings", onClick: () => handleSendMessage("Find cost savings") },
        { label: "Review expenses", onClick: () => navigate('/cfoagent') },
      ];
      addActivity({
        id: `chat-check-runway-${Date.now()}`,
        agent: 'CFO Agent',
        action: 'Checked financial runway',
        details: `Current runway: ${metrics.runway} months`,
        status: 'success',
        timestamp: new Date(),
        agentIcon: DollarSign,
        agentColor: 'bg-teal-500',
        actionType: 'finance',
      });
    } else if (intent === 'status_report') {
      const totalTasksToday = activities.filter(activity => format(activity.timestamp, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd')).length;
      responseContent = `Here's your daily summary:
Your AI team completed **${totalTasksToday} tasks** today.
Current runway: **${metrics.runway} months**.
You have **${get().priorities.filter(p => !p.isDismissed).length} active priorities**.`;
      responseActions = [
        { label: "View Dashboard", onClick: () => navigate('/') },
        { label: "View Priorities", onClick: () => navigate('/ceodashboard') },
      ];
    } else if (lowerQuery.includes('show leads')) {
      responseContent = "Opening the Sales Agent page to show your leads.";
      responseActions = [{ label: "Go to Sales Agent", onClick: () => navigate('/salesagent') }];
    } else if (lowerQuery.includes('post something') || lowerQuery.includes('create content')) {
      responseContent = "Opening the CMO Agent page to start content creation.";
      responseActions = [{ label: "Go to CMO Agent", onClick: () => navigate('/cmoagent') }];
    }

    // --- Multi-step Task Handling ---
    if (newContext.pendingTasks.length === 0) {
      const tasksDetected: string[] = [];
      if (lowerQuery.includes('linkedin post')) tasksDetected.push('linkedin_post');
      if (lowerQuery.includes('generate an ad')) tasksDetected.push('generate_ad');
      if (lowerQuery.includes('schedule a meeting')) tasksDetected.push('schedule_meeting');

      if (tasksDetected.length > 1) {
        newContext.pendingTasks = tasksDetected;
        responseContent = `I'll help you with all ${tasksDetected.length} tasks!
Let me break this down:
${tasksDetected.map((task, i) => `${i + 1}. ${task.replace(/_/g, ' ')}`).join('\n')}
Starting with the ${tasksDetected[0].replace(/_/g, ' ')}...`;
        setConversationContext(newContext);
        // Fall through to handle the first task
      }
    }

    // Process current task from pendingTasks or new intent
    const currentTask = newContext.pendingTasks.length > 0 ? newContext.pendingTasks[0] : intent;

    switch (currentTask) {
      case 'content_creation':
      case 'linkedin_post': // Specific multi-step task
        if (newContext.entities.get('content_creation_topic')) {
          responseContent = "Perfect! Give me a moment to create a compelling post...";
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
          imageUrl = 'https://via.placeholder.com/600x300?text=LinkedIn+Post+Preview';
          responseActions = [
            { label: "Post Now", onClick: () => handleSendMessage("Post this LinkedIn content now") },
            { label: "Edit", onClick: () => handleSendMessage("Edit this LinkedIn content") },
            { label: "Regenerate", onClick: () => handleSendMessage("Regenerate this LinkedIn content") },
          ];
          if (newContext.pendingTasks.length > 0) newContext.pendingTasks.shift(); // Complete this task
        } else {
          responseContent = "Great! I'll create a LinkedIn post for you.\n\nWhat topic should we cover?";
          newContext.entities.set('content_creation_topic', true); // Mark that we've asked for topic
        }
        break;

      case 'lead_generation':
        if (newContext.entities.get('lead_generation_industry') && newContext.entities.get('lead_generation_count')) {
          const numLeads = entities.get('count') || newContext.entities.get('lead_generation_count');
          const industry = entities.get('industry') || newContext.entities.get('lead_generation_industry');
          responseContent = `Got it! Searching for ${numLeads} ${industry} companies...`;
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
            companySize: 'small', // Simplified for chat demo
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
          ];
          if (newContext.pendingTasks.length > 0) newContext.pendingTasks.shift(); // Complete this task
        } else if (newContext.entities.get('lead_generation_industry')) {
          responseContent = `How many leads are you looking for in the ${newContext.entities.get('lead_generation_industry')} industry?`;
          newContext.entities.set('lead_generation_count', true);
        } else {
          responseContent = "I'll find new leads for you! What industry are you targeting?";
          newContext.entities.set('lead_generation_industry', true);
        }
        break;

      case 'hiring':
      case 'post_job': // Specific multi-step task
        if (newContext.entities.get('job_title') && newContext.entities.get('experience_level')) {
          const jobTitle = newContext.entities.get('job_title');
          const experienceLevel = newContext.entities.get('experience_level');
          responseContent = `Creating job description for ${experienceLevel} ${jobTitle}...`;
          responseType = 'progress';
          progress = 0;
          status = 'pending';
          const progressMessageId = `progress-${Date.now()}`;
          addChatMessage({ id: progressMessageId, role: 'assistant', content: responseContent, timestamp: new Date(), type: responseType, progress, status });

          await new Promise(resolve => setTimeout(resolve, 2000));
          for (let p = 20; p <= 100; p += 20) {
            await new Promise(resolve => setTimeout(resolve, 500));
            addChatMessage({ id: progressMessageId, role: 'assistant', content: `Drafting description... ${p}%`, timestamp: new Date(), type: 'progress', progress: p, status: p === 100 ? 'success' : 'pending' }, true);
          }

          const newJob: JobPosting = {
            id: `job-${Date.now()}`,
            title: jobTitle,
            department: 'Engineering', // Simplified
            location: 'Remote', // Simplified
            experience_level: experienceLevel,
            description: `We're looking for a talented ${experienceLevel} ${jobTitle} to join our growing team...`,
            applications_count: 0,
            posted_date: new Date(),
            status: 'open',
          };
          addJobPosting(newJob);
          setPostedJobDetails(newJob);

          responseContent = `✓ Job posted for ${jobTitle}!\n\nApplications will start coming in soon. I'll screen resumes and show you the best candidates.`;
          responseActions = [
            { label: "View Job Postings", onClick: () => navigate('/hragent') },
            { label: "Post Another Job", onClick: () => handleSendMessage("Post another job") },
          ];
          if (newContext.pendingTasks.length > 0) newContext.pendingTasks.shift(); // Complete this task
        } else if (newContext.entities.get('job_title')) {
          responseContent = `What experience level are you looking for for a ${newContext.entities.get('job_title')}? (Junior, Mid-level, Senior)`;
          newContext.entities.set('experience_level', true);
        } else {
          responseContent = "I can help you post a new job! What's the job title?";
          newContext.entities.set('job_title', true);
        }
        break;

      case 'scheduling':
      case 'schedule_meeting': // Specific multi-step task
        if (newContext.entities.get('meeting_topic') && newContext.entities.get('meeting_recipient') && newContext.entities.get('meeting_date')) {
          responseContent = `Perfect! Creating meeting...\n\n✓ Meeting scheduled:\n• With: ${newContext.entities.get('meeting_recipient')}\n• When: ${newContext.entities.get('meeting_date')}\n• Topic: ${newContext.entities.get('meeting_topic')}\n• Duration: 1 hour (default)\n\nCalendar invite sent!`;
          responseActions = [
            { label: "View Calendar", onClick: () => navigate('/ceodashboard') },
            { label: "Prepare Agenda", onClick: () => handleSendMessage("Prepare agenda for meeting") },
          ];
          if (newContext.pendingTasks.length > 0) newContext.pendingTasks.shift(); // Complete this task
        } else if (newContext.entities.get('meeting_recipient') && newContext.entities.get('meeting_date')) {
          responseContent = `And when should we schedule it? (e.g., "tomorrow at 2 PM")`;
          newContext.entities.set('meeting_date', true);
        } else {
          responseContent = "I can schedule a meeting for you. Who should I schedule it with?";
          newContext.entities.set('meeting_recipient', entities.get('email') || 'john@example.com');
        }
        break;

      case 'creative_design':
      case 'generate_ad': // Specific multi-step task
        if (newContext.entities.get('ad_product') && newContext.entities.get('ad_benefit') && newContext.entities.get('ad_style')) {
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

          responseContent = `Done! Here are your ads for "${newContext.entities.get('ad_product')}":
Ad 1: Gradient background with bold text
Ad 2: Clean minimal with product screenshot
Ad 3: Dynamic illustration style`;
          responseType = 'image';
          imageUrl = 'https://via.placeholder.com/400x200?text=AI+Ad+Designs';
          responseActions = [
            { label: "Use Ad 1", onClick: () => handleSendMessage("Use Ad 1") },
            { label: "Use Ad 2", onClick: () => handleSendMessage("Use Ad 2") },
            { label: "Use Ad 3", onClick: () => handleSendMessage("Use Ad 3") },
            { label: "Regenerate", onClick: () => handleSendMessage("Regenerate ads") },
          ];
          if (newContext.pendingTasks.length > 0) newContext.pendingTasks.shift(); // Complete this task
        } else if (newContext.entities.get('ad_product') && newContext.entities.get('ad_benefit')) {
          responseContent = "What style do you prefer for the ad? (Modern, Bold, Minimal, Professional)";
          newContext.entities.set('ad_style', true);
        } else if (newContext.entities.get('ad_product')) {
          responseContent = "And what's the main benefit customers get from it?";
          newContext.entities.set('ad_benefit', true);
        } else {
          responseContent = "I'll design an ad for you! What product is it for?";
          newContext.entities.set('ad_product', true);
        }
        break;

      case 'cancel_subscriptions':
        newContext.awaitingConfirmation = true;
        newContext.confirmationDetails = {
          action: 'cancel_subscriptions',
          actionLabel: 'cancelling 8 subscriptions',
          details: `
• Notion ($16/mo)
• Figma ($12/mo)
• Adobe CC ($55/mo)
• Mailchimp ($30/mo)
• SendGrid ($15/mo)
• Zapier ($20/mo)
• Calendly ($10/mo)
• Grammarly ($12/mo)

Total savings: $170/month
          `,
        };
        responseContent = `⚠️ Hold on! You're about to cancel 8 subscriptions:
${newContext.confirmationDetails.details}
Are you sure?`;
        responseActions = [
          { label: "Yes, cancel all", onClick: () => handleSendMessage("Yes, confirm cancellation") },
          { label: "Let me review", onClick: () => handleSendMessage("No, let me review") },
          { label: "Never mind", onClick: () => handleSendMessage("Never mind") },
        ];
        setIsConfirmationModalOpen(true);
        break;

      case 'generate_financial_report':
        responseContent = "I can generate a financial report for you. What period should it cover (e.g., 'Monthly', 'Quarterly') and what should be the main focus (e.g., 'Revenue Analysis', 'Expense Breakdown')?";
        responseActions = [
          { label: "Go to CFO Agent", onClick: () => navigate('/cfoagent') },
          { label: "Generate Monthly Report", onClick: () => handleSendMessage("Generate a monthly financial report focusing on overall performance") },
        ];
        break;

      case 'generate_ceo_report':
        responseContent = "I can generate a CEO report for you. What period should it cover (e.g., 'Quarterly', 'Annual') and what should be the main focus (e.g., 'Overall Performance', 'Growth Opportunities')?";
        responseActions = [
          { label: "Go to CEO Agent", onClick: () => navigate('/ceoagent') },
          { label: "Generate Quarterly Report", onClick: () => handleSendMessage("Generate a quarterly CEO report focusing on overall performance") },
        ];
        break;

      case 'general':
      default:
        // Simulate an error for specific keywords
        if (lowerQuery.includes('connect to twitter') && Math.random() < 0.5) { // 50% chance of error
          responseContent = "Oops! I couldn't connect to Twitter.\n\nThe error: Authentication failed\n\nLet's reconnect your account:";
          responseType = 'text';
          responseActions = [
            { label: "Reconnect Twitter", onClick: () => showSuccess("Simulating Twitter reconnection!") },
            { label: "Try Again", onClick: () => handleSendMessage(userQuery) },
            { label: "Skip", onClick: () => showSuccess("Skipping Twitter connection.") },
          ];
          status = 'failed';
        } else if (lowerQuery.includes('find leads') && lowerQuery.includes('no match') && Math.random() < 0.5) {
          responseContent = "I couldn't find any leads matching those criteria.\n\nWant to try different filters?";
          responseType = 'text';
          responseActions = [
            { label: "Change Criteria", onClick: () => navigate('/salesagent') },
            { label: "Try Different Industry", onClick: () => handleSendMessage("Find leads in a different industry") },
          ];
          status = 'failed';
        } else {
          responseContent = "I'm not sure how to help with that. Here are some things I can do:";
          responseActions = [
            { label: "Generate Leads", icon: Target, onClick: () => handleSendMessage("Generate new sales leads") },
            { label: "Create Content", icon: Megaphone, onClick: () => handleSendMessage("Create a social media post") },
            { label: "Post a Job", icon: Briefcase, onClick: () => handleSendMessage("Post a new job opening") },
            { label: "Generate Report", icon: FileText, onClick: () => handleSendMessage("Generate a financial report") },
            { label: "Get Help", icon: Lightbulb, onClick: () => handleSendMessage("/help") },
          ];
        }
        break;
    }

    setConversationContext(newContext);
    return { id: `jarvis-${Date.now()}`, role: 'assistant', content: responseContent, timestamp: new Date(), type: responseType, data: responseData, actions: responseActions, imageUrl, progress, status };
  }, [conversationContext, activities, metrics, addChatMessage, addActivity, clearChatMessages, navigate, setGeneratedLeads, setGeneratedContent, setPostedJobDetails, setGeneratedReport, setGeneratedCEOReport, addJobPosting, addContentToLibrary, addReport, addCEOReport, updateSalesAgentStatus, updateCMOAgentStatus]);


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

  // --- Keyboard Shortcuts ---
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
        event.preventDefault();
        setChatOpen(!chatOpen);
      } else if ((event.metaKey || event.ctrlKey) && event.key === '/') {
        event.preventDefault();
        setChatOpen(true);
        handleSendMessage('/help');
      } else if (event.key === 'Escape' && chatOpen) {
        event.preventDefault();
        setChatOpen(false);
      } else if ((event.metaKey || event.ctrlKey) && event.key === 'r' && chatOpen) {
        event.preventDefault();
        // Simulate regenerate last response
        const lastUserMessage = chatMessages.filter(msg => msg.role === 'user').pop();
        if (lastUserMessage) {
          handleSendMessage(lastUserMessage.content);
          showSuccess("Regenerating last response...");
        } else {
          showError("No previous message to regenerate response for.");
        }
      } else if ((event.metaKey || event.ctrlKey) && event.key === 'l' && chatOpen) {
        event.preventDefault();
        handleSendMessage('/clear');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [chatOpen, chatMessages, setChatOpen, handleSendMessage, clearChatMessages]);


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
                <Loader2 className="h-4 w-4 animate-spin" />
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
                placeholder={isRecording ? currentTranscription || "Listening..." : "Ask me anything or give me a task..."}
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

          {/* Confirmation Modal */}
          <Modal
            isOpen={isConfirmationModalOpen}
            onClose={() => setIsConfirmationModalOpen(false)}
            title="Confirm Action"
            description="Please review the details before confirming."
          >
            <div className="space-y-4">
              <p className="text-lg font-semibold text-white">
                {conversationContext.confirmationDetails?.actionLabel}
              </p>
              {conversationContext.confirmationDetails?.details && (
                <div className="bg-white/5 border border-gray-600 rounded-lg p-3 text-sm text-gray-300 prose prose-invert max-w-none">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {conversationContext.confirmationDetails.details}
                  </ReactMarkdown>
                </div>
              )}
              <div className="flex justify-end gap-2 mt-4">
                <Button
                  variant="outline"
                  className="bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15 hover:text-white rounded-lg"
                  onClick={() => {
                    setIsConfirmationModalOpen(false);
                    handleSendMessage("No, never mind");
                  }}
                >
                  Never mind
                </Button>
                <Button
                  className="bg-red-600 hover:bg-red-700 text-white rounded-lg"
                  onClick={() => {
                    setIsConfirmationModalOpen(false);
                    handleSendMessage("Yes, confirm");
                  }}
                >
                  Confirm
                </Button>
              </div>
            </div>
          </Modal>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default UniversalChat;