
'use client';

import { useState, useEffect, useMemo } from 'react';
import { Card, CardTitle, CardHeader, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PlusCircle, Users, ArrowUpDown, Search, ListFilter, AlertTriangle, CalendarCheck2, FlaskConical, Edit, Trash2 } from "lucide-react";
import type { PatientVisit, PaymentDetail, LabWorkItem } from "@/types";
import { VisitStatus, PaymentMode, LabWorkStatus, UserRole } from "@/types";
import AddEditVisitForm from "@/components/patients/AddEditVisitForm";
import PatientVisitsTable from "@/components/patients/PatientVisitsTable";
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/context/AuthContext';
import { Skeleton } from '@/components/ui/skeleton';

export const calculateTotalPaid = (payments: PaymentDetail[] | undefined): number => {
  if (!payments) return 0;
  return payments.reduce((sum, payment) => sum + payment.amountPaid, 0);
};

export const getPaymentStatus = (totalBill: number, payments: PaymentDetail[] | undefined): string => {
  const totalPaid = calculateTotalPaid(payments);
  if (totalBill === 0 && totalPaid === 0) return "N/A"; 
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
    },
    {
      id: "3",
      patientName: "Alice Brown",
      patientId: "P003",
      date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), 
      reason: "Consultation for Crown",
      treatmentsPerformed: ["Consultation", "Impression for Crown #3"],
      clinicianNotes: "Patient needs crown on #3. Impression taken and sent to lab.",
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
      clinicianNotes: "Patient requested extraction. Procedure uneventful.",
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
      clinicianNotes: "No major issues, advised on better brushing technique.",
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
      clinicianNotes: "Patient fell, chipped UL1. Temporary filling placed. Needs permanent restoration.",
      paymentDetails: [{ id: "pd6", amountPaid: 75, paymentMode: PaymentMode.Cash, paymentDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString() }],
      totalBillAmount: 75,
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
  
  const handleSaveVisit = (visitData: PatientVisit) => {
    // Simulate async operation for spinner
    return new Promise<void>((resolve) => {
      setTimeout(() => {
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
        resolve();
      }, 500);
    });
  };

  const handleSort = (key: keyof PatientVisit | 'paymentStatus' | 'labWorkSummary') => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
    setCurrentPage(1); 
  };

  const handleViewChange = (view: ActiveView) => {
    setActiveView(view);
    setCurrentPage(1); 
    setSearchTerm(''); 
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
        processedVisits = processedVisits.filter(visit => visit.followUpRequired);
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
        <div className="flex items-center justify-between animate-pulse">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          <div className="h-10 bg-primary rounded w-36"></div>
        </div>
        <div className="h-10 bg-muted rounded w-full animate-pulse mb-4"></div> {/* Placeholder for Tabs */}
        <div className="h-10 bg-muted rounded w-full md:w-1/3 animate-pulse mb-4"></div> {/* Placeholder for Search */}
        
        {/* Skeleton Table */}
        <div className="space-y-2 animate-pulse">
            <div className="flex justify-between py-2">
                <Skeleton className="h-6 w-1/4" />
                <Skeleton className="h-6 w-1/4" />
                <Skeleton className="h-6 w-1/4" />
                <Skeleton className="h-6 w-1/5" />
            </div>
            {[...Array(ITEMS_PER_PAGE)].map((_, i) => (
                <div key={i} className="flex items-center space-x-4 p-4 border-b">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="space-y-2 flex-1">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-3 w-1/2" />
                    </div>
                    <Skeleton className="h-4 w-1/4" />
                    <Skeleton className="h-4 w-1/4" />
                    <Skeleton className="h-4 w-1/5" />
                </div>
            ))}
        </div>
         <div className="flex items-center justify-between mt-4 animate-pulse">
            <Skeleton className="h-4 w-1/4" />
            <div className="flex gap-2">
                <Skeleton className="h-9 w-20" />
                <Skeleton className="h-9 w-20" />
            </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Patient Visits</h1>
        {canAddVisit && (
          <Button onClick={handleAddVisit} className="w-full md:w-auto">
            <PlusCircle className="mr-2 h-4 w-4" /> Add New Visit
          </Button>
        )}
      </div>

      <Tabs value={activeView} onValueChange={(value) => handleViewChange(value as ActiveView)}>
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 mb-4">
          <TabsTrigger value="all" className="gap-1">
            <ListFilter className="h-4 w-4" /> All Visits
          </TabsTrigger>
          <TabsTrigger value="pendingCases" className="gap-1">
            <AlertTriangle className="h-4 w-4" /> Pending Cases
          </TabsTrigger>
          <TabsTrigger value="followUp" className="gap-1">
            <CalendarCheck2 className="h-4 w-4" /> Follow-up
          </TabsTrigger>
          <TabsTrigger value="pendingLabWork" className="gap-1">
            <FlaskConical className="h-4 w-4" /> Pending Lab
          </TabsTrigger>
        </TabsList>

        <div className="flex items-center gap-2 mb-4">
          <Search className="h-5 w-5 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search by patient name, ID, or reason..."
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            className="max-w-sm"
          />
        </div>
      
        {/* TabsContent are just containers; the table below will render based on filteredAndSortedVisits which depends on activeView */}
        <TabsContent value="all"></TabsContent>
        <TabsContent value="pendingCases"></TabsContent>
        <TabsContent value="followUp"></TabsContent>
        <TabsContent value="pendingLabWork"></TabsContent>
      </Tabs>
      
      {paginatedVisits.length > 0 ? (
        <>
          <PatientVisitsTable 
            visits={paginatedVisits} 
            onEdit={handleEditVisit} 
            onDelete={handleDeleteVisit}
            currentUserRole={user?.role}
            sortConfig={sortConfig}
            onSort={handleSort}
          />
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4">
                <p className="text-sm text-muted-foreground">
                Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1} to {Math.min(currentPage * ITEMS_PER_PAGE, filteredAndSortedVisits.length)} of {filteredAndSortedVisits.length} visits.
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
          )}
          {totalPages > 1 && <p className="text-xs text-muted-foreground text-center mt-2">Page {currentPage} of {totalPages}</p>}
        </>
      ) : (
        <Card className="text-center p-8 shadow-md">
           <Users className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <CardTitle className="text-xl mb-2">No Patient Visits Found</CardTitle>
          <p className="text-muted-foreground mb-4">
            {searchTerm || activeView !== 'all' ? "Try adjusting your search or filter criteria, or " : "Start by "} 
            {canAddVisit ? "adding a new patient visit record." : "check back later."}
          </p>
          {canAddVisit && !searchTerm && activeView === 'all' && (
            <Button onClick={handleAddVisit}>
              <PlusCircle className="mr-2 h-4 w-4" /> Add First Visit
            </Button>
          )}
        </Card>
      )}

      <Dialog open={isAddEditVisitDialogOpen} onOpenChange={(isOpen) => {
        if (!isAddEditVisitDialogOpen) setEditingVisit(null); // Clear editingVisit only when dialog is about to close
         setIsAddEditVisitDialogOpen(isOpen);
      }}>
        <DialogContent className="sm:max-w-[600px]"> 
          <DialogHeader>
            <DialogTitle>{editingVisit ? "Edit Patient Visit" : "Add New Patient Visit"}</DialogTitle>
            <DialogDescription>
              {editingVisit ? "Update the details for this patient visit." : "Enter the details for the new patient visit."}
            </DialogDescription>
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
  );
}
