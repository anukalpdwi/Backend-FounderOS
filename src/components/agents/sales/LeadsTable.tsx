import React from 'react';
import { Lead } from '@/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, Search, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface LeadsTableProps {
  onViewDetails: (lead: Lead) => void;
}

const LeadsTable: React.FC<LeadsTableProps> = ({ onViewDetails }) => {
  const { leads } = useAppStore();
  const [searchTerm, setSearchTerm] = React.useState('');
  const [filterStatus, setFilterStatus] = React.useState('all');
  const [filterIndustry, setFilterIndustry] = React.useState('all');
  const [currentPage, setCurrentPage] = React.useState(1);
  const [leadsPerPage] = React.useState(10);

  const filteredLeads = leads.filter((lead) => {
    const matchesSearch = lead.company_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          lead.contact_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          lead.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || lead.status === filterStatus;
    const matchesIndustry = filterIndustry === 'all' || lead.industry === filterIndustry;
    return matchesSearch && matchesStatus && matchesIndustry;
  });

  const totalPages = Math.ceil(filteredLeads.length / leadsPerPage);
  const currentLeads = filteredLeads.slice(
    (currentPage - 1) * leadsPerPage,
    currentPage * leadsPerPage
  );

  const getStatusBadgeClass = (status: Lead['status']) => {
    switch (status) {
      case 'new': return 'bg-blue-500/20 text-blue-300';
      case 'contacted': return 'bg-yellow-500/20 text-yellow-300';
      case 'qualified': return 'bg-green-500/20 text-green-300';
      case 'meeting_booked': return 'bg-purple-500/20 text-purple-300';
      default: return 'bg-muted text-muted-foreground'; // Fallback to muted
    }
  };

  const getScoreColor = (score: number) => {
    if (score > 80) return 'bg-fos-green';
    if (score > 60) return 'bg-fos-yellow';
    return 'bg-fos-red';
  };

  return (
    <Card className="text-card-foreground flex flex-col"> {/* Removed direct bg, border, shadow, text-white */}
      <CardHeader className="flex flex-row items-center justify-between p-4 border-b border-border"> {/* Updated border */}
        <CardTitle className="text-xl font-semibold text-foreground">Leads Overview</CardTitle> {/* Updated text color */}
        <div className="flex items-center space-x-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /> {/* Updated text color */}
            <Input
              placeholder="Search leads..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 focus:border-primary focus:ring-1 focus:ring-primary" // Updated focus colors
            />
          </div>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-[180px]"> {/* Removed direct bg, border, text-white */}
              <SelectValue placeholder="Filter by Status" />
            </SelectTrigger>
            <SelectContent> {/* Removed direct bg, border, text-white */}
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="new">New</SelectItem>
              <SelectItem value="contacted">Contacted</SelectItem>
              <SelectItem value="qualified">Qualified</SelectItem>
              <SelectItem value="meeting_booked">Meeting Booked</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterIndustry} onValueChange={setFilterIndustry}>
            <SelectTrigger className="w-[180px]"> {/* Removed direct bg, border, text-white */}
              <SelectValue placeholder="Filter by Industry" />
            </SelectTrigger>
            <SelectContent> {/* Removed direct bg, border, text-white */}
              <SelectItem value="all">All Industries</SelectItem>
              <SelectItem value="SaaS">SaaS</SelectItem>
              <SelectItem value="Healthcare">Healthcare</SelectItem>
              <SelectItem value="E-commerce">E-commerce</SelectItem>
              <SelectItem value="Fintech">Fintech</SelectItem>
              <SelectItem value="AI">AI</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent className="flex-1 p-0 overflow-auto custom-scrollbar">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-accent border-border"> {/* Updated hover and border */}
              <TableHead className="text-muted-foreground">Company</TableHead> {/* Updated text color */}
              <TableHead className="text-muted-foreground">Contact</TableHead> {/* Updated text color */}
              <TableHead className="text-muted-foreground">Email</TableHead> {/* Updated text color */}
              <TableHead className="text-muted-foreground">Status</TableHead> {/* Updated text color */}
              <TableHead className="text-muted-foreground">Score</TableHead> {/* Updated text color */}
              <TableHead className="text-muted-foreground">Industry</TableHead> {/* Updated text color */}
              <TableHead className="text-right text-muted-foreground">Actions</TableHead> {/* Updated text color */}
            </TableRow>
          </TableHeader>
          <TableBody>
            {currentLeads.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center text-muted-foreground"> {/* Updated text color */}
                  No leads found.
                </TableCell>
              </TableRow>
            ) : (
              currentLeads.map((lead) => (
                <TableRow key={lead.id} className="hover:bg-accent border-border"> {/* Updated hover and border */}
                  <TableCell className="font-medium flex items-center gap-2 text-foreground"> {/* Updated text color */}
                    <img src="/placeholder.svg" alt="Company Favicon" className="h-5 w-5 rounded-sm" />
                    {lead.company_name}
                  </TableCell>
                  <TableCell className="text-muted-foreground">{lead.contact_name}</TableCell> {/* Updated text color */}
                  <TableCell className="text-muted-foreground">{lead.email}</TableCell> {/* Updated text color */}
                  <TableCell>
                    <Badge className={cn("text-xs font-normal", getStatusBadgeClass(lead.status))}>
                      {lead.status.replace(/_/g, ' ').replace(/\b\w/g, char => char.toUpperCase())}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Progress value={lead.lead_score} className="w-[100px] h-2" indicatorColor={getScoreColor(lead.lead_score)} />
                      <span className="text-sm text-muted-foreground">{lead.lead_score}</span> {/* Updated text color */}
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{lead.industry}</TableCell> {/* Updated text color */}
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"> {/* Updated colors */}
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="bg-popover border-border text-popover-foreground"> {/* Updated colors */}
                        <DropdownMenuItem className="hover:bg-accent cursor-pointer" onClick={() => onViewDetails(lead)}>View Details</DropdownMenuItem>
                        <DropdownMenuItem className="hover:bg-accent cursor-pointer">Send Email</DropdownMenuItem>
                        <DropdownMenuItem className="hover:bg-accent cursor-pointer">Book Meeting</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
      <div className="flex items-center justify-between p-4 border-t border-border"> {/* Updated border */}
        <div className="text-sm text-muted-foreground"> {/* Updated text color */}
          Showing {currentLeads.length} of {filteredLeads.length} leads
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            className="h-8 w-8 p-0" // Using default outline button
            onClick={() => setCurrentPage(1)}
            disabled={currentPage === 1}
          >
            <ChevronsLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            className="h-8 w-8 p-0" // Using default outline button
            onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm text-muted-foreground"> {/* Updated text color */}
            Page {currentPage} of {totalPages}
          </span>
          <Button
            variant="outline"
            className="h-8 w-8 p-0" // Using default outline button
            onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            className="h-8 w-8 p-0" // Using default outline button
            onClick={() => setCurrentPage(totalPages)}
            disabled={currentPage === totalPages}
          >
            <ChevronsRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
};

export default LeadsTable;