import React from 'react';
import { JobPosting } from '@/types';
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
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, Search, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { format } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAppStore } from '@/lib/store';

const JobPostingsTable: React.FC = () => {
  const { jobPostings } = useAppStore();
  const [searchTerm, setSearchTerm] = React.useState('');
  const [filterStatus, setFilterStatus] = React.useState('all');
  const [filterDepartment, setFilterDepartment] = React.useState('all');
  const [currentPage, setCurrentPage] = React.useState(1);
  const [postingsPerPage] = React.useState(10);

  const filteredPostings = jobPostings.filter((posting) => {
    const matchesSearch = posting.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          posting.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          posting.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || posting.status === filterStatus;
    const matchesDepartment = filterDepartment === 'all' || posting.department === filterDepartment;
    return matchesSearch && matchesStatus && matchesDepartment;
  });

  const totalPages = Math.ceil(filteredPostings.length / postingsPerPage);
  const currentPostings = filteredPostings.slice(
    (currentPage - 1) * postingsPerPage,
    currentPage * postingsPerPage
  );

  const getStatusBadgeClass = (status: JobPosting['status']) => {
    switch (status) {
      case 'open': return 'bg-green-500/20 text-green-300';
      case 'closed': return 'bg-red-500/20 text-red-300';
      case 'draft': return 'bg-muted text-muted-foreground'; // Using muted for draft
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const uniqueDepartments = Array.from(new Set(jobPostings.map(p => p.department)));

  return (
    <Card className="text-card-foreground flex flex-col"> {/* Removed direct bg, border, shadow, text-white */}
      <CardHeader className="flex flex-row items-center justify-between p-4 border-b border-border"> {/* Updated border */}
        <CardTitle className="text-xl font-semibold text-foreground">Job Postings</CardTitle> {/* Updated text color */}
        <div className="flex items-center space-x-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /> {/* Updated text color */}
            <Input
              placeholder="Search postings..."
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
              <SelectItem value="open">Open</SelectItem>
              <SelectItem value="closed">Closed</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterDepartment} onValueChange={setFilterDepartment}>
            <SelectTrigger className="w-[180px]"> {/* Removed direct bg, border, text-white */}
              <SelectValue placeholder="Filter by Department" />
            </SelectTrigger>
            <SelectContent> {/* Removed direct bg, border, text-white */}
              <SelectItem value="all">All Departments</SelectItem>
              {uniqueDepartments.map(dept => (
                <SelectItem key={dept} value={dept}>{dept}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent className="flex-1 p-0 overflow-auto custom-scrollbar">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-accent border-border"> {/* Updated hover and border */}
              <TableHead className="text-muted-foreground">Title</TableHead> {/* Updated text color */}
              <TableHead className="text-muted-foreground">Department</TableHead> {/* Updated text color */}
              <TableHead className="text-muted-foreground">Location</TableHead> {/* Updated text color */}
              <TableHead className="text-muted-foreground">Status</TableHead> {/* Updated text color */}
              <TableHead className="text-muted-foreground">Applications</TableHead> {/* Updated text color */}
              <TableHead className="text-muted-foreground">Posted Date</TableHead> {/* Updated text color */}
              <TableHead className="text-right text-muted-foreground">Actions</TableHead> {/* Updated text color */}
            </TableRow>
          </TableHeader>
          <TableBody>
            {currentPostings.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center text-muted-foreground"> {/* Updated text color */}
                  No job postings found.
                </TableCell>
              </TableRow>
            ) : (
              currentPostings.map((posting) => (
                <TableRow key={posting.id} className="hover:bg-accent border-border"> {/* Updated hover and border */}
                  <TableCell className="font-medium text-foreground">{posting.title}</TableCell> {/* Updated text color */}
                  <TableCell className="text-muted-foreground">{posting.department}</TableCell> {/* Updated text color */}
                  <TableCell className="text-muted-foreground">{posting.location}</TableCell> {/* Updated text color */}
                  <TableCell>
                    <Badge className={cn("text-xs font-normal", getStatusBadgeClass(posting.status))}>
                      {posting.status.charAt(0).toUpperCase() + posting.status.slice(1)}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{posting.applications_count}</TableCell> {/* Updated text color */}
                  <TableCell className="text-muted-foreground">{format(posting.posted_date, 'MMM dd, yyyy')}</TableCell> {/* Updated text color */}
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"> {/* Updated colors */}
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="bg-popover border-border text-popover-foreground"> {/* Updated colors */}
                        <DropdownMenuItem className="hover:bg-accent cursor-pointer">View Details</DropdownMenuItem>
                        <DropdownMenuItem className="hover:bg-accent cursor-pointer">Edit Posting</DropdownMenuItem>
                        {posting.status === 'open' ? (
                          <DropdownMenuItem className="hover:bg-accent cursor-pointer text-destructive">Close Posting</DropdownMenuItem> {/* Using destructive */}
                        ) : (
                          <DropdownMenuItem className="hover:bg-accent cursor-pointer text-fos-green">Open Posting</DropdownMenuItem>
                        )}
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
          Showing {currentPostings.length} of {filteredPostings.length} postings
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

export default JobPostingsTable;