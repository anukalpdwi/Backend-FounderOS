import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, LineChart, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Bar, Line } from 'recharts';
import { useAppStore } from '@/lib/store';
import { format } from 'date-fns';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#6366f1', '#a855f7'];

const ContentPerformanceCharts: React.FC = () => {
  const { content } = useAppStore();

  // Mock data for charts
  const performanceOverTimeData = React.useMemo(() => {
    const dataMap = new Map<string, { name: string; views: number; clicks: number }>();
    content.forEach(item => {
      if (item.status === 'published' && item.scheduled_date) {
        const dateKey = format(item.scheduled_date, 'MMM dd');
        const existing = dataMap.get(dateKey) || { name: dateKey, views: 0, clicks: 0 };
        existing.views += item.performance_metrics.views || 0;
        existing.clicks += item.performance_metrics.clicks || 0;
        dataMap.set(dateKey, existing);
      }
    });
    return Array.from(dataMap.values()).sort((a, b) => new Date(a.name).getTime() - new Date(b.name).getTime());
  }, [content]);

  const engagementByPlatformData = React.useMemo(() => {
    const dataMap = new Map<string, { name: string; engagement: number; count: number }>();
    content.forEach(item => {
      if (item.status === 'published' && item.platform) {
        const existing = dataMap.get(item.platform) || { name: item.platform, engagement: 0, count: 0 };
        existing.engagement += item.performance_metrics.engagement || 0;
        existing.count += 1;
        dataMap.set(item.platform, existing);
      }
    });
    return Array.from(dataMap.values()).map(item => ({
      name: item.name,
      engagement: item.count > 0 ? parseFloat((item.engagement / item.count).toFixed(2)) : 0,
    }));
  }, [content]);

  const contentTypeDistributionData = React.useMemo(() => {
    const dataMap = new Map<string, number>();
    content.forEach(item => {
      dataMap.set(item.content_type, (dataMap.get(item.content_type) || 0) + 1);
    });
    return Array.from(dataMap.entries()).map(([name, value]) => ({ name, value }));
  }, [content]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card className="text-card-foreground"> {/* Removed direct bg, border, shadow, text-white */}
        <CardHeader>
          <CardTitle className="text-xl font-semibold text-foreground">Content Performance Over Time</CardTitle> {/* Updated text color */}
        </CardHeader>
        <CardContent className="h-[250px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={performanceOverTimeData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" /> {/* Using border color */}
              <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" /> {/* Using muted-foreground color */}
              <YAxis stroke="hsl(var(--muted-foreground))" /> {/* Using muted-foreground color */}
              <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} /> {/* Using popover and border colors */}
              <Legend />
              <Line type="monotone" dataKey="views" stroke="#3b82f6" activeDot={{ r: 8 }} />
              <Line type="monotone" dataKey="clicks" stroke="#10b981" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card className="text-card-foreground"> {/* Removed direct bg, border, shadow, text-white */}
        <CardHeader>
          <CardTitle className="text-xl font-semibold text-foreground">Engagement by Platform</CardTitle> {/* Updated text color */}
        </CardHeader>
        <CardContent className="h-[250px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={engagementByPlatformData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" /> {/* Using border color */}
              <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" /> {/* Using muted-foreground color */}
              <YAxis stroke="hsl(var(--muted-foreground))" /> {/* Using muted-foreground color */}
              <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} /> {/* Using popover and border colors */}
              <Legend />
              <Bar dataKey="engagement" fill="#f59e0b" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card className="text-card-foreground lg:col-span-2"> {/* Removed direct bg, border, shadow, text-white */}
        <CardHeader>
          <CardTitle className="text-xl font-semibold text-foreground">Content Type Distribution</CardTitle> {/* Updated text color */}
        </CardHeader>
        <CardContent className="h-[250px] flex justify-center items-center">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={contentTypeDistributionData}
                cx="50%"
                cy="50%"
                labelLine={false}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              >
                {contentTypeDistributionData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} /> {/* Using popover and border colors */}
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
};

export default ContentPerformanceCharts;