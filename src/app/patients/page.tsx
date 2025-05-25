
'use client';

import { useState, useEffect, useMemo } from 'react';
import { Card, CardTitle, CardHeader, CardContent, CardFooter as CardFooterComponent, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription as DialogDescriptionComponent } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PlusCircle, Users, Search, ListFilter, AlertTriangle, CalendarClock, FlaskConical, Edit, Trash2 } from "lucide-react";
import type { PatientVisit, PaymentDetail, LabWorkItem } from "@/types";
import { VisitStatus, PaymentMode, LabWorkStatus, UserRole } from "@/types";
import AddEditVisitForm from "@/components/patients/AddEditVisitForm";
import PatientVisitsTable from "@/components/patients/PatientVisitsTable";
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/context/AuthContext';
import { Skeleton } from '@/components/ui/skeleton';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";


export const calculateTotalPaid = (payments: PaymentDetail[] | undefined): number => {
  if (!payments) return 0;
  return payments.reduce((sum, payment) => sum + payment.amountPaid, 0);
};

export const getPaymentStatus = (totalBill: number, payments: PaymentDetail[] | undefined): string => {
  const totalPaid = calculateTotalPaid(payments);
  if (totalBill === 0 && totalPaid === 0) return "N/A"; // Or "No Charge"
  if (totalPaid >= totalBill) return "Paid";
  if (totalPaid > 0) return "Partially Paid";
  return "Unpaid";
};

export const getLabWorkSummary = (labItems: LabWorkItem[] | undefined): string => {
  if (!labItems || labItems.length === 0) return "No Lab Work";
  const pendingCount = labItems.filter(item => item.status === LabWorkStatus.SentToLab || item.status === LabWorkStatus.Pending).length;
  if (pendingCount > 0) return `${pendingCount} item(s) pending`;
  const completedCount = labItems.filter(item => item.status === LabWorkStatus.ReceivedFromLab || item.status === LabWorkStatus.Fitted).length;
  if (completedCount > 0 && completedCount === labItems.length) return "Lab Work Completed";
  return "In Progress";
};

type SortConfig = {
  key: keyof PatientVisit | 'paymentStatus' | 'labWorkSummary';
  direction: 'ascending' | 'descending';
} | null;

type ActiveView = 'all' | 'pendingCases' | 'followUp' | 'pendingLabWork';

const ITEMS_PER_PAGE = 5;

