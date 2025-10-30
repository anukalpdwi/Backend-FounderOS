import React from 'react';
import { Content } from '@/types';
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
import { useAppStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { format } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const ContentQueueTable: React.FC = () => {
  const { content } = useAppStore();
  const [searchTerm, setSearchTerm] = React.useState('');
  const [filterStatus, setFilterStatus] = React.useState('all');
  const [filterType, setFilterType] = React.useState('all');
  const [currentPage, setCurrentPage] = React.useState(1);
  const [contentPerPage] = React.useState(10);

  const filteredContent = content.filter((item) => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.platform.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || item.status === filterStatus;
    const matchesType = filterType === 'all' || item.content_type === filterType;
    return matchesSearch && matchesStatus && matchesType;
  });

  const totalPages = Math.ceil(filteredContent.length / contentPerPage);
  const currentContent = filteredContent.slice(
    (currentPage - 1) * contentPerPage,
    currentPage * contentPerPage
  );

  const getStatusBadgeClass = (status: Content['status']) => {
    switch (status) {
      case 'draft': return 'bg-muted text-muted-foreground'; // Using muted for draft
      case 'scheduled': return 'bg-blue-500/20 text-blue-300';
      case 'published': return 'bg-green-500/20 text-green-300';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <Card className="text-card-foreground flex flex-col"> {/* Removed direct bg, border, shadow, text-white */}
      <CardHeader className="flex flex-row items-center justify-between p-4 border-b border-border"> {/* Updated border */}
        <CardTitle className="text-xl font-semibold text-foreground">Content Queue</CardTitle> {/* Updated text color */}
        <div className="flex items-center space-x-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /> {/* Updated text color */}
            <Input
              placeholder="Search content..."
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
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="scheduled">Scheduled</SelectItem>
              <SelectItem value="published">Published</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-[180px]"> {/* Removed direct bg, border, text-white */}
              <SelectValue placeholder="Filter by Type" />
            </SelectTrigger>
            <SelectContent> {/* Removed direct bg, border, text-white */}
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="blog">Blog</SelectItem>
              <SelectItem value="social">Social</SelectItem>
              <SelectItem value="email">Email</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent className="flex-1 p-0 overflow-auto custom-scrollbar">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-accent border-border"> {/* Updated hover and border */}
              <TableHead className="text-muted-foreground">Title</TableHead> {/* Updated text color */}
              <TableHead className="text-muted-foreground">Type</TableHead> {/* Updated text color */}
              <TableHead className="text-muted-foreground">Status</TableHead> {/* Updated text color */}
              <TableHead className="text-muted-foreground">Platform</TableHead> {/* Updated text color */}
              <TableHead className="text-muted-foreground">Scheduled Date</TableHead> {/* Updated text color */}
              <TableHead className="text-muted-foreground">Views</TableHead> {/* Updated text color */}
              <TableHead className="text-muted-foreground">Clicks</TableHead> {/* Updated text color */}
              <TableHead className="text-right text-muted-foreground">Actions</TableHead> {/* Updated text color */}
            </TableRow>
          </TableHeader>
          <TableBody>
            {currentContent.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="h-24 text-center text-muted-foreground"> {/* Updated text color */}
                  No content found.
                </TableCell>
              </TableRow>
            ) : (
              currentContent.map((item) => (
                <TableRow key={item.id} className="hover:bg-accent border-border"> {/* Updated hover and border */}
                  <TableCell className="font-medium text-foreground">{item.title}</TableCell> {/* Updated text color */}
                  <TableCell className="text-muted-foreground">{item.content_type.charAt(0).toUpperCase() + item.content_type.slice(1)}</TableCell> {/* Updated text color */}
                  <TableCell>
                    <Badge className={cn("text-xs font-normal", getStatusBadgeClass(item.status))}>
                      {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{item.platform}</TableCell> {/* Updated text color */}
                  <TableCell className="text-muted-foreground">{format(item.scheduled_date, 'MMM dd, yyyy')}</TableCell> {/* Updated text color */}
                  <TableCell className="text-muted-foreground">{item.performance_metrics.views ?? '-'}</TableCell> {/* Updated text color */}
                  <TableCell className="text-muted-foreground">{item.performance_metrics.clicks ?? '-'}</TableCell> {/* Updated text color */}
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"> {/* Updated colors */}
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="bg-popover border-border text-popover-foreground"> {/* Updated colors */}
                        <DropdownMenuItem className="hover:bg-accent cursor-pointer">Edit</DropdownMenuItem>
                        <DropdownMenuItem className="hover:bg-accent cursor-pointer">View Performance</DropdownMenuItem>
                        <DropdownMenuItem className="hover:bg-accent cursor-pointer">Publish Now</DropdownMenuItem>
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
          Showing {currentContent.length} of {filteredContent.length} items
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

export default ContentQueueTable;