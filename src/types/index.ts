import type { LucideIcon } from 'lucide-react';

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
  FollowUpNeeded = 'Follow-up Needed',
}

export enum PaymentMode {
  Cash = 'Cash',
  Card = 'Card',
  Insurance = 'Insurance',
  Online = 'Online',
  Other = 'Other',
}

export enum LabWorkStatus {
  Pending = 'Pending',
  SentToLab = 'Sent to Lab',
  ReceivedFromLab = 'Received from Lab',
  Fitted = 'Fitted',
  Cancelled = 'Cancelled',
  NotApplicable = 'N/A',
}

export interface PaymentDetail {
  id: string;
  amountPaid: number;
  paymentMode: PaymentMode;
  transactionId?: string;
  paymentDate: string; // ISO date string
  notes?: string;
}

export interface LabWorkItem {
  id: string;
  labName: string;
  itemName: string; // e.g., "Crown for #14", "Biopsy sample"
  sentDate: string; // ISO date string
  expectedReturnDate?: string; // ISO date string
  receivedDate?: string; // ISO date string
  status: LabWorkStatus;
  notes?: string;
  cost?: number;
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
