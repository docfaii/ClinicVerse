
'use client';

import { Line, LineChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';

// Placeholder data for the last 7 days
const chartData = [
  { date: 'Day 1', visits: 5 },
  { date: 'Day 2', visits: 8 },
  { date: 'Day 3', visits: 6 },
  { date: 'Day 4', visits: 10 },
  { date: 'Day 5', visits: 7 },
  { date: 'Day 6', visits: 9 },
  { date: 'Day 7', visits: 12 },
];

const chartConfig = {
  visits: {
    label: 'Patient Visits',
    color: 'hsl(var(--chart-1))',
  },
} satisfies ChartConfig;

export default function PatientVisitFlowChart() {
  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle>Patient Visit Flow</CardTitle>
        <CardDescription>Number of patient visits over the last 7 days.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="min-h-[300px] w-full">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" tickLine={false} axisLine={false} fontSize={12} />
              <YAxis tickLine={false} axisLine={false} fontSize={12} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Legend />
              <Line type="monotone" dataKey="visits" stroke="var(--color-visits)" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
