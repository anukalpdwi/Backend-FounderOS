import React from 'react';
import { GeneratedLead } from '@/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { ChevronDown, ChevronUp, CheckCircle, Linkedin, ExternalLink, Download, SquareArrowOutUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { showSuccess } from '@/utils/toast';

interface LeadPreviewTableProps {
  leads: GeneratedLead[];
  onViewAllLeads: () => void;
  onDownloadCSV: (leads: GeneratedLead[]) => void;
  onAddToCRM: (leads: GeneratedLead[], crm: string) => void;
}

const LeadPreviewTable: React.FC<LeadPreviewTableProps> = ({ leads, onViewAllLeads, onDownloadCSV, onAddToCRM }) => {
  const [expandedLeadId, setExpandedLeadId] = React.useState<string | null>(null);

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'bg-fos-green';
    if (score >= 60) return 'bg-fos-yellow';
    return 'bg-fos-blue';
  };

  const getScoreBadge = (score: number) => {
    if (score >= 80) return <Badge className="bg-fos-green/20 text-fos-green">Hot Lead 🔥</Badge>;
    if (score >= 60) return <Badge className="bg-fos-yellow/20 text-fos-yellow">Warm Lead ☀️</Badge>;
    return <Badge className="bg-fos-blue/20 text-fos-blue">Cold Lead ❄️</Badge>;
  };

  const handleDownload = () => {
    onDownloadCSV(leads);
    showSuccess("Leads CSV download initiated!");
  };

  const handleAddToCRM = (crm: string) => {
    onAddToCRM(leads, crm);
    showSuccess(`Leads added to ${crm}!`);
  };

  return (
    <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white p-6 max-w-5xl mx-auto my-8">
      <CardHeader className="text-center">
        <CardTitle className="text-3xl font-bold text-fos-green">🎉 Found {leads.length} High-Quality Leads!</CardTitle>
        <p className="text-gray-300 mt-2">Here's a preview of your top prospects.</p>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-center sm:justify-between items-center gap-4">
          <div className="flex gap-3">
            <Button
              className="bg-fos-blue hover:bg-blue-700 text-white rounded-lg shadow-glow-blue"
              onClick={onViewAllLeads}
            >
              View All {leads.length} Leads
            </Button>
            <Button
              variant="outline"
              className="bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15 hover:text-white rounded-lg"
              onClick={handleDownload}
            >
              <Download className="h-4 w-4 mr-2" /> Download CSV
            </Button>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                className="bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15 hover:text-white rounded-lg"
              >
                <SquareArrowOutUpRight className="h-4 w-4 mr-2" /> Add to CRM
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-gray-800 border-gray-700 text-white">
              <DropdownMenuItem className="hover:bg-gray-700 cursor-pointer" onClick={() => handleAddToCRM(leads, 'HubSpot')}>HubSpot</DropdownMenuItem>
              <DropdownMenuItem className="hover:bg-gray-700 cursor-pointer" onClick={() => handleAddToCRM(leads, 'Pipedrive')}>Pipedrive</DropdownMenuItem>
              <DropdownMenuItem className="hover:bg-gray-700 cursor-pointer" onClick={() => handleAddToCRM(leads, 'Salesforce')}>Salesforce</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="overflow-x-auto custom-scrollbar">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-white/5">
                <TableHead className="text-gray-300">Company</TableHead>
                <TableHead className="text-gray-300">Contact</TableHead>
                <TableHead className="text-gray-300">Email</TableHead>
                <TableHead className="text-gray-300">Score</TableHead>
                <TableHead className="text-right text-gray-300">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {leads.slice(0, 5).map((lead) => (
                <React.Fragment key={lead.id}>
                  <TableRow className="hover:bg-white/5 border-gray-800">
                    <TableCell className="font-medium flex items-center gap-2">
                      <img src="/placeholder.svg" alt="Company Favicon" className="h-5 w-5 rounded-sm" />
                      {lead.company_name}
                    </TableCell>
                    <TableCell>{lead.contact_name}</TableCell>
                    <TableCell className="flex items-center gap-1">
                      {lead.email} {lead.verified && <CheckCircle className="h-4 w-4 text-fos-green" />}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Progress value={lead.lead_score} className="w-[80px] h-2" indicatorColor={getScoreColor(lead.lead_score)} />
                        {getScoreBadge(lead.lead_score)}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" className="text-fos-blue hover:bg-white/10" onClick={() => setExpandedLeadId(expandedLeadId === lead.id ? null : lead.id)}>
                        {expandedLeadId === lead.id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                      </Button>
                      {lead.linkedinUrl && (
                        <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white hover:bg-white/10" onClick={() => window.open(lead.linkedinUrl, '_blank')}>
                          <Linkedin className="h-4 w-4" />
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                  {expandedLeadId === lead.id && (
                    <TableRow className="bg-white/5 border-gray-800">
                      <TableCell colSpan={5} className="py-4 px-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-300">
                          <div>
                            <p><strong>Industry:</strong> {lead.industry}</p>
                            <p><strong>Company Size:</strong> {lead.companyDetails.size}</p>
                            <p><strong>Location:</strong> {lead.companyDetails.location}</p>
                            {lead.companyDetails.revenue && <p><strong>Revenue:</strong> {lead.companyDetails.revenue}</p>}
                            {lead.phone && <p><strong>Phone:</strong> {lead.phone}</p>}
                          </div>
                          <div>
                            {lead.companyDetails.techStack && lead.companyDetails.techStack.length > 0 && (
                              <p><strong>Tech Stack:</strong> {lead.companyDetails.techStack.join(', ')}</p>
                            )}
                            {lead.companyDetails.recentNews && <p><strong>Recent News:</strong> {lead.companyDetails.recentNews}</p>}
                            {lead.scoreReason && <p><strong>Score Reason:</strong> {lead.scoreReason}</p>}
                          </div>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </React.Fragment>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
};

export default LeadPreviewTable;