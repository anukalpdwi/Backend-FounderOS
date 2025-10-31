import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, FileText, DollarSign, Lightbulb } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { showSuccess, showError } from '@/utils/toast';
import { Report } from '@/types';

interface ReportCriteriaFormProps {
  onSubmit: (reportType: string, reportPeriod: string, reportFocus: string) => void;
  onSaveTemplate: (reportType: string, reportPeriod: string, reportFocus: string) => void;
  initialData?: Partial<Report>;
}

const reportTypes = ["Monthly", "Quarterly", "Annual", "Custom"];
const reportFocusOptions = ["Overall Performance", "Revenue Analysis", "Expense Breakdown", "Cash Flow", "Profitability", "Budget Variance"];

const ReportCriteriaForm: React.FC<ReportCriteriaFormProps> = ({ onSubmit, onSaveTemplate, initialData }) => {
  const [reportType, setReportType] = React.useState(initialData?.report_type || reportTypes[0]);
  const [reportPeriod, setReportPeriod] = React.useState(initialData?.report_period || format(new Date(), 'MMMM yyyy'));
  const [reportFocus, setReportFocus] = React.useState(reportFocusOptions[0]);
  const [customPeriodDate, setCustomPeriodDate] = React.useState<Date | undefined>(new Date());

  React.useEffect(() => {
    if (reportType === 'Monthly') {
      setReportPeriod(format(new Date(), 'MMMM yyyy'));
    } else if (reportType === 'Quarterly') {
      const currentMonth = new Date().getMonth();
      const currentYear = new Date().getFullYear();
      let quarter = Math.floor(currentMonth / 3) + 1;
      setReportPeriod(`Q${quarter} ${currentYear}`);
    } else if (reportType === 'Annual') {
      setReportPeriod(format(new Date(), 'yyyy'));
    } else if (reportType === 'Custom' && customPeriodDate) {
      setReportPeriod(format(customPeriodDate, 'MMM dd, yyyy'));
    }
  }, [reportType, customPeriodDate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(reportType, reportPeriod, reportFocus);
  };

  const handleSave = () => {
    onSaveTemplate(reportType, reportPeriod, reportFocus);
    showSuccess("Report criteria saved as template!");
  };

  return (
    <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white p-6 max-w-3xl mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-center">Configure Your Financial Report</CardTitle>
        <p className="text-gray-300 text-center mt-2">Select the parameters for your detailed financial analysis.</p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Report Type */}
          <div className="grid gap-2">
            <Label htmlFor="reportType" className="text-gray-300 flex items-center gap-2">
              <FileText className="h-4 w-4" /> Report Type
            </Label>
            <Select value={reportType} onValueChange={setReportType}>
              <SelectTrigger className="bg-white/5 border-gray-600 text-white">
                <SelectValue placeholder="Select report type" />
              </SelectTrigger>
              <SelectContent className="bg-gray-800 border-gray-700 text-white">
                {reportTypes.map(type => (
                  <SelectItem key={type} value={type}>{type}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Report Period */}
          <div className="grid gap-2">
            <Label htmlFor="reportPeriod" className="text-gray-300 flex items-center gap-2">
              <CalendarIcon className="h-4 w-4" /> Report Period
            </Label>
            {reportType === 'Custom' ? (
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={"outline"}
                    className={cn(
                      "w-full justify-start text-left font-normal bg-white/5 border-gray-600 text-white",
                      !customPeriodDate && "text-gray-400"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {customPeriodDate ? format(customPeriodDate, "PPP") : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0 bg-gray-800 border-gray-700 text-white">
                  <Calendar
                    mode="single"
                    selected={customPeriodDate}
                    onSelect={setCustomPeriodDate}
                    initialFocus
                    className="rounded-md border-none bg-transparent text-white"
                  />
                </PopoverContent>
              </Popover>
            ) : (
              <Input
                id="reportPeriod"
                value={reportPeriod}
                onChange={(e) => setReportPeriod(e.target.value)}
                className="bg-white/5 border-gray-600 text-white"
                disabled={reportType !== 'Custom'}
              />
            )}
          </div>

          {/* Report Focus */}
          <div className="grid gap-2">
            <Label htmlFor="reportFocus" className="text-gray-300 flex items-center gap-2">
              <Lightbulb className="h-4 w-4" /> Report Focus
            </Label>
            <Select value={reportFocus} onValueChange={setReportFocus}>
              <SelectTrigger className="bg-white/5 border-gray-600 text-white">
                <SelectValue placeholder="Select report focus" />
              </SelectTrigger>
              <SelectContent className="bg-gray-800 border-gray-700 text-white">
                {reportFocusOptions.map(focus => (
                  <SelectItem key={focus} value={focus}>{focus}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-between items-center text-sm text-gray-400 mt-6">
            <span>Estimated generation time: ~1 minute</span>
            <Button variant="ghost" className="text-fos-green hover:bg-white/10" onClick={handleSave}>
              Save as Template
            </Button>
          </div>

          <Button type="submit" className="w-full mt-4 bg-fos-green hover:bg-green-700 text-white rounded-lg shadow-glow-green text-lg py-3">
            Generate Financial Report
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default ReportCriteriaForm;