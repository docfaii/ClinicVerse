
'use client';

import DashboardCard from '@/components/dashboard/DashboardCard';
import { useAuth } from '@/context/AuthContext';
import { UserRole } from '@/types';
import { Users, CreditCard, Archive, Activity, BarChart, Stethoscope, Bot, TrendingUp, PieChartIcon, LineChartIcon } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import IncomeByTreatmentChart from '@/components/dashboard/charts/IncomeByTreatmentChart';
import IncomeByPaymentModeChart from '@/components/dashboard/charts/IncomeByPaymentModeChart';
import PatientVisitFlowChart from '@/components/dashboard/charts/PatientVisitFlowChart';

export default function DashboardPage() {
  const { user } = useAuth();

  if (!user) {
    return <div>Loading user data...</div>; // Or a skeleton loader
  }

  const renderAdminDashboard = () => (
    <>
      <DashboardCard title="User Management" icon={Users} description="Manage all users and roles." imageUrl="https://placehold.co/400x200" imageHint="team collaboration">
        <Button asChild className="mt-4"><Link href="/settings">Go to Settings</Link></Button>
      </DashboardCard>
      <DashboardCard title="System Activity" icon={Activity} description="View overall system logs and activity." imageUrl="https://placehold.co/400x200" imageHint="data analytics" />
      
      {/* KPIs */}
      <DashboardCard title="Total Revenue (Placeholder)" icon={TrendingUp} value="$15,230" description="This Month" imageUrl="https://placehold.co/400x200" imageHint="financial growth" />
      <DashboardCard title="Total Visits (Placeholder)" icon={Users} value="125" description="This Month" imageUrl="https://placehold.co/400x200" imageHint="patient crowd" />
      <DashboardCard title="Ongoing Cases (Placeholder)" icon={Activity} value="15" description="Active patient treatments" imageUrl="https://placehold.co/400x200" imageHint="medical folder" />
      <DashboardCard title="Pending Lab Cases (Placeholder)" icon={Stethoscope} value="8" description="Awaiting lab results" imageUrl="https://placehold.co/400x200" imageHint="lab test" />
      <DashboardCard title="Outstanding Payments (Placeholder)" icon={CreditCard} value="$2,500" description="Total due from patients" imageUrl="https://placehold.co/400x200" imageHint="payment reminder" />

      {/* Charts - Full Width for Admin/Manager */}
      <div className="col-span-full lg:col-span-2 xl:col-span-2">
        <IncomeByTreatmentChart />
      </div>
      <div className="col-span-full lg:col-span-2 xl:col-span-2">
        <IncomeByPaymentModeChart />
      </div>
      <div className="col-span-full">
        <PatientVisitFlowChart />
      </div>
    </>
  );

  const renderManagerDashboard = () => (
    <>
      <DashboardCard title="Total Expenses" icon={CreditCard} value="$1,250.75" description="This month" imageUrl="https://placehold.co/400x200" imageHint="expense report" />
      <DashboardCard title="Inventory Alerts" icon={Archive} value="3 Low Stock Items" description="Needs reordering" imageUrl="https://placehold.co/400x200" imageHint="medical supplies" />
      <DashboardCard title="Pending Approvals" icon={Activity} value="2 Requests" description="Expense reports" imageUrl="https://placehold.co/400x200" imageHint="documents approval" />
      
      {/* KPIs for Manager */}
       <DashboardCard title="Total Revenue (Placeholder)" icon={TrendingUp} value="$15,230" description="This Month" imageUrl="https://placehold.co/400x200" imageHint="financial growth" />
      <DashboardCard title="Outstanding Payments (Placeholder)" icon={CreditCard} value="$2,500" description="Total due from patients" imageUrl="https://placehold.co/400x200" imageHint="payment reminder" />

      {/* Charts - Full Width for Admin/Manager */}
      <div className="col-span-full lg:col-span-2">
        <IncomeByTreatmentChart />
      </div>
      <div className="col-span-full lg:col-span-2">
        <IncomeByPaymentModeChart />
      </div>
       <div className="col-span-full">
        <PatientVisitFlowChart />
      </div>
    </>
  );

  const renderDentistDashboard = () => (
    <>
      <DashboardCard title="Today's Appointments" icon={Users} value="5 Scheduled" description="2 Pending, 3 Completed" imageUrl="https://placehold.co/400x200" imageHint="calendar schedule" />
      <DashboardCard title="Recent Patient Notes" icon={Stethoscope} description="Quick access to latest patient records." imageUrl="https://placehold.co/400x200" imageHint="medical records" >
         <Button asChild className="mt-4"><Link href="/patients">View Patients</Link></Button>
      </DashboardCard>
      <DashboardCard title="AI Assistant" icon={Bot} description="Refine notes and get treatment suggestions." imageUrl="https://placehold.co/400x200" imageHint="artificial intelligence">
        <Button asChild className="mt-4"><Link href="/ai-assistant">Use AI Assistant</Link></Button>
      </DashboardCard>
      <DashboardCard title="Pending Lab Cases (Placeholder)" icon={Stethoscope} value="3" description="Awaiting lab results for your patients" imageUrl="https://placehold.co/400x200" imageHint="lab test" />
      <div className="col-span-full md:col-span-2 lg:col-span-3 xl:col-span-4">
        <PatientVisitFlowChart />
      </div>
    </>
  );

  const renderReceptionistDashboard = () => (
    <>
      <DashboardCard title="Today's Schedule" icon={Users} value="10 Appointments" description="Manage check-ins and patient flow." imageUrl="https://placehold.co/400x200" imageHint="reception desk" />
      <DashboardCard title="New Patient Registrations" icon={Users} value="2 New Today" description="Ensure all forms are complete." imageUrl="https://placehold.co/400x200" imageHint="patient form" />
      <DashboardCard title="Pending Check-ins" icon={Activity} value="1 Patient Waiting" description="Front desk notifications." imageUrl="https://placehold.co/400x200" imageHint="waiting room" />
       <DashboardCard title="Total Visits Today (Placeholder)" icon={Users} value="8" description="Checked-in and completed" imageUrl="https://placehold.co/400x200" imageHint="busy clinic" />
      <div className="col-span-full md:col-span-2 lg:col-span-3 xl:col-span-4">
        <PatientVisitFlowChart />
      </div>
    </>
  );

  const getDashboardContent = () => {
    switch (user.role) {
      case UserRole.Admin:
        return renderAdminDashboard();
      case UserRole.Manager:
        return renderManagerDashboard();
      case UserRole.Dentist:
        return renderDentistDashboard();
      case UserRole.Receptionist:
        return renderReceptionistDashboard();
      default:
        return <DashboardCard title="Welcome" description="Your personalized dashboard is being set up." />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        {/* Quick Stats / KPIs could go here as well or replace the welcome message */}
      </div>
      <p className="text-muted-foreground">Welcome back, {user.name}! Here's what's happening.</p>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {getDashboardContent()}
      </div>
    </div>
  );
}
