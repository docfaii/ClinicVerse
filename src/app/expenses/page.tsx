
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlusCircle, CreditCard, TrendingUp, TrendingDown } from "lucide-react";
import Image from "next/image";
import ExpensesByCategoryChart from "@/components/expenses/ExpensesByCategoryChart"; // New Import

export default function ExpensesPage() {
  // Placeholder data
  const expenses = [
    { id: "1", item: "Dental Supplies", amount: 250.00, date: "2024-07-10", category: "Supplies" },
    { id: "2", item: "Electricity Bill", amount: 85.50, date: "2024-07-05", category: "Utilities" },
    { id: "3", item: "New Equipment", amount: 1200.00, date: "2024-07-01", category: "Equipment" },
    { id: "4", item: "Marketing Campaign", amount: 300.00, date: "2024-07-15", category: "Marketing" },
    { id: "5", item: "Office Rent", amount: 500.00, date: "2024-07-01", category: "Rent" },
    { id: "6", item: "Software Subscription", amount: 50.00, date: "2024-07-01", category: "Software" },
  ];

  const totalExpensesThisMonth = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  const budget = 5000; // Placeholder budget
  const budgetRemaining = budget - totalExpensesThisMonth;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Expenses Management</h1>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" /> Add New Expense
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="shadow-md">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Expenses (This Month)</CardTitle>
            <TrendingDown className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalExpensesThisMonth.toFixed(2)}</div>
            {/* <p className="text-xs text-muted-foreground">+5.2% from last month</p> */}
          </CardContent>
        </Card>
        <Card className="shadow-md">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Budget Remaining</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${budgetRemaining.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">out of ${budget.toFixed(2)} budget</p>
          </CardContent>
        </Card>
      </div>
      
      <ExpensesByCategoryChart expenses={expenses} /> {/* New Chart Component */}

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>Expense List</CardTitle>
          <CardDescription>Overview of recent expenses.</CardDescription>
        </CardHeader>
        <CardContent>
          {expenses.length > 0 ? (
            <ul className="space-y-4">
              {expenses.map((expense) => (
                <li key={expense.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between rounded-lg border p-4 shadow-sm hover:bg-muted/50">
                  <div className="flex items-center gap-4 mb-2 sm:mb-0">
                     <Image 
                        src="https://placehold.co/80x80" 
                        alt={expense.item} 
                        width={60} 
                        height={60} 
                        className="rounded-md object-cover"
                        data-ai-hint="financial item"
                      />
                    <div>
                      <h3 className="font-semibold">{expense.item}</h3>
                      <p className="text-sm text-muted-foreground">{expense.category} - {expense.date}</p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end">
                    <p className="text-lg font-semibold text-destructive">${expense.amount.toFixed(2)}</p>
                    <Button variant="link" size="sm" className="p-0 h-auto">Edit</Button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-center py-8">
              <CreditCard className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No expenses recorded yet.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
