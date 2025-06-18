
'use client';

import DashboardCard from '@/components/dashboard/DashboardCard';
import { useAuth } from '@/context/AuthContext';
import { UserRole } from '@/types';
import { Users, CreditCard, Archive, Activity, BarChart, Stethoscope, Bot, TrendingUp, FileText, Settings, ShoppingCart, DollarSign, GripVertical } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import IncomeByTreatmentChart from '@/components/dashboard/charts/IncomeByTreatmentChart';
import IncomeByPaymentModeChart from '@/components/dashboard/charts/IncomeByPaymentModeChart';
import PatientVisitFlowChart from '@/components/dashboard/charts/PatientVisitFlowChart';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

const SectionHeader = ({ title, icon: Icon }: { title: string; icon?: React.ElementType }) => (
  <div className="col-span-full mb-3 mt-4">
    <div className="flex items-center gap-2 border-b pb-2">
      {Icon && <Icon className="h-5 w-5 text-primary" />}
      <h2 className="text-xl font-semibold tracking-tight text-foreground">
        {title}
      </h2>
    </div>
  </div>
);

export default function DashboardPage() {
  const { user } = useAuth();

  if (!user) {
    return <div>Loading user data...</div>;
  }

  const kpiCardClass = "shadow-sm hover:shadow-md";

  const renderAdminDashboard = () => (
    <>
      <SectionHeader title="Key Metrics" icon={GripVertical} />
      <DashboardCard variant="kpi" title="Total Revenue" icon={DollarSign} value="$15,230" description="This Month" className={kpiCardClass}/>
      <DashboardCard variant="kpi" title="Total Visits" icon={Users} value="125" description="This Month" className={kpiCardClass}/>
      <DashboardCard variant="kpi" title="Ongoing Cases" icon={Activity} value="15" description="Active patient treatments" className={kpiCardClass}/>
      <DashboardCard variant="kpi" title="Pending Lab Cases" icon={Stethoscope} value="8" description="Awaiting lab results" className={kpiCardClass}/>
      
      <DashboardCard variant="kpi" title="Outstanding Payments" icon={CreditCard} value="$2,500" description="Total due from patients" className={kpiCardClass}/>
      <DashboardCard variant="kpi" title="New Patients" icon={Users} value="7" description="This Month" className={kpiCardClass}/>
      <DashboardCard variant="kpi" title="Upcoming Appointments" icon={Stethoscope} value="22" description="Next 7 days" className={kpiCardClass}/>
      <DashboardCard variant="kpi" title="Inventory Alerts" icon={Archive} value="3 Low Stock" description="Items needing reorder" className={kpiCardClass}/>

      <SectionHeader title="Analytics Overview" icon={BarChart} />
      <div className="col-span-full lg:col-span-2 xl:col-span-2">
        <IncomeByTreatmentChart />
      </div>
      <div className="col-span-full lg:col-span-2 xl:col-span-2">
        <IncomeByPaymentModeChart />
      </div>
      <div className="col-span-full">
        <PatientVisitFlowChart />
      </div>

      <SectionHeader title="Management & Actions" icon={Settings} />
      <DashboardCard title="User Management" icon={Users} description="Manage all users and roles." variant="action">
        <Button asChild className="mt-auto w-full"><Link href="/settings">Go to Settings</Link></Button>
      </DashboardCard>
      <DashboardCard title="System Activity" icon={Activity} description="View overall system logs and activity." variant="action" />
    </>
  );

  const renderManagerDashboard = () => (
    <>
      <SectionHeader title="Key Metrics" icon={GripVertical} />
      <DashboardCard variant="kpi" title="Total Revenue" icon={DollarSign} value="$15,230" description="This Month" className={kpiCardClass}/>
      <DashboardCard variant="kpi" title="Total Expenses" icon={CreditCard} value="$1,250.75" description="This month" className={kpiCardClass}/>
      <DashboardCard variant="kpi" title="Outstanding Payments" icon={CreditCard} value="$2,500" description="Due from patients" className={kpiCardClass}/>
      <DashboardCard variant="kpi" title="Inventory Alerts" icon={Archive} value="3 Low Stock" description="Needs reordering" className={kpiCardClass}/>

      <SectionHeader title="Financial & Operational Analytics" icon={BarChart} />
      <div className="col-span-full lg:col-span-2">
        <IncomeByTreatmentChart />
      </div>
      <div className="col-span-full lg:col-span-2">
        <IncomeByPaymentModeChart />
      </div>
       <div className="col-span-full">
        <PatientVisitFlowChart />
      </div>

      <SectionHeader title="Quick Actions" icon={Settings} />
      <DashboardCard title="Manage Expenses" icon={CreditCard} description="Track and categorize clinic expenses." variant="action">
         <Button asChild className="mt-auto w-full"><Link href="/expenses">Go to Expenses</Link></Button>
      </DashboardCard>
      <DashboardCard title="Manage Inventory" icon={ShoppingCart} description="Oversee stock levels and orders." variant="action">
         <Button asChild className="mt-auto w-full"><Link href="/inventory">Go to Inventory</Link></Button>
      </DashboardCard>
      <DashboardCard title="Supplier Invoices" icon={FileText} description="Manage payments to suppliers." variant="action">
         <Button asChild className="mt-auto w-full"><Link href="/invoices">Go to Invoices</Link></Button>
      </DashboardCard>
    </>
  );

  const renderDentistDashboard = () => (
    <>
      <SectionHeader title="Today's Snapshot" icon={GripVertical}/>
      <DashboardCard variant="kpi" title="Today's Appointments" icon={Users} value="5 Scheduled" description="2 Pending, 3 Completed" className={kpiCardClass}/>
      <DashboardCard variant="kpi" title="Pending Lab Cases" icon={Stethoscope} value="3" description="Awaiting results for your patients" className={kpiCardClass}/>
      <DashboardCard variant="kpi" title="Follow-ups Due" icon={Activity} value="7" description="Patients needing follow-up" className={kpiCardClass}/>
       <DashboardCard variant="kpi" title="Unread Messages" icon={Bot} value="2" description="From AI Assistant / Team" className={kpiCardClass}/>

      <SectionHeader title="Patient Activity" icon={BarChart} />
      <div className="col-span-full md:col-span-2 lg:col-span-3 xl:col-span-4">
        <PatientVisitFlowChart />
      </div>
      
      <SectionHeader title="Tools & Resources" icon={Settings} />
      <DashboardCard title="Patient Visits" icon={Users} description="Access and manage patient records and visits." variant="action">
         <Button asChild className="mt-auto w-full"><Link href="/patients">View Patients</Link></Button>
      </DashboardCard>
      <DashboardCard title="AI Assistant" icon={Bot} description="Refine notes and get treatment suggestions." variant="action">
        <Button asChild className="mt-auto w-full"><Link href="/ai-assistant">Use AI Assistant</Link></Button>
      </DashboardCard>
    </>
  );

  const renderReceptionistDashboard = () => (
    <>
      <SectionHeader title="Front Desk Overview" icon={GripVertical} />
      <DashboardCard variant="kpi" title="Today's Schedule" icon={Users} value="10 Appointments" description="Manage check-ins and flow." className={kpiCardClass}/>
      <DashboardCard variant="kpi" title="New Patient Registrations" icon={Users} value="2 New Today" description="Ensure forms are complete." className={kpiCardClass}/>
      <DashboardCard variant="kpi" title="Pending Check-ins" icon={Activity} value="1 Patient Waiting" description="Front desk notifications." className={kpiCardClass}/>
      <DashboardCard variant="kpi" title="Total Visits Today" icon={Users} value="8" description="Checked-in & completed" className={kpiCardClass}/>

      <SectionHeader title="Recent Activity" icon={BarChart} />
      <div className="col-span-full md:col-span-2 lg:col-span-3 xl:col-span-4">
        <PatientVisitFlowChart />
      </div>
      
      <SectionHeader title="Key Tasks" icon={Settings} />
       <DashboardCard title="Patient Visits" icon={Users} description="Manage appointments and patient check-ins." variant="action">
         <Button asChild className="mt-auto w-full"><Link href="/patients">Manage Visits</Link></Button>
      </DashboardCard>
       <DashboardCard title="Quick Add Patient" icon={Users} description="Register a new patient quickly." variant="action">
         <Button asChild className="mt-auto w-full"><Link href="/patients?action=add">Add Patient</Link></Button>
      </DashboardCard>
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
      <div className="flex flex-col space-y-2 sm:flex-row sm:items-center sm:justify-between pb-2 border-b">
        <div>
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Welcome back, {user.name}! Here&apos;s what&apos;s happening in your clinic today.
          </p>
        </div>
      </div>
      
      <div className="grid gap-4 md:gap-6 lg:gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {getDashboardContent()}
      </div>
    </div>
  );
}
