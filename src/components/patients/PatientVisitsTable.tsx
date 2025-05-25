
'use client';

import type { PatientVisit } from '@/types';
import { UserRole as AppUserRole, VisitStatus } from '@/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from '@/components/ui/badge';
import { Edit, Trash2, DollarSign, Beaker, ArrowUpDown, ArrowUp, ArrowDown, CalendarClock, AlertTriangle } from "lucide-react";
import { calculateTotalPaid, getPaymentStatus, getLabWorkSummary } from '@/app/patients/page';
import { initialDropdownCategories } from '@/app/settings/page';
import type { DropdownOptionDisplayItem } from '@/types';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";


const getVisitStatusStyles = (status: VisitStatus): DropdownOptionDisplayItem | undefined => {
    const statusCategory = initialDropdownCategories.find(cat => cat.id === 'visitStatuses');
    return statusCategory?.options.find(opt => opt.id === status);
};

interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "destructive" | "outline" | null | undefined;
}

const getStatusBadgeProps = (status: VisitStatus): { variant: BadgeProps['variant'], className: string, style?: React.CSSProperties } => {
    const styleInfo = getVisitStatusStyles(status);
    return {
        variant: styleInfo?.badgeStyle || 'outline',
        className: cn(
            'font-semibold',
            styleInfo?.color && styleInfo?.badgeStyle === 'default' ? '' : '',
            styleInfo?.color && styleInfo?.badgeStyle === 'secondary' ? '' : '',
            styleInfo?.color && styleInfo?.badgeStyle === 'destructive' ? '' : '',
            styleInfo?.color && styleInfo?.badgeStyle === 'outline' ? 'border-current' : ''
        ),
        style: {
            color: styleInfo?.color ? (styleInfo.badgeStyle === 'outline' || !styleInfo.badgeStyle ? styleInfo.color : undefined) : undefined,
            backgroundColor: styleInfo?.color && styleInfo.badgeStyle !== 'outline' ? `${styleInfo.color}20` : undefined, // Add alpha for background
            borderColor: styleInfo?.color ? styleInfo.color : undefined,
        }
    };
};

type SortConfig = {
  key: keyof PatientVisit | 'paymentStatus' | 'labWorkSummary';
  direction: 'ascending' | 'descending';
} | null;

interface PatientVisitsTableProps {
  visits: PatientVisit[];
  onEdit: (visit: PatientVisit) => void;
  onDelete: (visitId: string) => void;
  currentUserRole?: AppUserRole;
  sortConfig: SortConfig;
  onSort: (key: keyof PatientVisit | 'paymentStatus' | 'labWorkSummary') => void;
}

