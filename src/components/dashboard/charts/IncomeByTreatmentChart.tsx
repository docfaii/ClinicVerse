
'use client';

import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Legend, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';

// Placeholder data
const chartData = [
  { month: 'January', cleaning: 4000, filling: 2400, extraction: 1200, crown: 3000 },
  { month: 'February', cleaning: 3000, filling: 1398, extraction: 1500, crown: 2800 },
  { month: 'March', cleaning: 2000, filling: 9800, extraction: 2200, crown: 2000 },
  { month: 'April', cleaning: 2780, filling: 3908, extraction: 900, crown: 3100 },
  { month: 'May', cleaning: 1890, filling: 4800, extraction: 1800, crown: 2500 },
  { month: 'June', cleaning: 2390, filling: 3800, extraction: 2100, crown: 2700 },
];

const chartConfig = {
  cleaning: {
    label: 'Cleaning',
    color: 'hsl(var(--chart-1))',
  },
  filling: {
    label: 'Filling',
    color: 'hsl(var(--chart-2))',
  },
  extraction: {
    label: 'Extraction',
    color: 'hsl(var(--chart-3))',
  },
  crown: {
    label: 'Crown',
    color: 'hsl(var(--chart-4))',
  },
} satisfies ChartConfig;

export default function IncomeByTreatmentChart() {
  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle>Income by Treatment</CardTitle>
        <CardDescription>Monthly revenue from different treatment types.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="min-h-[300px] w-full">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={12} />
              <YAxis tickLine={false} axisLine={false} fontSize={12} tickFormatter={(value) => `$${value/1000}k`} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Legend />
              <Bar dataKey="cleaning" fill="var(--color-cleaning)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="filling" fill="var(--color-filling)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="extraction" fill="var(--color-extraction)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="crown" fill="var(--color-crown)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
