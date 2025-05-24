
'use client';

import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription as PageDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PlusCircle, CreditCard, TrendingUp, TrendingDown, Edit, Trash2, Search, ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import ExpensesByCategoryChart from "@/components/expenses/ExpensesByCategoryChart";
import { useAuth } from "@/context/AuthContext";
import { UserRole } from "@/types";
import Image from "next/image";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const ITEMS_PER_PAGE = 5;

interface Expense {
  id: string;
  item: string;
  amount: number;
  date: string;
  category: string;
}

type SortableExpenseKeys = keyof Expense;
type SortConfig = {
  key: SortableExpenseKeys;
  direction: 'ascending' | 'descending';
} | null;

export default function ExpensesPage() {
  const { user } = useAuth();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const [expenses, setExpenses] = useState<Expense[]>([
    { id: "1", item: "Dental Supplies", amount: 250.00, date: "2024-07-10", category: "Supplies" },
    { id: "2", item: "Electricity Bill", amount: 85.50, date: "2024-07-05", category: "Utilities" },
    { id: "3", item: "New Equipment", amount: 1200.00, date: "2024-07-01", category: "Equipment" },
    { id: "4", item: "Marketing Campaign", amount: 300.00, date: "2024-07-15", category: "Marketing" },
    { id: "5", item: "Office Rent", amount: 500.00, date: "2024-07-01", category: "Rent" },
    { id: "6", item: "Software Subscription", amount: 50.00, date: "2024-07-01", category: "Software" },
    { id: "7", item: "Cleaning Services", amount: 120.00, date: "2024-07-20", category: "Services" },
    { id: "8", item: "Staff Training", amount: 450.00, date: "2024-07-25", category: "Education" },
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'date', direction: 'descending' });
  const [currentPage, setCurrentPage] = useState(1);

  const totalExpensesThisMonth = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  const budget = 5000;
  const budgetRemaining = budget - totalExpensesThisMonth;

  const canManageExpenses = user && [UserRole.Admin, UserRole.Manager].includes(user.role);

  const filteredAndSortedExpenses = useMemo(() => {
    let processedExpenses = [...expenses];

    if (searchTerm) {
      processedExpenses = processedExpenses.filter(exp =>
        exp.item.toLowerCase().includes(searchTerm.toLowerCase()) ||
        exp.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (sortConfig !== null) {
      processedExpenses.sort((a, b) => {
        let aValue: any = a[sortConfig.key as keyof typeof a];
        let bValue: any = b[sortConfig.key as keyof typeof b];

        if (sortConfig.key === 'date') {
          aValue = new Date(aValue).getTime();
          bValue = new Date(bValue).getTime();
        }

        if (aValue < bValue) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }
    return processedExpenses;
  }, [expenses, searchTerm, sortConfig]);

  const totalPages = Math.ceil(filteredAndSortedExpenses.length / ITEMS_PER_PAGE);
  const paginatedExpenses = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    return filteredAndSortedExpenses.slice(startIndex, endIndex);
  }, [filteredAndSortedExpenses, currentPage]);

  const handleSort = (key: SortableExpenseKeys) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
    setCurrentPage(1);
  };

  const renderSortIcon = (columnKey: SortableExpenseKeys) => {
    if (!sortConfig || sortConfig.key !== columnKey) {
      return <ArrowUpDown className="ml-1 h-3 w-3 opacity-50" />;
    }
    if (sortConfig.direction === 'ascending') {
      return <ArrowUp className="ml-1 h-3 w-3" />;
    }
    return <ArrowDown className="ml-1 h-3 w-3" />;
  };

  const createSortableHeader = (key: SortableExpenseKeys, label: string, className?: string) => (
    <TableHead className={className}>
      <Button variant="ghost" onClick={() => handleSort(key)} className="px-1 py-0 h-auto hover:bg-transparent font-semibold">
        {label}
        {renderSortIcon(key)}
      </Button>
    </TableHead>
  );

  const handleAddExpense = () => alert("Add New Expense dialog to be implemented.");
  const handleEditExpense = (expense: Expense) => alert(`Edit Expense dialog for ${expense.item} to be implemented.`);
  const handleDeleteExpense = (expenseId: string) => {
    if(confirm("Are you sure you want to delete this expense?")) {
      setExpenses(prev => prev.filter(exp => exp.id !== expenseId));
    }
  };


  if (!mounted) {
     return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Expenses Management</h1>
            <PageDescription className="text-muted-foreground mt-1">Track and manage all clinic operational expenses.</PageDescription>
          </div>
          {canManageExpenses && <Skeleton className="h-10 w-40 rounded-md" />}
        </div>
        <div className="grid gap-4 md:grid-cols-2 animate-pulse">
            <Card className="shadow-md"><CardHeader><Skeleton className="h-4 bg-muted rounded w-1/2" /></CardHeader><CardContent><Skeleton className="h-8 bg-muted rounded w-1/3" /></CardContent></Card>
            <Card className="shadow-md"><CardHeader><Skeleton className="h-4 bg-muted rounded w-1/2" /></CardHeader><CardContent><Skeleton className="h-8 bg-muted rounded w-1/3" /></CardContent></Card>
        </div>
        <Card className="shadow-lg animate-pulse">
          <CardHeader><Skeleton className="h-6 w-1/3 rounded" /><Skeleton className="h-4 w-1/2 rounded mt-1" /></CardHeader>
          <CardContent className="h-60 bg-muted rounded"></CardContent>
        </Card>
        
        <Card className="shadow-lg animate-pulse">
          <CardHeader className="border-b px-4 py-3 md:px-6 md:py-4">
            <div className="flex items-center gap-2">
              <Search className="h-5 w-5 text-muted-foreground" />
              <Skeleton className="h-9 w-full max-w-sm rounded-md" />
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="space-y-2 p-4">
              <div className="hidden md:flex justify-between py-2 border-b">
                {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-6 flex-1 mx-1" />)}
                <Skeleton className="h-6 w-[80px] mx-1" />
              </div>
              {[...Array(ITEMS_PER_PAGE)].map((_, i) => (
                <div key={i} className="flex items-center space-x-2 md:space-x-4 p-2 md:p-4 border-b">
                  <Skeleton className="h-4 flex-1" />
                  <Skeleton className="h-4 flex-1 hidden md:block" />
                  <Skeleton className="h-4 flex-1" />
                  <Skeleton className="h-4 flex-1" />
                  <div className="flex gap-1 w-[80px] justify-end">
                    <Skeleton className="h-8 w-8 rounded-md" />
                    <Skeleton className="h-8 w-8 rounded-md" />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
          <CardContent className="border-t px-4 py-3 md:px-6 md:py-4"> {/* Changed CardFooter to CardContent for consistency */}
            <div className="flex items-center justify-between w-full">
              <Skeleton className="h-4 w-1/4" />
              <div className="flex gap-2">
                <Skeleton className="h-9 w-20 rounded-md" />
                <Skeleton className="h-9 w-20 rounded-md" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
            <h1 className="text-3xl font-bold tracking-tight">Expenses Management</h1>
            <PageDescription className="text-muted-foreground mt-1">Track and manage all clinic operational expenses.</PageDescription>
        </div>
        {canManageExpenses && (
          <Button onClick={handleAddExpense} className="w-full md:w-auto">
            <PlusCircle className="mr-2 h-4 w-4" /> Add New Expense
          </Button>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="shadow-md">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Expenses (This Month)</CardTitle>
            <TrendingDown className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalExpensesThisMonth.toFixed(2)}</div>
          </CardContent>
        </Card>
        <Card className="shadow-md">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Budget Remaining</CardTitle>
            <TrendingUp className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${budgetRemaining.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">out of ${budget.toFixed(2)} budget</p>
          </CardContent>
        </Card>
      </div>

      <ExpensesByCategoryChart expenses={expenses} />

      <Card className="shadow-lg border">
         <CardHeader className="border-b px-4 py-3 md:px-6 md:py-4">
           <div className="flex items-center gap-2">
            <Search className="h-5 w-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search by item or category..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1);}}
              className="max-w-sm h-9"
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {paginatedExpenses.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    {createSortableHeader('item', 'Item', "pl-4 md:pl-6")}
                    {createSortableHeader('category', 'Category', "hidden md:table-cell")}
                    {createSortableHeader('date', 'Date', "hidden sm:table-cell")}
                    {createSortableHeader('amount', 'Amount', 'text-right')}
                    {canManageExpenses && <TableHead className="text-right pr-4 md:pr-6">Actions</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedExpenses.map((expense) => (
                    <TableRow key={expense.id} className="hover:bg-muted/50">
                      <TableCell className="font-medium pl-4 md:pl-6">{expense.item}</TableCell>
                      <TableCell className="hidden md:table-cell">{expense.category}</TableCell>
                      <TableCell className="hidden sm:table-cell">{new Date(expense.date).toLocaleDateString()}</TableCell>
                      <TableCell className="text-right text-destructive font-semibold">${expense.amount.toFixed(2)}</TableCell>
                      {canManageExpenses && (
                        <TableCell className="text-right space-x-0 pr-4 md:pr-6">
                          <Button variant="ghost" size="icon" onClick={() => handleEditExpense(expense)} title="Edit Expense" className="h-8 w-8">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDeleteExpense(expense.id)} className="text-destructive hover:text-destructive h-8 w-8" title="Delete Expense">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
          ) : (
            <div className="text-center p-8 min-h-[200px] flex flex-col items-center justify-center">
              <CreditCard className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <CardTitle className="text-xl mb-2">No Expenses Found</CardTitle>
              <PageDescription className="text-muted-foreground mb-4">
                {searchTerm ? "No expenses match your search criteria." : "Start by adding a new expense."}
              </PageDescription>
              {!searchTerm && canManageExpenses && (
                <Button onClick={handleAddExpense}>
                    <PlusCircle className="mr-2 h-4 w-4" /> Add First Expense
                </Button>
              )}
            </div>
          )}
        </CardContent>
        {paginatedExpenses.length > 0 && totalPages > 1 && (
            <CardContent className="border-t px-4 py-3 md:px-6 md:py-4"> {/* Changed CardFooter to CardContent */}
                <div className="flex items-center justify-between w-full">
                    <p className="text-sm text-muted-foreground">
                        Page {currentPage} of {totalPages}
                    </p>
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                            disabled={currentPage === 1}
                        >
                            Previous
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                            disabled={currentPage === totalPages}
                        >
                            Next
                        </Button>
                    </div>
                </div>
                <p className="text-xs text-muted-foreground text-center mt-2 w-full">
                Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1} to {Math.min(currentPage * ITEMS_PER_PAGE, filteredAndSortedExpenses.length)} of {filteredAndSortedExpenses.length} expenses.
                </p>
            </CardContent>
        )}
      </Card>
    </div>
  );
}

    