export default function PatientsPage() {
  const [isAddEditVisitDialogOpen, setIsAddEditVisitDialogOpen] = useState(false);
  const [editingVisit, setEditingVisit] = useState<PatientVisit | null>(null);
  const { toast } = useToast();
  const [mounted, setMounted] = useState(false);
  const { user } = useAuth();

  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'date', direction: 'descending' });
  const [currentPage, setCurrentPage] = useState(1);
  const [activeView, setActiveView] = useState<ActiveView>('all');

  useEffect(() => setMounted(true), []);

  const [visits, setVisits] = useState<PatientVisit[]>([
    {
      id: "1",
      patientName: "John Doe",
      patientId: "P001",
      date: new Date().toISOString(),
      reason: "Annual Check-up & Cleaning",
      treatmentsPerformed: ["Prophylaxis", "Bitewing X-Rays"],
      clinicianNotes: "Patient reports no issues. Gums healthy. Advised regular flossing.",
      aiSuggestedActions: "Consider fluoride treatment if patient is high risk for caries.",
      paymentDetails: [{ id: "pd1", amountPaid: 150, paymentMode: PaymentMode.Card, paymentDate: new Date().toISOString() }],
      totalBillAmount: 150,
      labWorkItems: [],
      status: VisitStatus.Completed,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: "2",
      patientName: "Jane Smith",
      patientId: "P002",
      date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      reason: "Filling for #14",
      treatmentsPerformed: ["Composite Filling (MOD) #14"],
      clinicianNotes: "Deep caries removed. Patient tolerated procedure well. Post-op instructions given.",
      paymentDetails: [{ id: "pd2", amountPaid: 200, paymentMode: PaymentMode.Insurance, paymentDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() }, {id: "pd3", amountPaid: 50, paymentMode: PaymentMode.Cash, paymentDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()}],
      totalBillAmount: 250,
      labWorkItems: [],
      status: VisitStatus.Completed,
      followUpRequired: true,
      nextAppointmentDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      aiSuggestedActions: "Schedule 6-month recall. Monitor #15 for potential sensitivity."
    },
    {
      id: "3",
      patientName: "Alice Brown",
      patientId: "P003",
      date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
      reason: "Consultation for Crown",
      treatmentsPerformed: ["Consultation", "Impression for Crown #3"],
      clinicianNotes: "Patient needs crown on #3. Impression taken and sent to lab. Discussed material options.",
      paymentDetails: [{ id: "pd4", amountPaid: 50, paymentMode: PaymentMode.Cash, paymentDate: new Date().toISOString() }],
      totalBillAmount: 800,
      labWorkItems: [
        { id: "lw1", labName: "Dental Creations Lab", itemName: "Zirconia Crown #3", sentDate: new Date().toISOString(), expectedReturnDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(), status: LabWorkStatus.SentToLab, cost: 300 }
      ],
      status: VisitStatus.PendingLabWork,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: "4",
      patientName: "Bob Davis",
      patientId: "P004",
      date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      reason: "Toothache",
      treatmentsPerformed: ["Extraction #18"],
      clinicianNotes: "Patient requested extraction. Procedure uneventful. Post-op care discussed.",
      paymentDetails: [],
      totalBillAmount: 200,
      labWorkItems: [],
      status: VisitStatus.AwaitingPayment,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
     {
      id: "5",
      patientName: "Charlie Green",
      patientId: "P005",
      date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
      reason: "Regular Checkup",
      treatmentsPerformed: ["Scaling and Polishing"],
      clinicianNotes: "No major issues, advised on better brushing technique. Slight gingivitis localized to lower anteriors.",
      paymentDetails: [{ id: "pd5", amountPaid: 120, paymentMode: PaymentMode.Card, paymentDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString() }],
      totalBillAmount: 120,
      labWorkItems: [],
      status: VisitStatus.Completed,
      followUpRequired: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: "6",
      patientName: "Diana White",
      patientId: "P006",
      date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      reason: "Emergency - Chipped Tooth",
      treatmentsPerformed: ["Temporary Filling"],
      clinicianNotes: "Patient fell, chipped UL1. Temporary filling placed. Needs permanent restoration. Explained options: composite bonding or veneer.",
      paymentDetails: [{ id: "pd6", amountPaid: 75, paymentMode: PaymentMode.Cash, paymentDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString() }],
      totalBillAmount: 75, // This might be only for temp filling
      labWorkItems: [],
      status: VisitStatus.FollowUpNeeded,
      followUpRequired: true,
      nextAppointmentDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ]);

  const handleAddVisit = () => {
    setEditingVisit(null);
    setIsAddEditVisitDialogOpen(true);
  };

  const handleEditVisit = (visit: PatientVisit) => {
    setEditingVisit(visit);
    setIsAddEditVisitDialogOpen(true);
  };

  const handleDeleteVisit = (visitId: string) => {
    if (window.confirm("Are you sure you want to delete this visit?")) {
      setVisits(prev => prev.filter(v => v.id !== visitId));
      toast({ title: "Visit Deleted", description: `Visit ID ${visitId} has been removed.`});
    }
  };

  const handleSaveVisit = async (visitData: PatientVisit) => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500));
    if (editingVisit) {
      setVisits(prev => prev.map(v => (v.id === visitData.id ? { ...visitData, updatedAt: new Date().toISOString() } : v)));
      toast({ title: "Visit Updated", description: `Visit for ${visitData.patientName} has been updated.`});
    } else {
      const newVisitWithId: PatientVisit = {
        ...visitData,
        id: String(Date.now()),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        paymentDetails: visitData.paymentDetails || [],
        labWorkItems: visitData.labWorkItems || [],
      };
      setVisits(prev => [newVisitWithId, ...prev]);
      toast({ title: "Visit Added", description: `New visit for ${visitData.patientName} has been added.`});
    }
    setEditingVisit(null);
    setIsAddEditVisitDialogOpen(false);
  };

  const handleSort = (key: keyof PatientVisit | 'paymentStatus' | 'labWorkSummary') => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
    setCurrentPage(1);
  };

  const handleViewChange = (value: string) => {
    setActiveView(value as ActiveView);
    setCurrentPage(1); 
    setSearchTerm(''); // Reset search on view change for clarity
  };

  const filteredAndSortedVisits = useMemo(() => {
    let processedVisits = [...visits];

    switch (activeView) {
      case 'pendingCases':
        processedVisits = processedVisits.filter(
          visit => visit.status !== VisitStatus.Completed && visit.status !== VisitStatus.Cancelled
        );
        break;
      case 'followUp':
        processedVisits = processedVisits.filter(visit => visit.followUpRequired && visit.status !== VisitStatus.Completed && visit.status !== VisitStatus.Cancelled);
        break;
      case 'pendingLabWork':
        processedVisits = processedVisits.filter(visit =>
          visit.labWorkItems &&
          visit.labWorkItems.length > 0 &&
          visit.labWorkItems.some(item => item.status === LabWorkStatus.SentToLab || item.status === LabWorkStatus.Pending)
        );
        break;
      case 'all':
      default:
        // No additional view-specific filtering
        break;
    }

    if (searchTerm) {
      processedVisits = processedVisits.filter(visit =>
        visit.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (visit.patientId && visit.patientId.toLowerCase().includes(searchTerm.toLowerCase())) ||
        visit.reason.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (sortConfig !== null) {
      processedVisits.sort((a, b) => {
        let aValue: any;
        let bValue: any;

        if (sortConfig.key === 'paymentStatus') {
          aValue = getPaymentStatus(a.totalBillAmount, a.paymentDetails);
          bValue = getPaymentStatus(b.totalBillAmount, b.paymentDetails);
        } else if (sortConfig.key === 'labWorkSummary') {
          aValue = getLabWorkSummary(a.labWorkItems);
          bValue = getLabWorkSummary(b.labWorkItems);
        } else {
          aValue = a[sortConfig.key as keyof PatientVisit];
          bValue = b[sortConfig.key as keyof PatientVisit];
        }

        if (sortConfig.key === 'date' || sortConfig.key === 'nextAppointmentDate') {
            aValue = aValue ? new Date(aValue).getTime() : 0;
            bValue = bValue ? new Date(bValue).getTime() : 0;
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
    return processedVisits;
  }, [visits, searchTerm, sortConfig, activeView]);

  const totalPages = Math.ceil(filteredAndSortedVisits.length / ITEMS_PER_PAGE);
  const paginatedVisits = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    return filteredAndSortedVisits.slice(startIndex, endIndex);
  }, [filteredAndSortedVisits, currentPage]);


  const canAddVisit = user && [UserRole.Admin, UserRole.Dentist, UserRole.Receptionist].includes(user.role);

  if (!mounted) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Patient Visits</h1>
            <CardDescription className="text-muted-foreground mt-1">Manage and track all patient interactions and records.</CardDescription>
          </div>
          {canAddVisit && <Skeleton className="h-10 w-36 rounded-md" />}
        </div>
        <Card className="shadow-lg animate-pulse border">
            <CardHeader className="border-b px-4 py-3 md:px-6 md:py-4">
                <Skeleton className="h-10 w-full rounded-md mb-4" /> {/* TabsList placeholder */}
                <div className="flex items-center gap-2">
                    <Search className="h-5 w-5 text-muted-foreground" />
                    <Skeleton className="h-9 w-full max-w-sm rounded-md" /> {/* Search input placeholder */}
                </div>
            </CardHeader>
            <CardContent className="p-0">
                <div className="space-y-2 p-4">
                    <div className="hidden md:flex justify-between py-2 border-b">
                        {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-6 flex-1 mx-1" />)}
                        <Skeleton className="h-6 w-[80px] mx-1" />
                    </div>
                    {[...Array(ITEMS_PER_PAGE)].map((_, i) => (
                        <div key={i} className="flex items-center space-x-2 md:space-x-4 p-2 md:p-4 border-b">
                            <Skeleton className="h-4 flex-1" /> {/* Removed image skeleton */}
                            <Skeleton className="h-4 flex-1 hidden sm:table-cell" />
                            <Skeleton className="h-4 flex-1 hidden md:table-cell" />
                            <Skeleton className="h-4 flex-1 hidden md:table-cell" />
                            <Skeleton className="h-4 flex-1" />
                            <Skeleton className="h-4 flex-1 hidden lg:table-cell" />
                            <div className="flex gap-1 w-[80px] justify-end">
                                <Skeleton className="h-8 w-8 rounded-md" />
                                <Skeleton className="h-8 w-8 rounded-md" />
                            </div>
                        </div>
                    ))}
                </div>
            </CardContent>
            <CardFooterComponent className="border-t px-4 py-3 md:px-6 md:py-4">
                <div className="flex items-center justify-between w-full">
                    <Skeleton className="h-4 w-1/4" />
                    <div className="flex gap-2">
                        <Skeleton className="h-9 w-20 rounded-md" />
                        <Skeleton className="h-9 w-20 rounded-md" />
                    </div>
                </div>
            </CardFooterComponent>
        </Card>
      </div>
    );
  }

  return (
    <TooltipProvider>
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
            <h1 className="text-3xl font-bold tracking-tight">Patient Visits</h1>
            <CardDescription className="text-muted-foreground mt-1">Manage and track all patient interactions and records.</CardDescription>
        </div>
        {canAddVisit && (
          <Button onClick={handleAddVisit} className="w-full md:w-auto">
            <PlusCircle className="mr-2 h-4 w-4" /> Add New Visit
          </Button>
        )}
      </div>

      <Card className="shadow-lg border">
        <CardHeader className="border-b px-4 py-3 md:px-6 md:py-4">
          <Tabs value={activeView} onValueChange={handleViewChange}>
            <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 mb-4">
              <TabsTrigger value="all" className="gap-1 text-xs sm:text-sm">
                <ListFilter className="h-3.5 w-3.5" /> All Visits
              </TabsTrigger>
              <TabsTrigger value="pendingCases" className="gap-1 text-xs sm:text-sm">
                <AlertTriangle className="h-3.5 w-3.5" /> Pending Cases
              </TabsTrigger>
              <TabsTrigger value="followUp" className="gap-1 text-xs sm:text-sm">
                <CalendarClock className="h-3.5 w-3.5" /> Follow-up
              </TabsTrigger>
              <TabsTrigger value="pendingLabWork" className="gap-1 text-xs sm:text-sm">
                <FlaskConical className="h-3.5 w-3.5" /> Pending Lab
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <div className="flex items-center gap-2">
            <Search className="h-5 w-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search by patient name, ID, or reason..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              className="max-w-sm h-9"
            />
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {paginatedVisits.length > 0 ? (
            <PatientVisitsTable
              visits={paginatedVisits}
              onEdit={handleEditVisit}
              onDelete={handleDeleteVisit}
              currentUserRole={user?.role}
              sortConfig={sortConfig}
              onSort={handleSort}
            />
          ) : (
            <div className="text-center p-8 min-h-[200px] flex flex-col items-center justify-center border-t">
              <Users className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <CardTitle className="text-xl mb-2">No Patient Visits Found</CardTitle>
              <CardDescription className="text-muted-foreground mb-4">
                {searchTerm || activeView !== 'all' ? "No visits match your current filters." : "No patient visits have been recorded yet."}
              </CardDescription>
              {canAddVisit && !searchTerm && activeView === 'all' && (
                <Button onClick={handleAddVisit}>
                  <PlusCircle className="mr-2 h-4 w-4" /> Add First Visit
                </Button>
              )}
            </div>
          )}
        </CardContent>

        {paginatedVisits.length > 0 && totalPages > 1 && (
          <CardFooterComponent className="border-t px-4 py-3 md:px-6 md:py-4">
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
                Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1} to {Math.min(currentPage * ITEMS_PER_PAGE, filteredAndSortedVisits.length)} of {filteredAndSortedVisits.length} visits.
             </p>
          </CardFooterComponent>
        )}
      </Card>

      <Dialog open={isAddEditVisitDialogOpen} onOpenChange={(isOpen) => {
        if (!isAddEditVisitDialogOpen && isOpen) {
          // Dialog is opening
        } else if (isAddEditVisitDialogOpen && !isOpen) {
          // Dialog is closing
          setEditingVisit(null);
        }
         setIsAddEditVisitDialogOpen(isOpen);
      }}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader className="p-6 pb-0">
            <DialogTitle>{editingVisit ? "Edit Patient Visit" : "Add New Patient Visit"}</DialogTitle>
            <DialogDescriptionComponent className="pt-1">
              {editingVisit ? "Update the details for this patient visit." : "Enter the details for the new patient visit."}
            </DialogDescriptionComponent>
          </DialogHeader>
          <AddEditVisitForm
            visit={editingVisit}
            onSave={handleSaveVisit}
            onCancel={() => {
              setIsAddEditVisitDialogOpen(false);
              setEditingVisit(null);
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
    </TooltipProvider>
  );
}