export default function PatientVisitsTable({ visits, onEdit, onDelete, currentUserRole, sortConfig, onSort }: PatientVisitsTableProps) {
  
  const canEditVisit = currentUserRole && [AppUserRole.Admin, AppUserRole.Dentist, AppUserRole.Receptionist].includes(currentUserRole);
  const canDeleteVisit = currentUserRole && [AppUserRole.Admin, AppUserRole.Dentist].includes(currentUserRole);

  const renderSortIcon = (columnKey: keyof PatientVisit | 'paymentStatus' | 'labWorkSummary') => {
    if (!sortConfig || sortConfig.key !== columnKey) {
      return <ArrowUpDown className="ml-1 h-3 w-3 opacity-50" />;
    }
    if (sortConfig.direction === 'ascending') {
      return <ArrowUp className="ml-1 h-3 w-3" />;
    }
    return <ArrowDown className="ml-1 h-3 w-3" />;
  };

  const createSortableHeader = (key: keyof PatientVisit | 'paymentStatus' | 'labWorkSummary', label: string, className?: string) => (
    <TableHead className={className}>
      <Button variant="ghost" onClick={() => onSort(key)} className="px-1 py-0 h-auto hover:bg-transparent font-semibold">
        {label}
        {renderSortIcon(key)}
      </Button>
    </TableHead>
  );

  return (
    <Table>
      <TableHeader>
        <TableRow>
          {createSortableHeader('patientName', 'Patient', "pl-4 md:pl-6")}
          {createSortableHeader('date', 'Date', "hidden sm:table-cell")}
          <TableHead className="hidden md:table-cell">Reason</TableHead>
          <TableHead className="hidden lg:table-cell">Treatments</TableHead>
          {createSortableHeader('status', 'Status')}
          {createSortableHeader('paymentStatus', 'Payment', "hidden md:table-cell")}
          {createSortableHeader('labWorkSummary', 'Lab Work', "hidden lg:table-cell")}
          <TableHead className="text-right pr-4 md:pr-6 w-[80px] md:w-[100px]">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {visits.map((visit) => {
          const paymentStatus = getPaymentStatus(visit.totalBillAmount, visit.paymentDetails);
          const labSummary = getLabWorkSummary(visit.labWorkItems);
          const totalPaid = calculateTotalPaid(visit.paymentDetails);
          const statusBadgeProps = getStatusBadgeProps(visit.status);

          return (
            <TableRow key={visit.id} className="hover:bg-muted/50">
              <TableCell className="pl-4 md:pl-6">
                <div className="font-medium">{visit.patientName}</div>
                {visit.patientId && <div className="text-xs text-muted-foreground">ID: {visit.patientId}</div>}
              </TableCell>
              <TableCell className="hidden sm:table-cell">{new Date(visit.date).toLocaleDateString()}</TableCell>
              <TableCell className="max-w-[150px] truncate hidden md:table-cell">{visit.reason}</TableCell>
              <TableCell className="max-w-[150px] truncate hidden lg:table-cell">{visit.treatmentsPerformed.join(', ')}</TableCell>
              <TableCell>
                <Badge variant={statusBadgeProps.variant} className={statusBadgeProps.className} style={statusBadgeProps.style}>
                  {visit.status}
                </Badge>
                 {visit.followUpRequired && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className="text-xs text-orange-500 mt-1 flex items-center gap-1 cursor-default">
                        <CalendarClock className="h-3 w-3" />
                        <span>{visit.nextAppointmentDate ? new Date(visit.nextAppointmentDate).toLocaleDateString() : 'Follow-up'}</span>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Follow-up required. Next appointment: {visit.nextAppointmentDate ? new Date(visit.nextAppointmentDate).toLocaleDateString() : 'To be scheduled'}</p>
                    </TooltipContent>
                  </Tooltip>
                )}
              </TableCell>
              <TableCell className="hidden md:table-cell">
                <div className="flex items-center">
                  <DollarSign className={cn(`mr-1 h-4 w-4`, 
                    paymentStatus === "Paid" ? "text-success" :
                    paymentStatus === "Partially Paid" ? "text-orange-500" :
                    paymentStatus === "Unpaid" ? "text-destructive" : "text-muted-foreground"
                  )} />
                  <span className={cn(`font-semibold`,
                    paymentStatus === "Paid" ? "text-success" :
                    paymentStatus === "Partially Paid" ? "text-orange-600" :
                    paymentStatus === "Unpaid" ? "text-destructive" : "text-muted-foreground"
                  )}>
                    {paymentStatus}
                  </span>
                </div>
                <div className="text-xs text-muted-foreground">
                  (${totalPaid.toFixed(2)}/{visit.totalBillAmount.toFixed(2)})
                </div>
              </TableCell>
              <TableCell className="hidden lg:table-cell">
                 <Tooltip>
                    <TooltipTrigger asChild>
                        <div className="flex items-center cursor-default">
                        <Beaker className="mr-1 h-4 w-4 text-purple-500" />
                        <span>{labSummary}</span>
                        </div>
                    </TooltipTrigger>
                     {visit.labWorkItems && visit.labWorkItems.length > 0 && (
                        <TooltipContent>
                            {visit.labWorkItems.map(lab => (
                                <p key={lab.id} className="text-xs">{lab.itemName} ({lab.labName}): {lab.status}</p>
                            ))}
                        </TooltipContent>
                     )}
                </Tooltip>
              </TableCell>
              <TableCell className="text-right space-x-0 pr-4 md:pr-6">
                {canEditVisit && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                       <Button variant="ghost" size="icon" onClick={() => onEdit(visit)} className="h-8 w-8 hover:bg-accent">
                        <Edit className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent><p>Edit Visit</p></TooltipContent>
                  </Tooltip>
                )}
                {canDeleteVisit && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant="ghost" size="icon" onClick={() => onDelete(visit.id)} className="text-destructive hover:text-destructive hover:bg-destructive/10 h-8 w-8">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent><p>Delete Visit</p></TooltipContent>
                  </Tooltip>
                )}
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
