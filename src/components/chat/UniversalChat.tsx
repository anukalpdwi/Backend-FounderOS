"use client";

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageSquare, Mic, Send, X, Minimize2, Volume2, Settings, Bot, User,
  LayoutDashboard, Target, Briefcase, CalendarDays, Palette, DollarSign, Lightbulb, CheckCircle, Clock, FileText,
  Loader2, // Added Loader2 here
  RefreshCw, AlertTriangle, Mail, CalendarPlus, // Added Mail icon for Telegram-to-Email, CalendarPlus for meetings/reminders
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
import { format, formatDistanceToNow, parseISO, addMinutes, addHours, addDays, subDays, setHours, setMinutes } from 'date-fns'; // Added parseISO, addMinutes, addHours, addDays, subDays, setHours, setMinutes
import { showSuccess, showError } from '@/utils/toast';
import { generateLeads, generateContent, postJob, generateReport, generateCEOReport, sendTelegramMessageToEmail, sendEmail, bookGoogleCalendarEvent, setGoogleCalendarReminder } from '@/lib/api'; // Import new API functions
import { useNavigate } from 'react-router-dom';
import { useLocation } from 'react-router-dom';
import ChatSettingsDropdown from './ChatSettingsDropdown'; // Import the new settings dropdown
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'; // Import Avatar components
import Modal from '@/components/common/Modal'; // Import generic Modal for confirmations
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

// Mock data for welcome quick actions
const welcomeQuickActions: ChatQuickActionCard[] = [
  { label: "Social Media", icon: Lightbulb, message: "Create a social media post" },
  { label: "Sales Leads", icon: Target, message: "Generate new sales leads" },
  { label: "Hiring", icon: Briefcase, message: "Post a new job opening" },
  { label: "Book Meeting", icon: CalendarPlus, message: "Book a meeting" }, // New quick action
  { label: "Set Reminder", icon: CalendarDays, message: "Set a reminder" }, // New quick action
  { label: "Send Email", icon: Mail, message: "Send an email" }, // New quick action
  { label: "Finance", icon: DollarSign, message: "What's my runway?" },
  { label: "Telegram to Email", icon: Mail, message: "Send a Telegram message to an email" },
];

