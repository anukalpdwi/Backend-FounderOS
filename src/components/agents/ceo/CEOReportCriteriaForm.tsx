import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CalendarIcon, FileText, Lightbulb } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { showSuccess, showError } from '@/utils/toast';
import { CEOReport } from '@/types';

interface CEOReportCriteriaFormProps {
  onSubmit: (reportPeriod: string, reportFocus: string) => void;
  onSaveTemplate: (reportPeriod: string, reportFocus: string) => void;
  initialData?: Partial<CEOReport>;
}

const reportPeriods = ["Daily", "Weekly", "Monthly", "Quarterly", "Annual"];
const reportFocusOptions = ["Overall Performance", "Financial Health", "Growth Opportunities", "Operational Efficiency", "Market Position"];

const CEOReportCriteriaForm: React.FC<CEOReportCriteriaFormProps> = ({ onSubmit, onSaveTemplate, initialData }) => {
  const [reportPeriod, setReportPeriod] = React.useState(initialData?.summary?.includes('Daily') ? 'Daily' : initialData?.summary?.includes('Weekly') ? 'Weekly' : initialData?.summary?.includes('Monthly') ? 'Monthly' : initialData?.summary?.includes('Quarterly') ? 'Quarterly' : initialData?.summary?.includes('Annual') ? 'Annual' : reportPeriods[0]);
  const [reportFocus, setReportFocus] = React.useState(initialData?.summary?.includes('Financial Health') ? 'Financial Health' : initialData?.summary?.includes('Growth Opportunities') ? 'Growth Opportunities' : initialData?.summary?.includes('Operational Efficiency') ? 'Operational Efficiency' : initialData?.summary?.includes('Market Position') ? 'Market Position' : reportFocusOptions[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(reportPeriod, reportFocus);
  };

  const handleSave = () => {
    onSaveTemplate(reportPeriod, reportFocus);
    showSuccess("Report criteria saved as template!");
  };

  return (
    <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white p-6 max-w-3xl mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-center">Configure Your CEO Report</CardTitle>
        <p className="text-gray-300 text-center mt-2">Select the parameters for your executive overview.</p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Report Period */}
          <div className="grid gap-2">
            <Label htmlFor="reportPeriod" className="text-gray-300 flex items-center gap-2">
              <CalendarIcon className="h-4 w-4" /> Report Period
            </Label>
            <Select value={reportPeriod} onValueChange={setReportPeriod}>
              <SelectTrigger className="bg-white/5 border-gray-600 text-white">
                <SelectValue placeholder="Select report period" />
              </SelectTrigger>
              <SelectContent className="bg-gray-800 border-gray-700 text-white">
                {reportPeriods.map(period => (
                  <SelectItem key={period} value={period}>{period}</SelectItem>
                ))}
              </SelectContent>
            </Select>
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
            <span>Estimated generation time: ~1-2 minutes</span>
            <Button variant="ghost" className="text-fos-blue hover:bg-white/10" onClick={handleSave}>
              Save as Template
            </Button>
          </div>

          <Button type="submit" className="w-full mt-4 bg-fos-blue hover:bg-blue-700 text-white rounded-lg shadow-glow-blue text-lg py-3">
            Generate CEO Report
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default CEOReportCriteriaForm;