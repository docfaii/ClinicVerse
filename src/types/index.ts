
import type { LucideIcon } from 'lucide-react';
import type * as LucideIcons from 'lucide-react';

export enum UserRole {
  Admin = 'Admin',
  Manager = 'Manager',
  Dentist = 'Dentist',
  Receptionist = 'Receptionist',
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

export interface NavItem {
  href: string;
  label:string;
  icon: LucideIcon;
  roles: UserRole[];
  subItems?: NavItem[];
  isQuickAdd?: boolean; // To identify items for the Quick Add menu
}

// New Enums and Interfaces for Patient Visit Management

export enum VisitStatus {
  Scheduled = 'Scheduled',
  Completed = 'Completed',
  Cancelled = 'Cancelled',
  PendingLabWork = 'Pending Lab Work',
  AwaitingPayment = 'Awaiting Payment',
  FollowUpNeeded = 'Follow-up Needed', // Can be combined with nextAppointmentDate
}

export enum PaymentMode {
  Cash = 'Cash',
  Card = 'Card',
  Insurance = 'Insurance',
  Online = 'Online',
  Other = 'Other',
}

export enum LabWorkStatus {
  Pending = 'Pending', // Lab work ordered but not yet sent
  SentToLab = 'Sent to Lab',
  ReceivedFromLab = 'Received from Lab',
  Fitted = 'Fitted', // If applicable, e.g., crown, denture
  Cancelled = 'Cancelled',
  NotApplicable = 'N/A', // Default or if no lab work
}

export interface PaymentDetail {
  id: string;
  amountPaid: number;
  paymentMode: PaymentMode;
  transactionId?: string; // Optional, for card/online payments
  paymentDate: string; // ISO date string
  notes?: string;
}

export interface LabWorkItem {
  id: string;
  labName: string; // e.g., "City Dental Lab"
  itemName: string; // e.g., "Zirconia Crown #14", "Biopsy Sample Analysis"
  sentDate: string; // ISO date string
  expectedReturnDate?: string; // ISO date string
  receivedDate?: string; // ISO date string
  status: LabWorkStatus;
  notes?: string;
  cost?: number; // Cost of the lab work to the clinic
}

export interface PatientVisit {
  id: string;
  patientName: string;
  patientId?: string; // Optional: Link to a global patient record if it exists
  date: string; // ISO date string of the visit
  reason: string; // Chief complaint or reason for visit
  treatmentsPerformed: string[]; // Array of treatment names or codes
  clinicianNotes?: string; // Raw notes from the clinician
  aiRefinedNotes?: string; // Notes refined by AI
  aiSuggestedActions?: string; // Follow-up actions suggested by AI
  paymentDetails: PaymentDetail[];
  totalBillAmount: number;
  labWorkItems: LabWorkItem[];
  status: VisitStatus;
  followUpRequired?: boolean;
  nextAppointmentDate?: string; // ISO date string for next appointment if any
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
}

// For settings page dropdown customization
export type DropdownOptionDisplayItem = {
  id: string;
  name: string;
  icon?: keyof typeof LucideIcons; // Name of the lucide icon
  color?: string; // Hex color code
  badgeStyle?: 'default' | 'outline' | 'destructive' | 'secondary';
};
