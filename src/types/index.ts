
import type { LucideIcon } from 'lucide-react';
import type * as LucideIcons from 'lucide-react';

export enum UserRole {
  Admin = 'Admin',
  Manager = 'Manager',
  Dentist = 'Dentist',
  Receptionist = 'Receptionist',
}

export enum UserStatus {
  Active = 'Active',
  Inactive = 'Inactive',
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  status?: UserStatus;
}

export interface NavItem {
  href: string;
  label:string;
  icon: LucideIcon;
  roles: UserRole[];
  subItems?: NavItem[];
  isQuickAdd?: boolean;
}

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
  paymentDate: string;
  notes?: string;
}

export interface LabWorkItem {
  id: string;
  labName: string;
  itemName: string;
  sentDate: string;
  expectedReturnDate?: string;
  receivedDate?: string;
  status: LabWorkStatus;
  notes?: string;
  cost?: number;
}

export interface PatientVisit {
  id: string;
  patientName: string;
  patientId?: string;
  date: string;
  reason: string;
  treatmentsPerformed: string[];
  clinicianNotes?: string;
  aiRefinedNotes?: string; // Retained for clarity if old data used this
  aiSuggestedActions?: string; // New field for AI suggestions
  paymentDetails: PaymentDetail[];
  totalBillAmount: number;
  labWorkItems: LabWorkItem[];
  status: VisitStatus;
  followUpRequired?: boolean;
  nextAppointmentDate?: string;
  createdAt: string;
  updatedAt: string;
}

export type DropdownOptionDisplayItem = {
  id: string;
  name: string;
  icon?: keyof typeof LucideIcons;
  color?: string;
  badgeStyle?: 'default' | 'outline' | 'destructive' | 'secondary';
};

export enum InvoiceStatus {
  Draft = 'Draft',
  Pending = 'Pending',
  PartiallyPaid = 'Partially Paid',
  Paid = 'Paid',
  Overdue = 'Overdue',
  Cancelled = 'Cancelled',
}

export enum SupplierPaymentMode {
  BankTransfer = 'Bank Transfer',
  Cheque = 'Cheque',
  CreditCard = 'Credit Card (Clinic)',
  Cash = 'Cash',
  Other = 'Other',
}

export interface SupplierInvoicePayment {
  id: string;
  paymentDate: string;
  amountPaid: number;
  paymentMode: SupplierPaymentMode;
  referenceNumber?: string;
  notes?: string;
}

export interface SupplierInvoice {
  id: string;
  invoiceNumber: string;
  providerId: string;
  providerName?: string;
  invoiceDate: string;
  dueDate: string;
  totalAmount: number;
  itemsDescription: string;
  notes?: string;
  status: InvoiceStatus;
  payments: SupplierInvoicePayment[];
  createdAt: string;
  updatedAt: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
  maxStock: number;
  unit: string;
  lowStockThreshold: number;
  imageUrl: string;
  imageHint: string;
}

export enum InventoryOrderStatus {
  Draft = 'Draft',
  Ordered = 'Ordered',
  PartiallyReceived = 'Partially Received',
  Received = 'Received',
  Cancelled = 'Cancelled',
}

export interface InventoryOrderItem {
  id: string;
  inventoryItemId: string;
  itemName: string;
  quantityOrdered: number;
  costPerItem: number;
  quantityReceived: number;
}

export interface InventoryOrder {
  id: string;
  orderNumber: string;
  supplierId: string;
  supplierName?: string;
  orderDate: string;
  expectedDeliveryDate?: string;
  receivedDate?: string;
  status: InventoryOrderStatus;
  items: InventoryOrderItem[];
  totalCost: number;
  notes?: string;
  linkedInvoiceId?: string;
  createdAt: string;
  updatedAt: string;
}
