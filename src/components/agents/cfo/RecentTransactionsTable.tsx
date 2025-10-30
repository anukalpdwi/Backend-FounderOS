import React from 'react';
import { Financials } from '@/types';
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

const RecentTransactionsTable: React.FC = () => {
  const { financials } = useAppStore();
  const transactions = financials[0]?.transactions || []; // Get transactions from the most recent financial record
  const [searchTerm, setSearchTerm] = React.useState('');
  const [filterCategory, setFilterCategory] = React.useState('all');
  const [currentPage, setCurrentPage] = React.useState(1);
  const [transactionsPerPage] = React.useState(10);

  const filteredTransactions = transactions.filter((transaction) => {
    const matchesSearch = transaction.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          transaction.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || transaction.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const totalPages = Math.ceil(filteredTransactions.length / transactionsPerPage);
  const currentTransactions = filteredTransactions.slice(
    (currentPage - 1) * transactionsPerPage,
    currentPage * transactionsPerPage
  );

  const getAmountColorClass = (amount: number) => {
    return amount < 0 ? 'text-fos-red' : 'text-fos-green';
  };

  const uniqueCategories = Array.from(new Set(transactions.map(t => t.category)));

  return (
    <Card className="text-card-foreground flex flex-col"> {/* Removed direct bg, border, shadow, text-white */}
      <CardHeader className="flex flex-row items-center justify-between p-4 border-b border-border"> {/* Updated border */}
        <CardTitle className="text-xl font-semibold text-foreground">Recent Transactions</CardTitle> {/* Updated text color */}
        <div className="flex items-center space-x-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /> {/* Updated text color */}
            <Input
              placeholder="Search transactions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 focus:border-primary focus:ring-1 focus:ring-primary" // Updated focus colors
            />
          </div>
          <Select value={filterCategory} onValueChange={setFilterCategory}>
            <SelectTrigger className="w-[180px]"> {/* Removed direct bg, border, text-white */}
              <SelectValue placeholder="Filter by Category" />
            </SelectTrigger>
            <SelectContent> {/* Removed direct bg, border, text-white */}
              <SelectItem value="all">All Categories</SelectItem>
              {uniqueCategories.map(category => (
                <SelectItem key={category} value={category}>{category}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent className="flex-1 p-0 overflow-auto custom-scrollbar">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-accent border-border"> {/* Updated hover and border */}
              <TableHead className="text-muted-foreground">Date</TableHead> {/* Updated text color */}
              <TableHead className="text-muted-foreground">Description</TableHead> {/* Updated text color */}
              <TableHead className="text-muted-foreground">Category</TableHead> {/* Updated text color */}
              <TableHead className="text-right text-muted-foreground">Amount</TableHead> {/* Updated text color */}
              <TableHead className="text-right text-muted-foreground">Actions</TableHead> {/* Updated text color */}
            </TableRow>
          </TableHeader>
          <TableBody>
            {currentTransactions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center text-muted-foreground"> {/* Updated text color */}
                  No transactions found.
                </TableCell>
              </TableRow>
            ) : (
              currentTransactions.map((transaction) => (
                <TableRow key={transaction.description + transaction.date.toISOString()} className="hover:bg-accent border-border"> {/* Updated hover and border */}
                  <TableCell className="font-medium text-foreground">{format(transaction.date, 'MMM dd, yyyy')}</TableCell> {/* Updated text color */}
                  <TableCell className="text-muted-foreground">{transaction.description}</TableCell> {/* Updated text color */}
                  <TableCell>
                    <Badge variant="secondary" className="bg-muted text-muted-foreground"> {/* Using muted for badge */}
                      {transaction.category}
                    </Badge>
                  </TableCell>
                  <TableCell className={cn("text-right font-medium", getAmountColorClass(transaction.amount))}>
                    {transaction.amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
                  </TableCell>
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
                        <DropdownMenuItem className="hover:bg-accent cursor-pointer">Edit Transaction</DropdownMenuItem>
                        <DropdownMenuItem className="hover:bg-accent cursor-pointer text-destructive">Delete</DropdownMenuItem> {/* Using destructive for delete */}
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
          Showing {currentTransactions.length} of {filteredTransactions.length} transactions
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

export default RecentTransactionsTable;