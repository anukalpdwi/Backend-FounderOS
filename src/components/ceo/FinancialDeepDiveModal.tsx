import React from 'react';
import Modal from '@/components/common/Modal';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DollarSign, TrendingUp, Wallet } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { format, subDays } from 'date-fns'; // Import subDays
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { showSuccess } from '@/utils/toast';

interface FinancialDeepDiveModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const FinancialDeepDiveModal: React.FC<FinancialDeepDiveModalProps> = ({ isOpen, onClose }) => {
  const { financials } = useAppStore();
  const latestFinancials = financials[0];

  const runwayData = React.useMemo(() => {
    // Simulate runway trend data
    return Array.from({ length: 6 }).map((_, i) => ({
      name: format(subDays(new Date(), (5 - i) * 30), 'MMM'),
      value: parseFloat((Math.random() * 2 + 7).toFixed(1)), // 7-9 months
    }));
  }, []);

  const burnRateData = React.useMemo(() => {
    // Simulate burn rate trend data
    return Array.from({ length: 6 }).map((_, i) => ({
      name: format(subDays(new Date(), (5 - i) * 30), 'MMM'),
      value: Math.floor(Math.random() * 10000) + 70000, // $70k-$80k
    }));
  }, []);

  const handleCutCosts = () => showSuccess("Initiating cost-cutting review!");
  const handleSpeedUpSales = () => showSuccess("Boosting sales pipeline!");

  if (!latestFinancials) {
    return (
      <Modal isOpen={isOpen} onClose={onClose} title="Financial Deep Dive">
        <p className="text-muted-foreground text-center py-8">No financial data available.</p> {/* Updated text color */}
      </Modal>
    );
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Financial Deep Dive" description={`Overview as of ${format(latestFinancials.created_at, 'MMM dd, yyyy')}`}>
      <div className="space-y-6">
        {/* Key Financials */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="bg-muted border border-border text-card-foreground"> {/* Updated styling */}
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Current Balance</CardTitle> {/* Updated text color */}
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">${latestFinancials.current_balance.toLocaleString()}</div> {/* Updated text color */}
            </CardContent>
          </Card>
          <Card className="bg-muted border border-border text-card-foreground"> {/* Updated styling */}
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Monthly Burn Rate</CardTitle> {/* Updated text color */}
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">${latestFinancials.monthly_burn_rate.toLocaleString()}</div> {/* Updated text color */}
            </CardContent>
          </Card>
          <Card className="bg-muted border border-border text-card-foreground"> {/* Updated styling */}
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">MRR Growth</CardTitle> {/* Updated text color */}
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-fos-green">{latestFinancials.mrr_growth}%</div>
            </CardContent>
          </Card>
        </div>

        {/* Runway Trend */}
        <Card className="bg-muted border border-border text-card-foreground"> {/* Updated styling */}
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-foreground">Runway Trend (Months)</CardTitle> {/* Updated text color */}
          </CardHeader>
          <CardContent className="h-[150px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={runwayData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" /> {/* Using border color */}
                <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" tickLine={false} axisLine={false} /> {/* Updated colors */}
                <YAxis stroke="hsl(var(--muted-foreground))" tickLine={false} axisLine={false} domain={['auto', 'auto']} /> {/* Updated colors */}
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} /> {/* Updated colors */}
                <Line type="monotone" dataKey="value" stroke="#f59e0b" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Burn Rate Trend */}
        <Card className="bg-muted border border-border text-card-foreground"> {/* Updated styling */}
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-foreground">Burn Rate Trend ($)</CardTitle> {/* Updated text color */}
          </CardHeader>
          <CardContent className="h-[150px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={burnRateData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" /> {/* Using border color */}
                <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" tickLine={false} axisLine={false} /> {/* Updated colors */}
                <YAxis stroke="hsl(var(--muted-foreground))" tickLine={false} axisLine={false} domain={['auto', 'auto']} /> {/* Updated colors */}
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} /> {/* Updated colors */}
                <Line type="monotone" dataKey="value" stroke="#ef4444" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 mt-6">
          <Button className="flex-1 bg-destructive hover:bg-destructive/90 text-destructive-foreground rounded-lg" onClick={handleCutCosts}> {/* Using destructive button */}
            Cut Unnecessary Costs
          </Button>
          <Button className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg" onClick={handleSpeedUpSales}> {/* Using primary button */}
            Speed Up Sales Pipeline
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default FinancialDeepDiveModal;