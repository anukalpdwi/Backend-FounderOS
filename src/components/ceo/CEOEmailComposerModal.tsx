import React from 'react';
import Modal from '@/components/common/Modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Sparkles, Send, Mail, Loader2 } from 'lucide-react';
import { showSuccess, showError, showLoading, dismissToast } from '@/utils/toast';
import { generateCEOEmailDraft, sendEmail } from '@/lib/api';
import { useAppStore } from '@/lib/store';
import { Activity } from '@/types';
import { format } from 'date-fns';

interface CEOEmailComposerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CEOEmailComposerModal: React.FC<CEOEmailComposerModalProps> = ({ isOpen, onClose }) => {
  const { addActivity } = useAppStore();
  const [recipient, setRecipient] = React.useState('');
  const [subject, setSubject] = React.useState('');
  const [body, setBody] = React.useState('');
  const [draftTopic, setDraftTopic] = React.useState('');
  const [isGeneratingDraft, setIsGeneratingDraft] = React.useState(false);
  const [isSendingEmail, setIsSendingEmail] = React.useState(false);

  const handleGenerateDraft = async () => {
    if (!draftTopic.trim()) {
      showError("Please enter a topic to generate an email draft.");
      return;
    }

    setIsGeneratingDraft(true);
    const toastId = showLoading("Generating email draft...");
    try {
      const result = await generateCEOEmailDraft(draftTopic);
      if (result.success) {
        setSubject(result.subject || `Draft for: ${draftTopic}`);
        setBody(result.body || "Could not generate a detailed body. Please try a different topic.");
        showSuccess("Email draft generated successfully!", toastId);
      } else {
        showError(result.message, toastId);
      }
    } catch (error) {
      showError("Failed to generate email draft.", toastId);
      console.error("Generate email draft error:", error);
    } finally {
      setIsGeneratingDraft(false);
      dismissToast(toastId);
    }
  };

  const handleSendEmail = async () => {
    if (!recipient.trim() || !subject.trim() || !body.trim()) {
      showError("Please fill in all fields (Recipient, Subject, Body) before sending.");
      return;
    }

    setIsSendingEmail(true);
    const toastId = showLoading("Sending email...");
    try {
      const result = await sendEmail(recipient, subject, body);
      if (result.success) {
        showSuccess("Email sent successfully!", toastId);
        addActivity({
          id: `ceo-email-sent-${Date.now()}`,
          agent: 'CEO Agent',
          action: `Sent email to ${recipient}`,
          details: `Subject: "${subject}"`,
          status: 'success',
          timestamp: new Date(),
          agentIcon: Mail,
          agentColor: 'bg-fos-blue',
          actionType: 'email',
        });
        onClose();
        // Reset form fields
        setRecipient('');
        setSubject('');
        setBody('');
        setDraftTopic('');
      } else {
        showError(result.message, toastId);
      }
    } catch (error) {
      showError("Failed to send email.", toastId);
      console.error("Send email error:", error);
    } finally {
      setIsSendingEmail(false);
      dismissToast(toastId);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Compose CEO Email" description="Draft and send important communications.">
      <div className="grid gap-4 py-4">
        {/* Generate Draft Section */}
        <div className="space-y-2 p-4 bg-white/5 border border-gray-600 rounded-lg">
          <Label htmlFor="draftTopic" className="text-gray-300 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-purple-400" /> Generate Draft from Topic
          </Label>
          <div className="flex gap-2">
            <Input
              id="draftTopic"
              value={draftTopic}
              onChange={(e) => setDraftTopic(e.target.value)}
              placeholder="e.g., 'Q4 Investor Update' or 'New Product Strategy'"
              className="flex-1 bg-white/5 border-gray-600 text-white placeholder:text-gray-400"
              disabled={isGeneratingDraft || isSendingEmail}
            />
            <Button
              onClick={handleGenerateDraft}
              className="bg-purple-600 hover:bg-purple-700 text-white rounded-lg shadow-glow-blue"
              disabled={isGeneratingDraft || isSendingEmail || !draftTopic.trim()}
            >
              {isGeneratingDraft ? <Loader2 className="h-5 w-5 animate-spin" /> : <Sparkles className="h-5 w-5" />}
              <span className="ml-2">Draft</span>
            </Button>
          </div>
        </div>

        {/* Email Fields */}
        <div className="grid gap-2">
          <Label htmlFor="recipient" className="text-gray-300">Recipient</Label>
          <Input
            id="recipient"
            type="email"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            className="bg-white/5 border-gray-600 text-white placeholder:text-gray-400"
            placeholder="e.g., investors@example.com"
            disabled={isGeneratingDraft || isSendingEmail}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="subject" className="text-gray-300">Subject</Label>
          <Input
            id="subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="bg-white/5 border-gray-600 text-white placeholder:text-gray-400"
            placeholder="e.g., Important Update Regarding Q4 Performance"
            disabled={isGeneratingDraft || isSendingEmail}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="body" className="text-gray-300">Body</Label>
          <Textarea
            id="body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="bg-white/5 border-gray-600 text-white h-48 resize-y placeholder:text-gray-400"
            placeholder="Your email content here..."
            disabled={isGeneratingDraft || isSendingEmail}
          />
        </div>
      </div>
      <Button
        onClick={handleSendEmail}
        className="w-full bg-fos-blue hover:bg-blue-700 text-white rounded-lg shadow-glow-blue flex items-center justify-center gap-2"
        disabled={isGeneratingDraft || isSendingEmail || !recipient.trim() || !subject.trim() || !body.trim()}
      >
        {isSendingEmail ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
        <span className="ml-2">Send Email</span>
      </Button>
    </Modal>
  );
};

export default CEOEmailComposerModal;