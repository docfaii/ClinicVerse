
'use client';

import { useState, useEffect } from 'react';
import { Card, CardTitle, CardHeader, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { PlusCircle, Users, Edit, Trash2, DollarSign, Beaker } from "lucide-react";
import type { PatientVisit, PaymentDetail, LabWorkItem, UserRole } from "@/types"; // Added UserRole
import { VisitStatus, PaymentMode, LabWorkStatus } from "@/types";
import AddEditVisitForm from "@/components/patients/AddEditVisitForm";
import PatientVisitsTable from "@/components/patients/PatientVisitsTable";
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/context/AuthContext'; // Added useAuth

// Helper function to calculate total paid amount
export const calculateTotalPaid = (payments: PaymentDetail[] | undefined): number => {
  if (!payments) return 0;
  return payments.reduce((sum, payment) => sum + payment.amountPaid, 0);
};

// Helper function to determine payment status
export const getPaymentStatus = (totalBill: number, payments: PaymentDetail[] | undefined): string => {
  const totalPaid = calculateTotalPaid(payments);
  if (totalBill === 0 && totalPaid === 0) return "N/A"; // If bill is 0 and nothing paid
  if (totalPaid >= totalBill) return "Paid";
  if (totalPaid > 0) return "Partially Paid";
  return "Unpaid";
};

// Helper function to get a summary of lab work statuses
export const getLabWorkSummary = (labItems: LabWorkItem[] | undefined): string => {
  if (!labItems || labItems.length === 0) return "No Lab Work";
  const pendingCount = labItems.filter(item => item.status === LabWorkStatus.SentToLab || item.status === LabWorkStatus.Pending).length;
  if (pendingCount > 0) return `${pendingCount} item(s) pending`;
  const completedCount = labItems.filter(item => item.status === LabWorkStatus.ReceivedFromLab || item.status === LabWorkStatus.Fitted).length;
  if (completedCount > 0 && completedCount === labItems.length) return "Lab Work Completed";
  return "In Progress";
};


export default function PatientsPage() {
  const [isAddEditVisitDialogOpen, setIsAddEditVisitDialogOpen] = useState(false);
  const [editingVisit, setEditingVisit] = useState<PatientVisit | null>(null);
  const { toast } = useToast();
  const [mounted, setMounted] = useState(false);
  const { user } = useAuth(); // Get current user for RBAC

  useEffect(() => setMounted(true), []);


  // Placeholder data using the new PatientVisit structure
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
      date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
      reason: "Filling for #14",
      treatmentsPerformed: ["Composite Filling (MOD) #14"],
      clinicianNotes: "Deep caries removed. Patient tolerated procedure well. Post-op instructions given.",
      paymentDetails: [{ id: "pd2", amountPaid: 200, paymentMode: PaymentMode.Insurance, paymentDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() }, {id: "pd3", amountPaid: 50, paymentMode: PaymentMode.Cash, paymentDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()}],
      totalBillAmount: 250,
      labWorkItems: [],
      status: VisitStatus.Completed,
      followUpRequired: true,
      nextAppointmentDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 1 week from now
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: "3",
      patientName: "Alice Brown",
      patientId: "P003",
      date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days from now
      reason: "Consultation for Crown",
      treatmentsPerformed: ["Consultation", "Impression for Crown #3"],
      clinicianNotes: "Patient needs crown on #3. Impression taken and sent to lab.",
      paymentDetails: [{ id: "pd4", amountPaid: 50, paymentMode: PaymentMode.Cash, paymentDate: new Date().toISOString() }],
      totalBillAmount: 800, // Crown is expensive
      labWorkItems: [
        { id: "lw1", labName: "Dental Creations Lab", itemName: "Zirconia Crown #3", sentDate: new Date().toISOString(), expectedReturnDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(), status: LabWorkStatus.SentToLab, cost: 300 }
      ],
      status: VisitStatus.PendingLabWork,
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
    // Basic confirmation dialog
    if (window.confirm("Are you sure you want to delete this visit?")) {
      setVisits(prev => prev.filter(v => v.id !== visitId));
      toast({ title: "Visit Deleted", description: `Visit ID ${visitId} has been removed.`});
    }
  };
  
  const handleSaveVisit = (visitData: PatientVisit) => {
    if (editingVisit) {
      // Update existing visit
      setVisits(prev => prev.map(v => (v.id === visitData.id ? { ...visitData, updatedAt: new Date().toISOString() } : v)));
      toast({ title: "Visit Updated", description: `Visit for ${visitData.patientName} has been updated.`});
    } else {
      // Add new visit
      const newVisitWithId: PatientVisit = {
        ...visitData,
        id: String(Date.now()), // Simple ID generation
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        paymentDetails: visitData.paymentDetails || [],
        labWorkItems: visitData.labWorkItems || [],
      };
      setVisits(prev => [newVisitWithId, ...prev]);
      toast({ title: "Visit Added", description: `New visit for ${visitData.patientName} has been added.`});
    }
    setEditingVisit(null); // Reset editing state
  };

  const canAddVisit = user && [UserRole.Admin, UserRole.Dentist, UserRole.Receptionist].includes(user.role);

  if (!mounted) {
    // Skeleton loader or simple null to avoid flicker during auth check
    return (
      <div className="space-y-6 animate-pulse">
        <div className="flex items-center justify-between">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          {canAddVisit && <div className="h-10 bg-primary rounded w-36"></div>}
        </div>
        <Card>
          <CardHeader><div className="h-6 bg-muted rounded w-1/4"></div></CardHeader>
          <CardContent><div className="h-40 bg-muted rounded"></div></CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Patient Visits</h1>
        {canAddVisit && (
          <Button onClick={handleAddVisit}>
            <PlusCircle className="mr-2 h-4 w-4" /> Add New Visit
          </Button>
        )}
      </div>
      
      {visits.length > 0 ? (
        <PatientVisitsTable 
          visits={visits} 
          onEdit={handleEditVisit} 
          onDelete={handleDeleteVisit}
          currentUserRole={user?.role}
        />
      ) : (
        <Card className="text-center p-8 shadow-md">
           <Users className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <CardTitle className="text-xl mb-2">No Patient Visits Yet</CardTitle>
          <p className="text-muted-foreground mb-4">Start by adding a new patient visit record.</p>
          {canAddVisit && (
            <Button onClick={handleAddVisit}>
              <PlusCircle className="mr-2 h-4 w-4" /> Add First Visit
            </Button>
          )}
        </Card>
      )}

      <Dialog open={isAddEditVisitDialogOpen} onOpenChange={(isOpen) => {
        setIsAddEditVisitDialogOpen(isOpen);
        if (!isOpen) setEditingVisit(null); 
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
            onSave={(data) => {
              handleSaveVisit(data);
              setIsAddEditVisitDialogOpen(false);
            }} 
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
