
'use client';

import { Pie, PieChart, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';

// Placeholder data
const chartData = [
  { name: 'Cash', value: 400, fill: 'hsl(var(--chart-1))' },
  { name: 'Card', value: 300, fill: 'hsl(var(--chart-2))' },
  { name: 'Insurance', value: 300, fill: 'hsl(var(--chart-3))' },
  { name: 'Online', value: 200, fill: 'hsl(var(--chart-4))' },
];

const chartConfig = {
  cash: { label: 'Cash', color: 'hsl(var(--chart-1))' },
  card: { label: 'Card', color: 'hsl(var(--chart-2))' },
  insurance: { label: 'Insurance', color: 'hsl(var(--chart-3))' },
  online: { label: 'Online', color: 'hsl(var(--chart-4))' },
} satisfies ChartConfig;

export default function IncomeByPaymentModeChart() {
  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle>Income by Payment Mode</CardTitle>
        <CardDescription>Distribution of revenue by payment methods.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="min-h-[300px] w-full">
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <ChartTooltip content={<ChartTooltipContent nameKey="name" hideLabel />} />
              <Pie data={chartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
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

