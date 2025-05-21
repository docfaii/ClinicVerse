
'use client';

import { Pie, PieChart, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartConfig, ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import { useMemo } from 'react';

interface Expense {
  id: string;
  item: string;
  amount: number;
  date: string;
  category: string;
}

interface ExpensesByCategoryChartProps {
  expenses: Expense[];
}

const generateChartColors = (numColors: number): string[] => {
  const colors: string[] = [];
  for (let i = 0; i < numColors; i++) {
    colors.push(`hsl(var(--chart-${(i % 5) + 1}))`); // Cycle through chart-1 to chart-5
  }
  return colors;
};

export default function ExpensesByCategoryChart({ expenses }: ExpensesByCategoryChartProps) {
  const aggregatedData = useMemo(() => {
    if (!expenses || expenses.length === 0) return [];
    const categoryMap = new Map<string, number>();
    expenses.forEach(expense => {
      categoryMap.set(expense.category, (categoryMap.get(expense.category) || 0) + expense.amount);
    });
    return Array.from(categoryMap.entries()).map(([name, value]) => ({ name, value }));
  }, [expenses]);

  const chartColors = useMemo(() => generateChartColors(aggregatedData.length), [aggregatedData.length]);

  const chartConfig = useMemo(() => {
    const config: ChartConfig = {};
    aggregatedData.forEach((item, index) => {
      config[item.name] = {
        label: item.name,
        color: chartColors[index],
      };
    });
    return config;
  }, [aggregatedData, chartColors]);

  if (aggregatedData.length === 0) {
    return (
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>Expenses by Category</CardTitle>
          <CardDescription>No expense data available to display chart.</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-[300px]">
          <p className="text-muted-foreground">Enter some expenses to see the chart.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle>Expenses by Category</CardTitle>
        <CardDescription>Distribution of expenses across categories.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="min-h-[300px] w-full">
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <ChartTooltipContent nameKey="name" hideLabel />
              <Pie data={aggregatedData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                {aggregatedData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={chartColors[index % chartColors.length]} />
                ))}
              </Pie>
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