interface ConversationContext {
  lastIntent: string | null;
  entities: Map<string, any>;
  pendingTasks: string[];
  awaitingConfirmation: boolean;
  confirmationDetails: {
    action: string;
    actionLabel: string;
    details?: string;
    payload?: any;
    retryAttempt?: number; // Added for retry logic
  } | null;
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
    setSalesWizardStep, // Sales wizard
    setCmoWizardStep, // CMO wizard
    setHrWizardStep, // HR wizard
    setCfoWizardStep, // CFO wizard
    setCeoWizardStep, // CEO wizard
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
    if (lowerMessage.includes('social media post') || lowerMessage.includes('create post') || lowerMessage.includes('tweet') || lowerMessage.includes('linkedin post') || lowerMessage.includes('content')) return 'content_creation';
    if (lowerMessage.includes('generate leads') || lowerMessage.includes('find leads') || lowerMessage.includes('prospects')) return 'lead_generation';
    if (lowerMessage.includes('post job') || lowerMessage.includes('hire') || lowerMessage.includes('recruit')) return 'hiring';
    if (lowerMessage.includes('book meeting') || lowerMessage.includes('schedule meeting') || lowerMessage.includes('book a meeting')) return 'book_meeting'; // New intent
    if (lowerMessage.includes('set reminder') || lowerMessage.includes('create reminder')) return 'set_reminder'; // New intent
    if (lowerMessage.includes('send email') || lowerMessage.includes('compose email')) return 'send_email'; // New intent
    if (lowerMessage.includes('runway') || lowerMessage.includes('finances') || lowerMessage.includes('burn rate') || lowerMessage.includes('money')) return 'finance_query';
    if (lowerMessage.includes('design ad') || lowerMessage.includes('create ad') || lowerMessage.includes('visual')) return 'creative_design';
    if (lowerMessage.includes('status report') || lowerMessage.includes('daily summary')) return 'status_report';
    if (lowerMessage.includes('cancel subscriptions')) return 'cancel_subscriptions';
    if (lowerMessage.includes('generate report') || lowerMessage.includes('financial report')) return 'generate_financial_report';
    if (lowerMessage.includes('generate ceo report') || lowerMessage.includes('executive report')) return 'generate_ceo_report';
    if (lowerMessage.includes('send telegram message') || lowerMessage.includes('telegram to email') || lowerMessage.includes('send telegram to')) return 'send_telegram_email';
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
      entities.set('industry', industryMatch[1].charAt(0).toUpperCase() + industryMatch[1].slice(1));
    }

    const emailMatch = lowerMessage.match(/[\w.-]+@[\w.-]+\.\w+/);
    if (emailMatch) {
      entities.set('email', emailMatch[0]);
    }
    
    // Bulk email extraction (simplified, comma/space separated)
    const bulkEmailMatch = lowerMessage.match(/(?:emails are|to|for)\s*([\w\s,.-]+@[\w\s,.-]+\.\w+(?:[\s,]+[\w\s,.-]+@[\w\s,.-]+\.\w+)*)/);
    if (bulkEmailMatch) {
        const emails = bulkEmailMatch[1].split(/[\s,]+/).filter(e => e.includes('@'));
        if (emails.length > 0) {
            entities.set('bulk_emails', emails);
        }
    }

    // Spreadsheet link extraction (simulated)
    if (lowerMessage.includes('spreadsheet link') || lowerMessage.includes('google sheet') || lowerMessage.includes('excel file')) {
        entities.set('spreadsheet_link', 'https://docs.google.com/spreadsheets/d/example');
    }


    // Date extraction (simplified)
    const today = format(new Date(), 'yyyy-MM-dd');
    const tomorrow = format(addDays(new Date(), 1), 'yyyy-MM-dd');
    const dayAfterTomorrow = format(addDays(new Date(), 2), 'yyyy-MM-dd');

    if (lowerMessage.includes('today')) entities.set('date', today);
    else if (lowerMessage.includes('tomorrow')) entities.set('date', tomorrow);
    else if (lowerMessage.includes('day after tomorrow')) entities.set('date', dayAfterTomorrow);
    else {
      const specificDateMatch = lowerMessage.match(/on\s*(january|february|march|april|may|june|july|august|september|october|november|december)\s*(\d{1,2})(?:st|nd|rd|th)?/);
      if (specificDateMatch) {
        const month = specificDateMatch[1];
        const day = specificDateMatch[2];
        // Basic year assumption for current year
        const year = new Date().getFullYear();
        try {
          const parsedDate = parseISO(`${year}-${month.substring(0, 3)}-${day}`);
          if (!isNaN(parsedDate.getTime())) {
            entities.set('date', format(parsedDate, 'yyyy-MM-dd'));
          }
        } catch (e) { /* ignore parsing errors */ }
      }
    }

    // Time extraction (simplified)
    const timeMatch = lowerMessage.match(/at\s*(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)/);
    if (timeMatch) {
      let timeString = timeMatch[1].replace(/\s/g, '').toLowerCase();
      if (!timeString.includes(':')) { // If no minutes, assume :00
        timeString = timeString.replace('am', ':00am').replace('pm', ':00pm');
      }
      entities.set('time', timeString);
    }

    const jobTitleMatch = lowerMessage.match(/(?:post a new job for |post a job for |job title is |looking for a )([\w\s]+?)(?: position| role| job|$)/);
    if (jobTitleMatch) {
      entities.set('job_title', jobTitleMatch[1].trim());
    }

    const experienceLevelMatch = lowerMessage.match(/(junior|mid-level|mid|senior)\s*(?:engineer|developer|designer|manager|position|role)/);
    if (experienceLevelMatch) {
      entities.set('experience_level', experienceLevelMatch[1].replace('-level', ''));
    }

    const reportPeriodMatch = lowerMessage.match(/(daily|weekly|monthly|quarterly|annual)\s*(?:report)?/);
    if (reportPeriodMatch) {
      entities.set('report_period', reportPeriodMatch[1].charAt(0).toUpperCase() + reportPeriodMatch[1].slice(1));
    }

    const reportFocusMatch = lowerMessage.match(/(overall performance|financial health|growth opportunities|operational efficiency|market position|revenue analysis|expense breakdown|cash flow|profitability|budget variance)/);
    if (reportFocusMatch) {
      entities.set('report_focus', reportFocusMatch[1].charAt(0).toUpperCase() + reportFocusMatch[1].slice(1));
    }

    // Extract message content for Telegram
    const telegramMessageMatch = lowerMessage.match(/(?:send a telegram message that says |send a telegram message with |message is )"([^"]+)"/);
    if (telegramMessageMatch) {
      entities.set('telegram_message_content', telegramMessageMatch[1]);
    } else {
      // Broader match for message content if not explicitly quoted
      const genericMessageMatch = lowerMessage.match(/(?:send a telegram message to .*? with |send a telegram message to .*? that says |send a telegram message to .*? about )(.+)/);
      if (genericMessageMatch && !lowerMessage.includes('send a telegram message to')) { // Avoid capturing the whole phrase if it's just initiating
         entities.set('telegram_message_content', genericMessageMatch[1].trim());
      }
    }

    // Meeting/Reminder/Email specific entities
    const meetingTitleMatch = lowerMessage.match(/(?:book a meeting for |meeting about |meeting titled )"([^"]+)"/);
    if (meetingTitleMatch) entities.set('meeting_title', meetingTitleMatch[1]);

    const reminderTextMatch = lowerMessage.match(/(?:set a reminder to |remind me to )"([^"]+)"/);
    if (reminderTextMatch) entities.set('reminder_text', reminderTextMatch[1]);

    const emailSubjectMatch = lowerMessage.match(/(?:subject is |with subject )"([^"]+)"/);
    if (emailSubjectMatch) entities.set('email_subject', emailSubjectMatch[1]);

    const emailBodyMatch = lowerMessage.match(/(?:body is |with body )"([^"]+)"/);
    if (emailBodyMatch) entities.set('email_body', emailBodyMatch[1]);

    const attendeesMatch = lowerMessage.match(/(?:with|and)\s*([\w\s,]+?)(?:\s*at|\s*on|\s*for|$)/);
    if (attendeesMatch) {
      const attendeesString = attendeesMatch[1].replace(' and ', ',').trim();
      entities.set('attendees', attendeesString.split(',').map((s: string) => s.trim()));
    }

    return entities;
  };

  // --- Jarvis Response Simulation ---
  const simulateJarvisResponse = useCallback(async (userQuery: string, retryAttempt: number = 0): Promise<AssistantMessage> => {
    setIsSending(true);
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate AI processing time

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
    if (newContext.awaitingConfirmation && newContext.confirmationDetails) {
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
        } else if (newContext.confirmationDetails.action === 'book_meeting' && newContext.confirmationDetails.payload) {
          const payload = newContext.confirmationDetails.payload;
          const apiResult = await bookGoogleCalendarEvent(payload.title, payload.date, payload.time, payload.durationMinutes, payload.attendees, retryAttempt > 0);
          
          if (apiResult.success) {
            responseContent = `${apiResult.message}
            
**Title:** ${payload.title}
**Date:** ${format(payload.date, 'PPP')}
**Time:** ${payload.time}`;
            
            responseActions = [
              { 
                label: "Finalize in Google Calendar", 
                onClick: () => window.open(apiResult.eventLink, '_blank'), 
                icon: CalendarPlus,
                variant: 'default'
              }
            ];

            // Send confirmation email to attendees (simulated)
            if (payload.attendeeEmails && payload.attendeeEmails.length > 0) {
                const emailSubject = `Meeting Confirmation: ${payload.title}`;
                const emailBody = `Hi,\n\nThis is a confirmation for the meeting titled "${payload.title}" scheduled for ${format(payload.date, 'PPP')} at ${payload.time}. Please click the link below to add it to your calendar:\n\n${apiResult.eventLink}\n\nThanks,\nJarvis`;
                
                // Simulate sending email to all attendees
                payload.attendeeEmails.forEach(async (email: string) => {
                    await sendEmail(email, emailSubject, emailBody);
                });

                responseContent += `\n\nConfirmation emails sent to ${payload.attendeeEmails.length} attendees.`;
                addActivity({
                    id: `chat-send-meeting-email-${Date.now()}`,
                    agent: 'Email Agent',
                    action: `Sent meeting confirmation for "${payload.title}"`,
                    details: `Recipients: ${payload.attendeeEmails.join(', ')}`,
                    status: 'success',
                    timestamp: new Date(),
                    agentIcon: Mail,
                    agentColor: 'bg-blue-500',
                    actionType: 'email',
                });
            }

            addActivity({
              id: `chat-book-meeting-${Date.now()}`,
              agent: 'Google Calendar Agent',
              action: `Prepared meeting: "${payload.title}"`,
              details: `Date: ${format(payload.date, 'MMM dd')} Time: ${payload.time}`,
              status: 'pending', // Set to pending until user clicks the link
              timestamp: new Date(),
              agentIcon: CalendarPlus,
              agentColor: 'bg-green-500',
              actionType: 'meeting',
            });
          } else {
            responseContent = `Failed to book meeting: ${apiResult.message}`;
            status = 'error';
            responseType = 'error';
            responseActions = [
              { label: "Retry", onClick: () => handleSendMessage("Yes, confirm", (newContext.confirmationDetails?.retryAttempt || 0) + 1), icon: RefreshCw },
              { label: "Cancel", onClick: () => handleSendMessage("No, never mind"), variant: 'destructive' }
            ];
            showError(responseContent);
          }
        } else if (newContext.confirmationDetails.action === 'set_reminder' && newContext.confirmationDetails.payload) {
          const payload = newContext.confirmationDetails.payload;
          const apiResult = await setGoogleCalendarReminder(payload.text, payload.date, payload.time, retryAttempt > 0);
          
          if (apiResult.success) {
            responseContent = `${apiResult.message}
            
**Reminder:** ${payload.text}
**Date:** ${format(payload.date, 'PPP')}
**Time:** ${payload.time}`;

            responseActions = [
              { 
                label: "Finalize Reminder in Google Calendar", 
                onClick: () => window.open(apiResult.eventLink, '_blank'), 
                icon: CalendarDays,
                variant: 'default'
              }
            ];

            addActivity({
              id: `chat-set-reminder-${Date.now()}`,
              agent: 'Google Calendar Agent',
              action: `Prepared reminder: "${payload.text}"`,
              details: `Date: ${format(payload.date, 'PPP')} Time: ${payload.time}`,
              status: 'pending', // Set to pending until user clicks the link
              timestamp: new Date(),
              agentIcon: CalendarDays,
              agentColor: 'bg-green-500',
              actionType: 'meeting',
            });
          } else {
            responseContent = `Failed to set reminder: ${apiResult.message}`;
            status = 'error';
            responseType = 'error';
            responseActions = [
              { label: "Retry", onClick: () => handleSendMessage("Yes, confirm", (newContext.confirmationDetails?.retryAttempt || 0) + 1), icon: RefreshCw },
              { label: "Cancel", onClick: () => handleSendMessage("No, never mind"), variant: 'destructive' }
            ];
            showError(responseContent);
          }
        } else if (newContext.confirmationDetails.action === 'send_email' && newContext.confirmationDetails.payload) {
          const payload = newContext.confirmationDetails.payload;
          const apiResult = await sendEmail(payload.recipient, payload.subject, payload.body);
          if (apiResult.success) {
            responseContent = `Successfully sent email to ${payload.recipient} with subject "${payload.subject}"!`;
            addActivity({
              id: `chat-send-email-${Date.now()}`,
              agent: 'Email Agent',
              action: `Sent email to ${payload.recipient}`,
              details: `Subject: "${payload.subject}"`,
              status: 'success',
              timestamp: new Date(),
              agentIcon: Mail,
              agentColor: 'bg-blue-500',
              actionType: 'email',
            });
          } else {
            responseContent = `Failed to send email to ${payload.recipient}: ${apiResult.message}`;
            status = 'error';
            responseType = 'error';
            responseActions = [
              { label: "Retry", onClick: () => handleSendMessage("Yes, confirm", (newContext.confirmationDetails?.retryAttempt || 0) + 1), icon: RefreshCw },
              { label: "Cancel", onClick: () => handleSendMessage("No, never mind"), variant: 'destructive' }
            ];
            showError(responseContent);
          }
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
    // If a task is pending, try to fulfill it with current input
    if (newContext.pendingTasks.length > 0) {
      const currentPendingTask = newContext.pendingTasks[0];

      if (currentPendingTask === 'content_creation_topic') {
        newContext.entities.set('content_creation_topic_value', userQuery);
        newContext.pendingTasks.shift(); // Remove topic request
        newContext.pendingTasks.unshift('content_creation_type'); // Next, ask for type
        responseContent = `Got it! So, "${userQuery}". What type of content are you looking for? (e.g., "social media post", "blog post", "email campaign")`;
      } else if (currentPendingTask === 'content_creation_type') {
        const contentTypeMatch = lowerQuery.match(/(social media post|blog post|email campaign|video script|twitter thread)/);
        if (contentTypeMatch) {
          const contentType = contentTypeMatch[1].replace(/\s/g, '_') as Content['content_type'];
          newContext.entities.set('content_creation_type_value', contentType);
          newContext.pendingTasks.shift(); // Remove type request
          responseContent = `Okay, a ${contentType.replace(/_/g, ' ')}. I'll take you to the CMO Agent to finalize the details and generate the draft.`;
          responseActions = [{ label: "Go to CMO Agent", onClick: () => { setCmoWizardStep(2); setChatOpen(false); navigate('/cmoagent'); } }];
          setChatOpen(false); // Close chat when navigating to agent page
          setCmoWizardStep(2); // Set CMO wizard to form step
          navigate('/cmoagent');
          addActivity({
            id: `chat-cmo-init-${Date.now()}`,
            agent: 'CMO Agent',
            action: `Initiated ${contentType.replace(/_/g, ' ')} creation`,
            details: `Topic: ${newContext.entities.get('content_creation_topic_value')}`,
            status: 'success',
            timestamp: new Date(),
            agentIcon: Megaphone,
            agentColor: 'bg-purple-500',
            actionType: 'post',
          });
        } else {
          responseContent = "I didn't quite catch the content type. Please specify: 'social media post', 'blog post', 'email campaign', 'video script', or 'twitter thread'.";
        }
      } else if (currentPendingTask === 'lead_generation_industry') {
        const industry = entities.get('industry');
        if (industry) {
          newContext.entities.set('lead_generation_industry_value', industry);
          newContext.pendingTasks.shift(); // Remove industry request
          newContext.pendingTasks.unshift('lead_generation_count'); // Next, ask for count
          responseContent = `Great! You're targeting the ${industry} industry. How many leads should I generate? (e.g., "20 leads")`;
        } else {
          responseContent = "I couldn't identify the industry. Please tell me which industry you're targeting (e.g., 'SaaS', 'Healthcare').";
        }
      } else if (currentPendingTask === 'lead_generation_count') {
        const count = entities.get('count');
        if (count) {
          newContext.entities.set('lead_generation_count_value', count);
          newContext.pendingTasks.shift(); // Remove count request
          responseContent = `Understood! I'll generate ${count} leads for the ${newContext.entities.get('lead_generation_industry_value')} industry. I'll take you to the Sales Agent to start the process.`;
          responseActions = [{ label: "Go to Sales Agent", onClick: () => { setSalesWizardStep(1); setChatOpen(false); navigate('/salesagent'); } }];
          setChatOpen(false); // Close chat when navigating to agent page
          setSalesWizardStep(1); // Set Sales wizard to form step
          navigate('/salesagent');
          addActivity({
            id: `chat-sales-init-${Date.now()}`,
            agent: 'Sales Agent',
            action: `Initiated lead generation for ${newContext.entities.get('lead_generation_industry_value')}`,
            details: `Target: ${count} leads`,
            status: 'success',
            timestamp: new Date(),
            agentIcon: Target,
            agentColor: 'bg-fos-blue',
            actionType: 'lead_gen',
          });
        } else {
          responseContent = "Please specify the number of leads you'd like to generate.";
        }
      } else if (currentPendingTask === 'hiring_job_title') {
        const jobTitle = entities.get('job_title');
        if (jobTitle) {
          newContext.entities.set('hiring_job_title_value', jobTitle);
          newContext.pendingTasks.shift(); // Remove job title request
          newContext.pendingTasks.unshift('hiring_experience_level'); // Next, ask for experience level
          responseContent = `Okay, a "${jobTitle}" position. What experience level are you looking for? (e.g., "junior", "mid-level", "senior")`;
        } else {
          responseContent = "What is the exact job title you want to post?";
        }
      } else if (currentPendingTask === 'hiring_experience_level') {
        const experienceLevel = entities.get('experience_level');
        if (experienceLevel) {
          newContext.entities.set('hiring_experience_level_value', experienceLevel);
          newContext.pendingTasks.shift(); // Remove experience level request
          responseContent = `Got it, a ${experienceLevel} ${newContext.entities.get('hiring_job_title_value')} position. I'll take you to the HR Agent to finalize the job posting details.`;
          responseActions = [{ label: "Go to HR Agent", onClick: () => { setHrWizardStep(1); setChatOpen(false); navigate('/hragent'); } }];
          setChatOpen(false); // Close chat when navigating to agent page
          setHrWizardStep(1); // Set HR wizard to form step
          navigate('/hragent');
          addActivity({
            id: `chat-hr-init-${Date.now()}`,
            agent: 'HR Agent',
            action: `Initiated job posting for ${newContext.entities.get('hiring_job_title_value')}`,
            details: `Experience: ${experienceLevel}`,
            status: 'success',
            timestamp: new Date(),
            agentIcon: Briefcase,
            agentColor: 'bg-orange-500',
            actionType: 'job_post',
          });
        } else {
          responseContent = "Please specify the experience level: 'junior', 'mid-level', or 'senior'.";
        }
      } else if (currentPendingTask === 'generate_financial_report_period') {
        const reportPeriod = entities.get('report_period');
        if (reportPeriod) {
          newContext.entities.set('generate_financial_report_period_value', reportPeriod);
          newContext.pendingTasks.shift();
          newContext.pendingTasks.unshift('generate_financial_report_focus');
          responseContent = `Okay, a ${reportPeriod} report. What should be the main focus? (e.g., 'Overall Performance', 'Expense Breakdown')`;
        } else {
          responseContent = "Please specify the report period (e.g., 'Monthly', 'Quarterly').";
        }
      } else if (currentPendingTask === 'generate_financial_report_focus') {
        const reportFocus = entities.get('report_focus');
        if (reportFocus) {
          newContext.entities.set('generate_financial_report_focus_value', reportFocus);
          newContext.pendingTasks.shift();
          responseContent = `Understood! I'll generate a ${newContext.entities.get('generate_financial_report_period_value')} financial report focusing on ${reportFocus}. I'll take you to the CFO Agent to view it.`;
          responseActions = [{ label: "Go to CFO Agent", onClick: () => { setCfoWizardStep(1); setChatOpen(false); navigate('/cfoagent'); } }];
          setChatOpen(false);
          setCfoWizardStep(1);
          navigate('/cfoagent');
          addActivity({
            id: `chat-cfo-init-${Date.now()}`,
            agent: 'CFO Agent',
            action: `Initiated financial report generation`,
            details: `Period: ${newContext.entities.get('generate_financial_report_period_value')} • Focus: ${reportFocus}`,
            status: 'success',
            timestamp: new Date(),
            agentIcon: FileText,
            agentColor: 'bg-fos-green',
            actionType: 'finance',
          });
        } else {
          responseContent = "What should be the main focus of the report? (e.g., 'Overall Performance', 'Expense Breakdown')";
        }
      } else if (currentPendingTask === 'generate_ceo_report_period') {
        const reportPeriod = entities.get('report_period');
        if (reportPeriod) {
          newContext.entities.set('generate_ceo_report_period_value', reportPeriod);
          newContext.pendingTasks.shift();
          newContext.pendingTasks.unshift('generate_ceo_report_focus');
          responseContent = `Okay, a ${reportPeriod} CEO report. What should be the main focus? (e.g., 'Overall Performance', 'Growth Opportunities')`;
        } else {
          responseContent = "Please specify the report period (e.g., 'Quarterly', 'Annual').";
        }
      } else if (currentPendingTask === 'generate_ceo_report_focus') {
        const reportFocus = entities.get('report_focus');
        if (reportFocus) {
          newContext.entities.set('generate_ceo_report_focus_value', reportFocus);
          newContext.pendingTasks.shift();
          responseContent = `Understood! I'll generate a ${newContext.entities.get('generate_ceo_report_period_value')} CEO report focusing on ${reportFocus}. I'll take you to the CEO Agent to view it.`;
          responseActions = [{ label: "Go to CEO Agent", onClick: () => { setCeoWizardStep(1); setChatOpen(false); navigate('/ceoagent'); } }];
          setChatOpen(false);
          setCeoWizardStep(1);
          navigate('/ceoagent');
          addActivity({
            id: `chat-ceo-report-init-${Date.now()}`,
            agent: 'CEO Agent',
            action: `Initiated CEO report generation`,
            details: `Period: ${newContext.entities.get('generate_ceo_report_period_value')} • Focus: ${reportFocus}`,
            status: 'success',
            timestamp: new Date(),
            agentIcon: FileText,
            agentColor: 'bg-fos-blue',
            actionType: 'other',
          });
        } else {
          responseContent = "What should be the main focus of the CEO report? (e.g., 'Overall Performance', 'Growth Opportunities')";
        }
      } else if (currentPendingTask === 'send_telegram_email_message') {
        const messageContent = userQuery; // User's input is the message
        newContext.entities.set('telegram_message_content_value', messageContent);
        newContext.pendingTasks.shift(); // Remove message request
        newContext.pendingTasks.unshift('send_telegram_email_recipient'); // Next, ask for recipient
        responseContent = `Got it. The message is: "${messageContent}". Now, to which email address should I send this Telegram message?`;
      } else if (currentPendingTask === 'send_telegram_email_recipient') {
        const recipientEmail = entities.get('email');
        if (recipientEmail) {
          newContext.entities.set('telegram_recipient_email_value', recipientEmail);
          newContext.pendingTasks.shift(); // Remove recipient request

          const messageToSend = newContext.entities.get('telegram_message_content_value');
          const emailToSendTo = newContext.entities.get('telegram_recipient_email_value');

          responseContent = `Sending "${messageToSend}" to ${emailToSendTo} via Telegram. Please wait...`;
          responseType = 'progress';
          progress = 0;
          status = 'pending';

          // Execute the API call
          try {
            const apiResult = await sendTelegramMessageToEmail(messageToSend, emailToSendTo);
            if (apiResult.success) {
              responseContent = `Successfully sent the Telegram message to ${emailToSendTo}!`;
              status = 'success';
              progress = 100;
              addActivity({
                id: `chat-telegram-email-${Date.now()}`,
                agent: 'Email Agent',
                action: `Sent Telegram message to ${emailToSendTo}`,
                details: `Content: "${messageToSend.substring(0, 50)}..."`,
                status: 'success',
                timestamp: new Date(),
                agentIcon: Mail,
                agentColor: 'bg-blue-500',
                actionType: 'email',
              });
            } else {
              responseContent = `Failed to send Telegram message to ${emailToSendTo}. Error: ${apiResult.message}`;
              status = 'failed';
              progress = 100;
              showError(responseContent);
            }
          } catch (apiError) {
            responseContent = `An unexpected error occurred while sending the Telegram message. Please try again.`;
            status = 'failed';
            progress = 100;
            showError(responseContent);
            console.error("Telegram to Email API call failed:", apiError);
          }
          newContext.lastIntent = null; // Reset intent after completion
          newContext.entities.clear();
          setConversationContext(newContext);
          return { id: `jarvis-${Date.now()}`, role: 'assistant', content: responseContent, timestamp: new Date(), type: responseType, data: responseData, actions: responseActions, imageUrl, progress, status };

        } else {
          responseContent = "I couldn't find a valid email address. Please provide the recipient's email.";
        }
      } else if (currentPendingTask === 'book_meeting_title') {
        const title = entities.get('meeting_title') || userQuery;
        if (title) {
          newContext.entities.set('meeting_title_value', title);
          newContext.pendingTasks.shift();
          newContext.pendingTasks.unshift('book_meeting_date');
          responseContent = `Okay, a meeting titled "${title}". What date should it be on? (e.g., "today", "tomorrow", "on November 15th")`;
        } else {
          responseContent = "What is the title of the meeting?";
        }
      } else if (currentPendingTask === 'book_meeting_date') {
        const date = entities.get('date');
        if (date) {
          newContext.entities.set('meeting_date_value', date);
          newContext.pendingTasks.shift();
          newContext.pendingTasks.unshift('book_meeting_time');
          responseContent = `Got it, on ${date}. What time should the meeting start? (e.g., "at 10am", "at 2:30pm")`;
        } else {
          responseContent = "I couldn't understand the date. Please specify a date (e.g., 'today', 'tomorrow', 'on November 15th').";
        }
      } else if (currentPendingTask === 'book_meeting_time') {
        const time = entities.get('time');
        if (time) {
          newContext.entities.set('meeting_time_value', time);
          newContext.pendingTasks.shift();
          newContext.pendingTasks.unshift('book_meeting_attendees');
          responseContent = `And who should be invited to this meeting? Please provide names or emails, or a spreadsheet link. (e.g., "John Doe and Jane Smith", "john@example.com, jane@example.com", or "spreadsheet link")`;
        } else {
          responseContent = "Please specify a time (e.g., 'at 10am', 'at 2:30pm').";
        }
      } else if (currentPendingTask === 'book_meeting_attendees') {
        const attendees = entities.get('attendees');
        const bulkEmails = entities.get('bulk_emails');
        const spreadsheetLink = entities.get('spreadsheet_link');
        
        let attendeeEmails: string[] = [];
        let attendeeNames: string[] = [];
        let attendeeDetails = '';

        if (spreadsheetLink) {
            // Simulate fetching data from spreadsheet
            attendeeEmails = ['simulated1@example.com', 'simulated2@example.com'];
            attendeeNames = ['Simulated Attendee 1', 'Simulated Attendee 2'];
            attendeeDetails = `2 attendees imported from spreadsheet link: ${spreadsheetLink}`;
        } else if (bulkEmails) {
            attendeeEmails = bulkEmails;
            attendeeNames = bulkEmails; // Use emails as names if names aren't provided
            attendeeDetails = `${attendeeEmails.length} emails provided: ${attendeeEmails.join(', ')}`;
        } else if (attendees) {
            // Assume attendees are names, and we need to ask for emails next
            newContext.entities.set('meeting_attendee_names_value', attendees);
            newContext.pendingTasks.shift();
            newContext.pendingTasks.unshift('book_meeting_attendee_emails');
            responseContent = `I have the names: ${attendees.join(', ')}. Now, please provide their email addresses (comma-separated) so I can send the calendar invite and confirmation email.`;
            setConversationContext(newContext);
            return { id: `jarvis-${Date.now()}`, role: 'assistant', content: responseContent, timestamp: new Date(), type: responseType, data: responseData, actions: responseActions, imageUrl, progress, status };
        } else {
            attendeeDetails = 'No attendees specified.';
        }

        // If we reached here, we have emails (either bulk or from spreadsheet) or no attendees.
        newContext.entities.set('meeting_attendee_emails_value', attendeeEmails);
        newContext.entities.set('meeting_attendee_names_value', attendeeNames);
        newContext.pendingTasks.shift();

        const title = newContext.entities.get('meeting_title_value');
        const dateStr = newContext.entities.get('meeting_date_value');
        const timeStr = newContext.entities.get('meeting_time_value');
        const dateObj = parseISO(dateStr);

        newContext.awaitingConfirmation = true;
        newContext.confirmationDetails = {
          action: 'book_meeting',
          actionLabel: `Book meeting "${title}"`,
          details: `**Title:** ${title}\n**Date:** ${format(dateObj, 'PPP')}\n**Time:** ${timeStr}\n**Attendees:** ${attendeeNames.join(', ') || 'None'}\n**Emails:** ${attendeeEmails.join(', ') || 'None'}`,
          payload: {
            title,
            date: dateObj,
            time: timeStr,
            durationMinutes: 60, // Default duration
            attendees: attendeeNames,
            attendeeEmails: attendeeEmails,
          },
          retryAttempt: 0,
        };
        responseContent = `I'm ready to book the meeting:
**Title:** ${title}
**Date:** ${format(dateObj, 'PPP')}
**Time:** ${timeStr}
**Attendees:** ${attendeeNames.join(', ') || 'None'}
**Emails:** ${attendeeEmails.join(', ') || 'None'}
Does this look correct?`;
        setIsConfirmationModalOpen(true);
      } else if (currentPendingTask === 'book_meeting_attendee_emails') {
        const bulkEmails = entities.get('bulk_emails');
        if (bulkEmails && bulkEmails.length > 0) {
            newContext.entities.set('meeting_attendee_emails_value', bulkEmails);
            newContext.pendingTasks.shift(); // Emails collected, proceed to confirmation

            const title = newContext.entities.get('meeting_title_value');
            const dateStr = newContext.entities.get('meeting_date_value');
            const timeStr = newContext.entities.get('meeting_time_value');
            const dateObj = parseISO(dateStr);
            const attendeeNames = newContext.entities.get('meeting_attendee_names_value');

            newContext.awaitingConfirmation = true;
            newContext.confirmationDetails = {
                action: 'book_meeting',
                actionLabel: `Book meeting "${title}"`,
                details: `**Title:** ${title}\n**Date:** ${format(dateObj, 'PPP')}\n**Time:** ${timeStr}\n**Attendees:** ${attendeeNames.join(', ')}\n**Emails:** ${bulkEmails.join(', ')}`,
                payload: {
                    title,
                    date: dateObj,
                    time: timeStr,
                    durationMinutes: 60,
                    attendees: attendeeNames,
                    attendeeEmails: bulkEmails,
                },
                retryAttempt: 0,
            };
            responseContent = `I'm ready to book the meeting:
**Title:** ${title}
**Date:** ${format(dateObj, 'PPP')}
**Time:** ${timeStr}
**Attendees:** ${attendeeNames.join(', ')}
**Emails:** ${bulkEmails.join(', ')}
Does this look correct?`;
            setIsConfirmationModalOpen(true);
        } else {
            responseContent = "I couldn't find valid email addresses. Please provide them comma-separated.";
        }
      } else if (currentPendingTask === 'set_reminder_text') {
        const text = entities.get('reminder_text') || userQuery;
        if (text) {
          newContext.entities.set('reminder_text_value', text);
          newContext.pendingTasks.shift();
          newContext.pendingTasks.unshift('set_reminder_date');
          responseContent = `Okay, I'll remind you to "${text}". What date should the reminder be for?`;
        } else {
          responseContent = "What should the reminder say?";
        }
      } else if (currentPendingTask === 'set_reminder_date') {
        const date = entities.get('date');
        if (date) {
          newContext.entities.set('reminder_date_value', date);
          newContext.pendingTasks.shift();
          newContext.pendingTasks.unshift('set_reminder_time');
          responseContent = `Got it, on ${date}. What time should I remind you?`;
        } else {
          responseContent = "I couldn't understand the date. Please specify a date.";
        }
      } else if (currentPendingTask === 'set_reminder_time') {
        const time = entities.get('time');
        if (time) {
          newContext.entities.set('reminder_time_value', time);
          newContext.pendingTasks.shift();

          const text = newContext.entities.get('reminder_text_value');
          const dateStr = newContext.entities.get('reminder_date_value');
          const timeStr = newContext.entities.get('reminder_time_value');
          const dateObj = parseISO(dateStr);

          newContext.awaitingConfirmation = true;
          newContext.confirmationDetails = {
            action: 'set_reminder',
            actionLabel: `Set reminder "${text}"`,
            details: `**Reminder:** ${text}\n**Date:** ${format(dateObj, 'PPP')}\n**Time:** ${timeStr}`,
            payload: { text, date: dateObj, time: timeStr },
            retryAttempt: 0,
          };
          responseContent = `I'm ready to set the reminder:
**Reminder:** ${text}
**Date:** ${format(dateObj, 'PPP')}
**Time:** ${timeStr}
Does this look correct?`;
          setIsConfirmationModalOpen(true);
        } else {
          responseContent = "Please specify a time.";
        }
      } else if (currentPendingTask === 'send_email_recipient') {
        const recipient = entities.get('email');
        if (recipient) {
          newContext.entities.set('email_recipient_value', recipient);
          newContext.pendingTasks.shift();
          newContext.pendingTasks.unshift('send_email_subject');
          responseContent = `Okay, sending to ${recipient}. What should be the subject of the email?`;
        } else {
          responseContent = "To whom should I send this email? Please provide an email address.";
        }
      } else if (currentPendingTask === 'send_email_subject') {
        const subject = entities.get('email_subject') || userQuery;
        if (subject) {
          newContext.entities.set('email_subject_value', subject);
          newContext.pendingTasks.shift();
          newContext.pendingTasks.unshift('send_email_body');
          responseContent = `Subject: "${subject}". And what message would you like to send in the body?`;
        } else {
          responseContent = "What should be the subject of the email?";
        }
      } else if (currentPendingTask === 'send_email_body') {
        const body = entities.get('email_body') || userQuery;
        if (body) {
          newContext.entities.set('email_body_value', body);
          newContext.pendingTasks.shift();

          const recipient = newContext.entities.get('email_recipient_value');
          const subject = newContext.entities.get('email_subject_value');

          newContext.awaitingConfirmation = true;
          newContext.confirmationDetails = {
            action: 'send_email',
            actionLabel: `Send email to ${recipient}`,
            details: `**Recipient:** ${recipient}\n**Subject:** ${subject}\n**Body:** ${body.substring(0, 100)}${body.length > 100 ? '...' : ''}`,
            payload: { recipient, subject, body },
            retryAttempt: 0,
          };
          responseContent = `I'm ready to send this email:
**Recipient:** ${recipient}
**Subject:** ${subject}
**Body:** ${body.substring(0, 100)}${body.length > 100 ? '...' : ''}
Does this look correct?`;
          setIsConfirmationModalOpen(true);
        } else {
          responseContent = "What message would you like to send?";
        }
      }
    } else { // No pending tasks, process new intent
      switch (intent) {
        case 'content_creation':
          responseContent = "Great! What topic should we cover for your content?";
          newContext.pendingTasks.push('content_creation_topic');
          break;

        case 'lead_generation':
          responseContent = "I'll find new leads for you! What industry are you targeting?";
          newContext.pendingTasks.push('lead_generation_industry');
          break;

        case 'hiring':
          responseContent = "I can help you post a new job! What's the job title?";
          newContext.pendingTasks.push('hiring_job_title');
          break;

        case 'book_meeting':
          const meetingTitle = entities.get('meeting_title');
          const meetingDate = entities.get('date');
          const meetingTime = entities.get('time');
          const attendees = entities.get('attendees');
          const bulkEmails = entities.get('bulk_emails');
          const spreadsheetLink = entities.get('spreadsheet_link');

          if (meetingTitle && meetingDate && meetingTime) {
            newContext.entities.set('meeting_title_value', meetingTitle);
            newContext.entities.set('meeting_date_value', meetingDate);
            newContext.entities.set('meeting_time_value', meetingTime);
            
            // If attendees/emails/spreadsheet link are provided in the initial query, skip the next step
            if (attendees || bulkEmails || spreadsheetLink) {
                newContext.pendingTasks.push('book_meeting_attendees'); // Jump to processing attendees
                // Re-process the message to hit the next step immediately
                // This is a recursive call, ensure it doesn't lead to infinite loops
                // For now, we'll just set the context and let the next turn handle it
                responseContent = "Processing attendees...";
                responseType = 'progress';
                progress = 50;
                status = 'pending';
            } else {
                newContext.pendingTasks.push('book_meeting_attendees');
                responseContent = `I have the title, date, and time. Now, who should be invited? Please provide names, emails, or a spreadsheet link.`;
            }
          } else if (meetingTitle) {
            newContext.entities.set('meeting_title_value', meetingTitle);
            newContext.pendingTasks.push('book_meeting_date');
            responseContent = `Okay, a meeting titled "${meetingTitle}". What date should it be on?`;
          } else {
            newContext.pendingTasks.push('book_meeting_title');
            responseContent = "I can book a meeting for you. What should be the title of the meeting?";
          }
          break;

        case 'set_reminder':
          const reminderText = entities.get('reminder_text');
          const reminderDate = entities.get('date');
          const reminderTime = entities.get('time');

          if (reminderText && reminderDate && reminderTime) {
            const dateObj = parseISO(reminderDate);
            newContext.awaitingConfirmation = true;
            newContext.confirmationDetails = {
              action: 'set_reminder',
              actionLabel: `Set reminder "${reminderText}"`,
              details: `**Reminder:** ${reminderText}\n**Date:** ${format(dateObj, 'PPP')}\n**Time:** ${reminderTime}`,
              payload: { text: reminderText, date: dateObj, time: reminderTime },
              retryAttempt: 0,
            };
            responseContent = `I'm ready to set the reminder:
**Reminder:** ${reminderText}
**Date:** ${format(dateObj, 'PPP')}
**Time:** ${reminderTime}
Does this look correct?`;
            setIsConfirmationModalOpen(true);
          } else if (reminderText) {
            newContext.entities.set('reminder_text_value', reminderText);
            newContext.pendingTasks.push('set_reminder_date');
            responseContent = `Okay, I'll remind you to "${reminderText}". What date should the reminder be for?`;
          } else {
            newContext.pendingTasks.push('set_reminder_text');
            responseContent = "I can set a reminder for you. What should the reminder say?";
          }
          break;

        case 'send_email':
          const emailRecipient = entities.get('email');
          const emailSubject = entities.get('email_subject');
          const emailBody = entities.get('email_body');

          if (emailRecipient && emailSubject && emailBody) {
            newContext.awaitingConfirmation = true;
            newContext.confirmationDetails = {
              action: 'send_email',
              actionLabel: `Send email to ${emailRecipient}`,
              details: `**Recipient:** ${emailRecipient}\n**Subject:** ${emailSubject}\n**Body:** ${emailBody.substring(0, 100)}${emailBody.length > 100 ? '...' : ''}`,
              payload: { recipient: emailRecipient, subject: emailSubject, body: emailBody },
              retryAttempt: 0,
            };
            responseContent = `I'm ready to send this email:
**Recipient:** ${emailRecipient}
**Subject:** ${emailSubject}
**Body:** ${emailBody.substring(0, 100)}${emailBody.length > 100 ? '...' : ''}
Does this look correct?`;
            setIsConfirmationModalOpen(true);
          } else if (emailRecipient) {
            newContext.entities.set('email_recipient_value', emailRecipient);
            newContext.pendingTasks.push('send_email_subject');
            responseContent = `Okay, sending to ${emailRecipient}. What should be the subject of the email?`;
          } else {
            newContext.pendingTasks.push('send_email_recipient');
            responseContent = "I can send an email for you. To whom should I send it?";
          }
          break;

        case 'creative_design':
          responseContent = "I'll design an ad for you! What product is it for?";
          newContext.pendingTasks.push('ad_product'); // Simplified for now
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
            retryAttempt: 0,
          };
          responseContent = `⚠️ Hold on! You're about to cancel 8 subscriptions:
${newContext.confirmationDetails.details}
Are you sure?`;
          responseActions = [
            { label: "Yes, cancel all", onClick: () => handleSendMessage("Yes, confirm") },
            { label: "Let me review", onClick: () => handleSendMessage("No, let me review") },
            { label: "Never mind", onClick: () => handleSendMessage("Never mind") },
          ];
          setIsConfirmationModalOpen(true);
          break;

        case 'generate_financial_report':
          responseContent = "I can generate a financial report for you. What period should it cover (e.g., 'Monthly', 'Quarterly')?";
          newContext.pendingTasks.push('generate_financial_report_period');
          break;

        case 'generate_ceo_report':
          responseContent = "I can generate a CEO report for you. What period should it cover (e.g., 'Quarterly', 'Annual')?";
          newContext.pendingTasks.push('generate_ceo_report_period');
          break;

        case 'send_telegram_email':
          const telegramMessage = entities.get('telegram_message_content');
          const telegramEmail = entities.get('email');

          if (telegramMessage && telegramEmail) {
            responseContent = `Sending "${telegramMessage}" to ${telegramEmail} via Telegram. Please wait...`;
            responseType = 'progress';
            progress = 0;
            status = 'pending';

            // Execute the API call immediately
            try {
              const apiResult = await sendTelegramMessageToEmail(telegramMessage, telegramEmail);
              if (apiResult.success) {
                responseContent = `Successfully sent the Telegram message to ${telegramEmail}!`;
                status = 'success';
                progress = 100;
                addActivity({
                  id: `chat-telegram-email-${Date.now()}`,
                  agent: 'Email Agent',
                  action: `Sent Telegram message to ${telegramEmail}`,
                  details: `Content: "${telegramMessage.substring(0, 50)}..."`,
                  status: 'success',
                  timestamp: new Date(),
                  agentIcon: Mail,
                  agentColor: 'bg-blue-500',
                  actionType: 'email',
                });
              } else {
                responseContent = `Failed to send Telegram message to ${telegramEmail}. Error: ${apiResult.message}`;
                status = 'failed';
                progress = 100;
                showError(responseContent);
              }
            } catch (apiError) {
              responseContent = `An unexpected error occurred while sending the Telegram message. Please try again.`;
              status = 'failed';
              progress = 100;
              showError(responseContent);
              console.error("Telegram to Email API call failed:", apiError);
            }
          } else if (telegramMessage) {
            newContext.entities.set('telegram_message_content_value', telegramMessage);
            newContext.pendingTasks.push('send_telegram_email_recipient');
            responseContent = `Got it. The message is: "${telegramMessage}". Now, to which email address should I send this Telegram message?`;
          } else {
            newContext.pendingTasks.push('send_telegram_email_message');
            responseContent = "Okay, I can send a Telegram message to an email. What message do you want to send?";
          }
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
              { label: "Send Telegram Message", icon: Mail, onClick: () => handleSendMessage("Send a Telegram message to an email") }, // Added new quick action
              { label: "Book Meeting", icon: CalendarPlus, onClick: () => handleSendMessage("Book a meeting") },
              { label: "Set Reminder", icon: CalendarDays, onClick: () => handleSendMessage("Set a reminder") },
              { label: "Send Email", icon: Mail, onClick: () => handleSendMessage("Send an email") },
              { label: "Get Help", icon: Lightbulb, onClick: () => handleSendMessage("/help") },
            ];
          }
          break;
      }
    }

    setConversationContext(newContext);
    return { id: `jarvis-${Date.now()}`, role: 'assistant', content: responseContent, timestamp: new Date(), type: responseType, data: responseData, actions: responseActions, imageUrl, progress, status };
  }, [conversationContext, activities, metrics, addChatMessage, addActivity, clearChatMessages, navigate, setGeneratedLeads, setGeneratedContent, setPostedJobDetails, setGeneratedReport, setGeneratedCEOReport, addJobPosting, addContentToLibrary, addReport, addCEOReport, updateSalesAgentStatus, updateCMOAgentStatus, setSalesWizardStep, setCmoWizardStep, setHrWizardStep, setCfoWizardStep, setCeoWizardStep]);


  const handleSendMessage = async (message: string, retryAttempt: number = 0, isUpdate = false) => {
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
    const jarvisResponse = await simulateJarvisResponse(message, retryAttempt);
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

  // Dynamic Quick Reply Pills
  const dynamicQuickReplyPills = React.useMemo(() => {
    if (conversationContext.awaitingConfirmation) {
      return [
        "Yes, confirm",
        "No, never mind",
        "Tell me more",
      ];
    }
    if (conversationContext.pendingTasks.length > 0) {
      const currentTask = conversationContext.pendingTasks[0];
      if (currentTask === 'content_creation_topic') return ["AI in marketing", "Startup growth", "Productivity hacks"];
      if (currentTask === 'content_creation_type') return ["Social media post", "Blog post", "Email campaign"];
      if (currentTask === 'lead_generation_industry') return ["SaaS leads", "Healthcare leads", "E-commerce leads"];
      if (currentTask === 'lead_generation_count') return ["20 leads", "50 leads", "100 leads"];
      if (currentTask === 'hiring_job_title') return ["Software Engineer", "Product Manager", "UI/UX Designer"];
      if (currentTask === 'hiring_experience_level') return ["Junior", "Mid-level", "Senior"];
      if (currentTask === 'generate_financial_report_period') return ["Monthly", "Quarterly", "Annual"];
      if (currentTask === 'generate_financial_report_focus') return ["Overall Performance", "Expense Breakdown", "Revenue Analysis"];
      if (currentTask === 'generate_ceo_report_period') return ["Quarterly", "Annual"];
      if (currentTask === 'generate_ceo_report_focus') return ["Overall Performance", "Growth Opportunities", "Market Position"];
      if (currentTask === 'send_telegram_email_message') return ["Hello from Jarvis!", "Meeting reminder", "Project update"];
      if (currentTask === 'send_telegram_email_recipient') return ["myemail@example.com", "team@company.com"];
      if (currentTask === 'book_meeting_title') return ["Team Sync", "Client Demo", "Investor Update"];
      if (currentTask === 'book_meeting_date') return ["Today", "Tomorrow", "Day after tomorrow"];
      if (currentTask === 'book_meeting_time') return ["10am", "2pm", "4:30pm"];
      if (currentTask === 'book_meeting_attendees') return ["John Doe", "Jane Smith", "spreadsheet link"];
      if (currentTask === 'book_meeting_attendee_emails') return ["john@example.com, jane@example.com", "bulk_emails@list.com"];
      if (currentTask === 'set_reminder_text') return ["Follow up on leads", "Review Q4 budget", "Prepare for investor call"];
      if (currentTask === 'set_reminder_date') return ["Today", "Tomorrow", "Next Monday"];
      if (currentTask === 'set_reminder_time') return ["9am", "1pm", "5pm"];
      if (currentTask === 'send_email_recipient') return ["support@example.com", "sales@example.com"];
      if (currentTask === 'send_email_subject') return ["Quick Question", "Follow-up", "Meeting Request"];
      if (currentTask === 'send_email_body') return ["Hi, just a quick question...", "Following up on our last conversation...", "I'd like to request a meeting to discuss..."];
      return ["Cancel task", "What's next?"];
    }
    // Default quick replies
    return [
      "What's my runway?", "Generate leads", "Create content",
      "Post a job", "Daily summary", "Send Telegram message", "Book a meeting", "Set a reminder", "Send an email", "Help",
    ];
  }, [conversationContext]);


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
                {dynamicQuickReplyPills.map((reply, index) => (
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
                  className="bg-fos-blue hover:bg-blue-700 text-white rounded-lg"
                  onClick={() => {
                    setIsConfirmationModalOpen(false);
                    handleSendMessage("Yes, confirm", (conversationContext.confirmationDetails?.retryAttempt || 0));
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