import React from 'react';
import { ChatMessage, UserMessage, AssistantMessage, Action } from '@/types';
import { cn } from '@/lib/utils';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm'; // For GitHub Flavored Markdown
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { CheckCircle, XCircle, Clock, Bot, User, Loader2, AlertTriangle, RefreshCw } from 'lucide-react'; // Changed Robot to Bot, added Loader2, AlertTriangle, RefreshCw
import { format } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

interface MessageDisplayProps {
  message: ChatMessage;
  onQuickReply?: (message: string) => void;
}

const MessageDisplay: React.FC<MessageDisplayProps> = ({ message, onQuickReply }) => {
  const isUser = message.role === 'user';
  const [showTimestamp, setShowTimestamp] = React.useState(false);

  const renderAssistantContent = (msg: AssistantMessage) => {
    switch (msg.type) {
      case 'welcome':
        return (
          <div className="text-center space-y-4 py-4">
            <Bot className="h-16 w-16 text-purple-500 mx-auto" />
            <p className="text-xl font-bold text-white">Hey! I'm Jarvis 👋</p>
            <p className="text-gray-300">Your AI assistant. I can help you with:</p>
            {msg.data && msg.data.quickActions && (
              <div className="grid grid-cols-2 gap-3 mt-4">
                {msg.data.quickActions.map((action: any, index: number) => (
                  <Button
                    key={index}
                    variant="outline"
                    className="bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15 flex flex-col h-auto py-3"
                    onClick={() => onQuickReply?.(action.message)}
                  >
                    <action.icon className="h-5 w-5 mb-1 text-purple-400" />
                    <span className="text-sm font-medium">{action.label}</span>
                  </Button>
                ))}
              </div>
            )}
          </div>
        );
      case 'action_card':
        return (
          <Card className="bg-white/10 border border-gray-700 text-white w-full">
            <CardHeader>
              <CardTitle className="text-lg">{msg.data.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-sm text-gray-300">{msg.data.description}</p>
              {msg.data.items && (
                <ul className="list-disc list-inside text-sm text-gray-300">
                  {msg.data.items.map((item: string, idx: number) => <li key={idx}>{item}</li>)}
                </ul>
              )}
              {msg.actions && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {msg.actions.map((action, idx) => (
                    <Button key={idx} variant={action.variant || 'default'} onClick={action.onClick} className="text-sm">
                      {action.icon && <action.icon className="h-4 w-4 mr-2" />} {action.label}
                    </Button>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        );
      case 'chart':
        const chartData = msg.data.chartData;
        const chartType = msg.data.chartType || 'line'; // 'line' or 'bar'
        const chartTitle = msg.data.title;
        return (
          <Card className="bg-white/10 border border-gray-700 text-white w-full">
            <CardHeader>
              <CardTitle className="text-lg">{chartTitle}</CardTitle>
            </CardHeader>
            <CardContent className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                {chartType === 'line' ? (
                  <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis dataKey="name" stroke="rgba(255,255,255,0.7)" tickLine={false} axisLine={false} />
                    <YAxis stroke="rgba(255,255,255,0.7)" tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }} />
                    <Line type="monotone" dataKey="value" stroke="#8884d8" strokeWidth={2} dot={false} />
                  </LineChart>
                ) : (
                  <BarChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis dataKey="name" stroke="rgba(255,255,255,0.7)" tickLine={false} axisLine={false} />
                    <YAxis stroke="rgba(255,255,255,0.7)" tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }} />
                    <Bar dataKey="value" fill="#8884d8" />
                  </BarChart>
                )}
              </ResponsiveContainer>
            </CardContent>
          </Card>
        );
      case 'table':
        const tableData = msg.data.tableData;
        const tableHeaders = msg.data.headers;
        return (
          <Card className="bg-white/10 border border-gray-700 text-white w-full">
            <CardHeader>
              <CardTitle className="text-lg">{msg.data.title}</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-white/5">
                    {tableHeaders.map((header: string, idx: number) => (
                      <TableHead key={idx} className="text-gray-300">{header}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tableData.map((row: any[], rowIdx: number) => (
                    <TableRow key={rowIdx} className="hover:bg-white/5 border-gray-800">
                      {row.map((cell: any, cellIdx: number) => (
                        <TableCell key={cellIdx} className="font-medium">{cell}</TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        );
      case 'image':
        return (
          <Card className="bg-white/10 border border-gray-700 text-white w-full">
            <CardContent className="p-4">
              {msg.imageUrl && <img src={msg.imageUrl} alt="Generated Visual" className="w-full h-auto rounded-md object-cover" />}
              {msg.content && <p className="text-sm text-gray-300 mt-2">{msg.content}</p>}
              {msg.actions && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {msg.actions.map((action, idx) => (
                    <Button key={idx} variant={action.variant || 'default'} onClick={action.onClick} className="text-sm">
                      {action.icon && <action.icon className="h-4 w-4 mr-2" />} {action.label}
                    </Button>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        );
      case 'progress':
        const StatusIcon = msg.status === 'success' ? CheckCircle : msg.status === 'pending' ? Clock : msg.status === 'failed' ? XCircle : Loader2;
        const statusColorClass = msg.status === 'success' ? 'text-fos-green' : msg.status === 'pending' ? 'text-fos-yellow' : msg.status === 'failed' ? 'text-fos-red' : 'text-fos-blue';
        const indicatorColor = msg.status === 'success' ? 'bg-fos-green' : msg.status === 'pending' ? 'bg-fos-yellow' : msg.status === 'failed' ? 'bg-fos-red' : 'bg-fos-blue';
        return (
          <Card className="bg-white/10 border border-gray-700 text-white w-full">
            <CardContent className="p-4 space-y-3">
              <div className="flex items-center gap-2">
                <StatusIcon className={cn("h-5 w-5", statusColorClass, msg.status === 'pending' && 'animate-spin')} />
                <p className="font-medium text-white">{msg.content}</p>
              </div>
              {msg.progress !== undefined && (
                <div className="space-y-1">
                  <Progress value={msg.progress} className="h-2" indicatorColor={indicatorColor} />
                  <p className="text-xs text-gray-400 text-right">{msg.progress.toFixed(0)}% Complete</p>
                </div>
              )}
              {msg.data && msg.data.currentCount && msg.data.totalCount && (
                <p className="text-sm text-gray-400">{msg.data.currentCount} of {msg.data.totalCount} {msg.data.unit} processed.</p>
              )}
            </CardContent>
          </Card>
        );
      case 'error': // New error type
        return (
          <Card className="bg-white/10 border border-red-700 text-white w-full">
            <CardContent className="p-4 space-y-3">
              <div className="flex items-center gap-2 text-red-400">
                <AlertTriangle className="h-5 w-5" />
                <p className="font-medium">Oops! Something went wrong.</p>
              </div>
              {msg.content && <p className="text-sm text-gray-300 mt-2">{msg.content}</p>}
              {msg.actions && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {msg.actions.map((action, idx) => (
                    <Button key={idx} variant={action.variant || 'default'} onClick={action.onClick} className="text-sm">
                      {action.icon && <action.icon className="h-4 w-4 mr-2" />} {action.label}
                    </Button>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        );
      case 'text':
      default:
        return (
          <>
            <div className="prose prose-invert max-w-none text-gray-100">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {msg.content}
              </ReactMarkdown>
            </div>
            {msg.actions && (
              <div className="flex flex-wrap gap-2 mt-3">
                {msg.actions.map((action, idx) => (
                  <Button key={idx} variant={action.variant || 'default'} onClick={action.onClick} className="text-sm">
                      {action.icon && <action.icon className="h-4 w-4 mr-2" />} {action.label}
                  </Button>
                ))}
              </div>
            )}
          </>
        );
    }
  };

  return (
    <div
      className={cn(
        "flex group",
        isUser ? "justify-end" : "justify-start"
      )}
      onMouseEnter={() => setShowTimestamp(true)}
      onMouseLeave={() => setShowTimestamp(false)}
    >
      {!isUser && (
        <Avatar className="h-8 w-8 mr-2 mt-auto">
          <AvatarImage src="/placeholder.svg" alt="Jarvis Avatar" />
          <AvatarFallback className="bg-purple-500 text-white"><Bot className="h-4 w-4" /></AvatarFallback>
        </Avatar>
      )}
      <div
        className={cn(
          "max-w-[75%] p-3 rounded-lg shadow-md break-words relative",
          isUser
            ? "bg-fos-blue text-white rounded-br-none"
            : "bg-gray-700 text-gray-100 rounded-bl-none"
        )}
      >
        {renderAssistantContent(message as AssistantMessage)}
        <p className={cn(
          "absolute text-xs text-gray-400 transition-opacity duration-200",
          isUser ? "-bottom-5 right-0" : "-bottom-5 left-0",
          showTimestamp ? "opacity-100" : "opacity-0"
        )}>
          {format(message.timestamp, 'hh:mm a')}
        </p>
      </div>
      {isUser && (
        <Avatar className="h-8 w-8 ml-2 mt-auto">
          <AvatarImage src="/placeholder.svg" alt="User Avatar" />
          <AvatarFallback className="bg-gray-500 text-white"><User className="h-4 w-4" /></AvatarFallback>
        </Avatar>
      )}
    </div>
  );
};

export default MessageDisplay;