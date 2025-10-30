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
      case 'draft': return 'bg-gray-500/20 text-gray-300';
      default: return 'bg-gray-500/20 text-gray-300';
    }
  };

  const uniqueDepartments = Array.from(new Set(jobPostings.map(p => p.department)));

  return (
    <Card className="bg-white/10 backdrop-blur-lg border border-gray-700 rounded-xl shadow-lg text-white flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between p-4 border-b border-gray-700">
        <CardTitle className="text-xl font-semibold">Job Postings</CardTitle>
        <div className="flex items-center space-x-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search postings..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 bg-white/5 border-gray-600 text-white placeholder:text-gray-400 rounded-lg focus:border-fos-blue focus:ring-1 focus:ring-fos-blue w-[200px]"
            />
          </div>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-[180px] bg-white/5 border-gray-600 text-white">
              <SelectValue placeholder="Filter by Status" />
            </SelectTrigger>
            <SelectContent className="bg-gray-800 border-gray-700 text-white">
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="open">Open</SelectItem>
              <SelectItem value="closed">Closed</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterDepartment} onValueChange={setFilterDepartment}>
            <SelectTrigger className="w-[180px] bg-white/5 border-gray-600 text-white">
              <SelectValue placeholder="Filter by Department" />
            </SelectTrigger>
            <SelectContent className="bg-gray-800 border-gray-700 text-white">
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
            <TableRow className="hover:bg-white/5">
              <TableHead className="w-[200px] text-gray-300">Title</TableHead>
              <TableHead className="text-gray-300">Department</TableHead>
              <TableHead className="text-gray-300">Location</TableHead>
              <TableHead className="text-gray-300">Status</TableHead>
              <TableHead className="text-gray-300">Applications</TableHead>
              <TableHead className="text-gray-300">Posted Date</TableHead>
              <TableHead className="text-right text-gray-300">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {currentPostings.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center text-gray-400">
                  No job postings found.
                </TableCell>
              </TableRow>
            ) : (
              currentPostings.map((posting) => (
                <TableRow key={posting.id} className="hover:bg-white/5 border-gray-800">
                  <TableCell className="font-medium">{posting.title}</TableCell>
                  <TableCell>{posting.department}</TableCell>
                  <TableCell>{posting.location}</TableCell>
                  <TableCell>
                    <Badge className={cn("text-xs font-normal", getStatusBadgeClass(posting.status))}>
                      {posting.status.charAt(0).toUpperCase() + posting.status.slice(1)}
                    </Badge>
                  </TableCell>
                  <TableCell>{posting.applications_count}</TableCell>
                  <TableCell>{format(posting.posted_date, 'MMM dd, yyyy')}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0 text-gray-400 hover:text-white">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="bg-gray-800 border-gray-700 text-white">
                        <DropdownMenuItem className="hover:bg-gray-700 cursor-pointer">View Details</DropdownMenuItem>
                        <DropdownMenuItem className="hover:bg-gray-700 cursor-pointer">Edit Posting</DropdownMenuItem>
                        {posting.status === 'open' ? (
                          <DropdownMenuItem className="hover:bg-gray-700 cursor-pointer text-red-400">Close Posting</DropdownMenuItem>
                        ) : (
                          <DropdownMenuItem className="hover:bg-gray-700 cursor-pointer text-green-400">Open Posting</DropdownMenuItem>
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
      <div className="flex items-center justify-between p-4 border-t border-gray-700">
        <div className="text-sm text-gray-400">
          Showing {currentPostings.length} of {filteredPostings.length} postings
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            className="h-8 w-8 p-0 bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15"
            onClick={() => setCurrentPage(1)}
            disabled={currentPage === 1}
          >
            <ChevronsLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            className="h-8 w-8 p-0 bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15"
            onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm text-gray-300">
            Page {currentPage} of {totalPages}
          </span>
          <Button
            variant="outline"
            className="h-8 w-8 p-0 bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15"
            onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            className="h-8 w-8 p-0 bg-white/5 border-gray-600 text-gray-300 hover:bg-white/15"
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