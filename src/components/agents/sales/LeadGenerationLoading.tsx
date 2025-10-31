import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Loader2, CheckCircle, XCircle, Clock } from 'lucide-react';
import { Activity } from '@/types';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { formatDistanceToNow } from 'date-fns';

interface LeadGenerationLoadingProps {
  totalLeads: number;
  onCancel: () => void;
  onComplete: (generatedActivities: Activity[]) => void;
}

const loadingMessages = [
  "Analyzing company databases...",
  "Finding decision makers...",
  "Verifying contact info...",
  "Scoring lead quality...",
  "Cross-referencing data sources...",
  "Applying advanced filtering...",
  "Almost there, just a moment more...",
];

const activityLogTemplates = [
  "Searched Apollo.io database",
  "Found {count} potential companies",
  "Identified {count} decision makers",
  "Enriched data with Clearbit",
  "Verified emails with Hunter.io",
  "Calculated BANT scores",
  "Filtered out unqualified leads",
  "Finalizing lead profiles",
];

const LeadGenerationLoading: React.FC<LeadGenerationLoadingProps> = ({ totalLeads, onCancel, onComplete }) => {
  const [progress, setProgress] = React.useState(0);
  const [currentMessage, setCurrentMessage] = React.useState(loadingMessages[0]);
  const [activityLog, setActivityLog] = React.useState<Activity[]>([]);
  const [isGenerating, setIsGenerating] = React.useState(true);
  const logRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    let progressInterval: NodeJS.Timeout;
    let messageInterval: NodeJS.Timeout;
    let activityInterval: NodeJS.Timeout;
    let currentProgress = 0;
    let activityCount = 0;
    const generatedActivities: Activity[] = [];

    const startSimulation = () => {
      progressInterval = setInterval(() => {
        currentProgress += Math.random() * 10;
        if (currentProgress >= 100) {
          currentProgress = 100;
          clearInterval(progressInterval);
          clearInterval(messageInterval);
          clearInterval(activityInterval);
          setIsGenerating(false);
          setCurrentMessage("Lead generation complete!");
          onComplete(generatedActivities);
        }
        setProgress(Math.min(100, currentProgress));
      }, 500);

      messageInterval = setInterval(() => {
        setCurrentMessage(loadingMessages[Math.floor(Math.random() * loadingMessages.length)]);
      }, 3000);

      activityInterval = setInterval(() => {
        if (activityCount < activityLogTemplates.length) {
          const template = activityLogTemplates[activityCount];
          const action = template.includes('{count}') ? template.replace('{count}', String(Math.floor(totalLeads * (0.5 + Math.random() * 0.5)))) : template;
          const newActivity: Activity = {
            id: `gen-log-${Date.now()}-${activityCount}`,
            agent: 'Sales Agent',
            action: action,
            status: 'success',
            timestamp: new Date(),
          };
          setActivityLog(prev => [...prev, newActivity]);
          generatedActivities.push(newActivity);
          activityCount++;
        }
      }, 1500);
    };

    startSimulation();

    return () => {
      clearInterval(progressInterval);
      clearInterval(messageInterval);
      clearInterval(activityInterval);
    };
  }, [totalLeads, onComplete]);

  React.useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [activityLog]);

  return (
    <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white p-6 max-w-3xl mx-auto my-8">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-bold flex items-center justify-center gap-3">
          <Loader2 className={cn("h-6 w-6 animate-spin", isGenerating ? "text-fos-blue" : "text-fos-green")} />
          {isGenerating ? "Generating Leads..." : "Leads Generated!"}
        </CardTitle>
        <p className="text-gray-300 mt-2">{currentMessage}</p>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Progress value={progress} className="h-3" indicatorColor={isGenerating ? "bg-fos-blue" : "bg-fos-green"} />
          <p className="text-sm text-gray-400 text-right">{progress.toFixed(0)}% Complete</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-center">
          <div className="col-span-1 sm:col-span-2 p-3 bg-white/5 border border-gray-600 rounded-lg">
            <p className="text-xl font-bold text-fos-blue">{totalLeads}</p>
            <p className="text-sm text-gray-300">Target Leads</p>
          </CardContent>
          <div className="col-span-1 sm:col-span-2 p-3 bg-white/5 border border-gray-600 rounded-lg">
            <p className="text-xl font-bold text-fos-green">{activityLog.filter(a => a.status === 'success').length}</p>
            <p className="text-sm text-gray-300">Steps Completed</p>
          </CardContent>
        </div>

        <h3 className="text-lg font-semibold text-white mt-6 mb-3">Activity Log:</h3>
        <ScrollArea className="h-48 bg-white/5 border border-gray-600 rounded-lg p-4 custom-scrollbar" ref={logRef}>
          <div className="space-y-3">
            {activityLog.length === 0 ? (
              <p className="text-gray-400 text-center py-8">Starting lead generation process...</p>
            ) : (
              activityLog.map((logItem) => (
                <div key={logItem.id} className="flex items-center gap-3 text-sm">
                  {logItem.status === 'success' && <CheckCircle className="h-4 w-4 text-fos-green" />}
                  {logItem.status === 'pending' && <Clock className="h-4 w-4 text-fos-yellow" />}
                  {logItem.status === 'failed' && <XCircle className="h-4 w-4 text-fos-red" />}
                  <span className="text-gray-200">{logItem.action}</span>
                  <span className="ml-auto text-gray-400 text-xs">{formatDistanceToNow(logItem.timestamp, { addSuffix: true })}</span>
                </div>
              ))
            )}
          </div>
        </ScrollArea>

        {isGenerating && (
          <Button
            variant="outline"
            className="w-full mt-6 bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15 hover:text-white rounded-lg"
            onClick={onCancel}
          >
            Cancel Generation
          </Button>
        )}
      </CardContent>
    </Card>
  );
};

export default LeadGenerationLoading;