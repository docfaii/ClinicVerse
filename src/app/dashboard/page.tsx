'use client';

import DashboardCard from '@/components/dashboard/DashboardCard';
import { useAuth } from '@/context/AuthContext';
import { UserRole } from '@/types';
import { Users, CreditCard, Archive, Activity, BarChart, Stethoscope, Bot } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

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
      <DashboardCard title="Financial Overview" icon={CreditCard} description="Summary of all expenses and revenue." imageUrl="https://placehold.co/400x200" imageHint="financial chart" />
      <DashboardCard title="Inventory Status" icon={Archive} description="Overall inventory levels and alerts." imageUrl="https://placehold.co/400x200" imageHint="warehouse stock" />
    </>
  );

  const renderManagerDashboard = () => (
    <>
      <DashboardCard title="Total Expenses" icon={CreditCard} value="$1,250.75" description="This month" imageUrl="https://placehold.co/400x200" imageHint="expense report" />
      <DashboardCard title="Inventory Alerts" icon={Archive} value="3 Low Stock Items" description="Needs reordering" imageUrl="https://placehold.co/400x200" imageHint="medical supplies" />
      <DashboardCard title="Pending Approvals" icon={Activity} value="2 Requests" description="Expense reports" imageUrl="https://placehold.co/400x200" imageHint="documents approval" />
      <DashboardCard title="Staff Performance" icon={BarChart} description="View team productivity metrics." imageUrl="https://placehold.co/400x200" imageHint="team performance" />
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
       <DashboardCard title="Treatment Analytics" icon={BarChart} description="Track treatment success rates." imageUrl="https://placehold.co/400x200" imageHint="dental chart" />
    </>
  );

  const renderReceptionistDashboard = () => (
    <>
      <DashboardCard title="Today's Schedule" icon={Users} value="10 Appointments" description="Manage check-ins and patient flow." imageUrl="https://placehold.co/400x200" imageHint="reception desk" />
      <DashboardCard title="New Patient Registrations" icon={Users} value="2 New Today" description="Ensure all forms are complete." imageUrl="https://placehold.co/400x200" imageHint="patient form" />
      <DashboardCard title="Pending Check-ins" icon={Activity} value="1 Patient Waiting" description="Front desk notifications." imageUrl="https://placehold.co/400x200" imageHint="waiting room" />
      <DashboardCard title="Communication Hub" icon={Users} description="Manage patient calls and messages." imageUrl="https://placehold.co/400x200" imageHint="customer service" />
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
      <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
      <p className="text-muted-foreground">Welcome back, {user.name}! Here's what's happening.</p>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {getDashboardContent()}
      </div>
    </div>
  );
}
