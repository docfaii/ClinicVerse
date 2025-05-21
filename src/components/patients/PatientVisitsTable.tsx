
'use client';

import type { PatientVisit, UserRole as AppUserRole } from '@/types'; // Renamed UserRole to AppUserRole to avoid conflict
import { VisitStatus } from '@/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from '@/components/ui/badge';
import { Edit, Trash2, DollarSign, Beaker } from "lucide-react";
import Image from 'next/image';
import { calculateTotalPaid, getPaymentStatus, getLabWorkSummary } from '@/app/patients/page';

interface PatientVisitsTableProps {
  visits: PatientVisit[];
  onEdit: (visit: PatientVisit) => void;
  onDelete: (visitId: string) => void;
  currentUserRole?: AppUserRole; // Added currentUserRole
}

export default function PatientVisitsTable({ visits, onEdit, onDelete, currentUserRole }: PatientVisitsTableProps) {
  
  const canEditVisit = currentUserRole && [AppUserRole.Admin, AppUserRole.Dentist, AppUserRole.Receptionist].includes(currentUserRole);
  const canDeleteVisit = currentUserRole && [AppUserRole.Admin, AppUserRole.Dentist].includes(currentUserRole);

  return (
    <Table className="bg-card shadow-lg rounded-lg">
      <TableHeader>
        <TableRow>
          <TableHead className="w-[80px]">Image</TableHead>
          <TableHead>Patient</TableHead>
          <TableHead>Date</TableHead>
          <TableHead>Reason</TableHead>
          <TableHead>Treatments</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Payment</TableHead>
          <TableHead>Lab Work</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {visits.map((visit) => {
          const paymentStatus = getPaymentStatus(visit.totalBillAmount, visit.paymentDetails);
          const labSummary = getLabWorkSummary(visit.labWorkItems);
          const totalPaid = calculateTotalPaid(visit.paymentDetails);

          return (
            <TableRow key={visit.id} className="hover:bg-muted/50">
              <TableCell>
                <Image
                  src={`https://placehold.co/60x60?text=${encodeURIComponent(visit.patientName.substring(0,2))}`}
                  alt={visit.patientName}
                  width={40}
                  height={40}
                  className="rounded-full object-cover"
                  data-ai-hint="patient avatar"
                />
              </TableCell>
              <TableCell>
                <div className="font-medium">{visit.patientName}</div>
                {visit.patientId && <div className="text-xs text-muted-foreground">ID: {visit.patientId}</div>}
              </TableCell>
              <TableCell>{new Date(visit.date).toLocaleDateString()}</TableCell>
              <TableCell className="max-w-[200px] truncate">{visit.reason}</TableCell>
              <TableCell className="max-w-[200px] truncate">{visit.treatmentsPerformed.join(', ')}</TableCell>
              <TableCell>
                <Badge
                  variant={
                    visit.status === VisitStatus.Completed ? 'default' :
                    visit.status === VisitStatus.PendingLabWork ? 'secondary' :
                    visit.status === VisitStatus.Scheduled ? 'outline' :
                    'destructive'
                  }
                  className={`
                    ${visit.status === VisitStatus.Completed ? 'bg-green-500/20 text-green-700 border-green-500' : ''}
                    ${visit.status === VisitStatus.PendingLabWork ? 'bg-yellow-500/20 text-yellow-700 border-yellow-500' : ''}
                    ${visit.status === VisitStatus.Scheduled ? 'bg-blue-500/20 text-blue-700 border-blue-500' : ''}
                    ${visit.status === VisitStatus.Cancelled ? 'bg-red-500/20 text-red-700 border-red-500' : ''}
                    ${visit.status === VisitStatus.AwaitingPayment ? 'bg-orange-500/20 text-orange-700 border-orange-500' : ''}
                  `}
                >
                  {visit.status}
                </Badge>
                 {visit.followUpRequired && (
                  <div className="text-xs text-orange-600 mt-1">Follow-up: {visit.nextAppointmentDate ? new Date(visit.nextAppointmentDate).toLocaleDateString() : 'Needed'}</div>
                )}
              </TableCell>
              <TableCell>
                <div className="flex items-center">
                  <DollarSign className={`mr-1 h-4 w-4 
                    ${paymentStatus === "Paid" ? "text-green-500" :
                    paymentStatus === "Partially Paid" ? "text-orange-500" :
                    paymentStatus === "Unpaid" ? "text-red-500" : "text-muted-foreground"
                  }`} />
                  <span className={`font-semibold ${
                    paymentStatus === "Paid" ? "text-green-600" :
                    paymentStatus === "Partially Paid" ? "text-orange-600" :
                    paymentStatus === "Unpaid" ? "text-red-600" : "text-muted-foreground"
                  }`}>
                    {paymentStatus}
                  </span>
                </div>
                <div className="text-xs text-muted-foreground">
                  (${totalPaid.toFixed(2)}/${visit.totalBillAmount.toFixed(2)})
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center">
                  <Beaker className="mr-1 h-4 w-4 text-purple-500" />
                  <span>{labSummary}</span>
                </div>
              </TableCell>
              <TableCell className="text-right">
                {canEditVisit && (
                  <Button variant="ghost" size="icon" onClick={() => onEdit(visit)} className="hover:bg-accent">
                    <Edit className="h-4 w-4" />
                    <span className="sr-only">Edit</span>
                  </Button>
                )}
                {canDeleteVisit && (
                  <Button variant="ghost" size="icon" onClick={() => onDelete(visit.id)} className="text-destructive hover:text-destructive hover:bg-destructive/10">
                    <Trash2 className="h-4 w-4" />
                    <span className="sr-only">Delete</span>
                  </Button>
                )}
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
