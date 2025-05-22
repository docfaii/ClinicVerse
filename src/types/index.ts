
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
  status?: UserStatus; // Added for Phase 4
}

export interface NavItem {
  href: string;
  label:string;
  icon: LucideIcon;
  roles: UserRole[];
  subItems?: NavItem[];
  isQuickAdd?: boolean; // To identify items for the Quick Add menu
}

// Patient Visit Management Enums and Interfaces
export enum VisitStatus {
  Scheduled = 'Scheduled',
  Completed = 'Completed',
  Cancelled = 'Cancelled',
  PendingLabWork = 'Pending Lab Work',
  AwaitingPayment = 'Awaiting Payment',
  FollowUpNeeded = 'Follow-up Needed',
}

export enum PaymentMode { // For patient payments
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
  itemName: string;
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
  patientId?: string;
  date: string; // ISO date string
  reason: string;
  treatmentsPerformed: string[];
  clinicianNotes?: string;
  aiRefinedNotes?: string;
  aiSuggestedActions?: string;
  paymentDetails: PaymentDetail[];
  totalBillAmount: number;
  labWorkItems: LabWorkItem[];
  status: VisitStatus;
  followUpRequired?: boolean;
  nextAppointmentDate?: string; // ISO date string
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
}

// For settings page dropdown customization
export type DropdownOptionDisplayItem = {
  id: string;
  name: string;
  icon?: keyof typeof LucideIcons;
  color?: string;
  badgeStyle?: 'default' | 'outline' | 'destructive' | 'secondary';
};

// Supplier Invoice Management Enums and Interfaces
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
  CreditCard = 'Credit Card (Clinic)', // Clinic's card used for payment
  Cash = 'Cash',
  Other = 'Other',
}

export interface SupplierInvoicePayment {
  id: string;
  paymentDate: string; // ISO date string
  amountPaid: number;
  paymentMode: SupplierPaymentMode;
  referenceNumber?: string;
  notes?: string;
}

export interface SupplierInvoice {
  id: string;
  invoiceNumber: string;
  providerId: string; // Links to a DropdownOptionDisplayItem id for invoiceProviders
  providerName?: string; // Denormalized for display convenience
  invoiceDate: string; // ISO date string
  dueDate: string; // ISO date string
  totalAmount: number;
  itemsDescription: string; // General description of items/services
  notes?: string;
  status: InvoiceStatus;
  payments: SupplierInvoicePayment[];
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string;
}

// Inventory Management (including Orders)
export interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
  maxStock: number;
  unit: string;
  lowStockThreshold: number;
  imageUrl: string;
  imageHint: string;
  // Potentially add: supplierId, costPrice if items are always from one supplier or have a standard cost
}

export enum InventoryOrderStatus {
  Draft = 'Draft',
  Ordered = 'Ordered',
  PartiallyReceived = 'Partially Received',
  Received = 'Received',
  Cancelled = 'Cancelled',
}

export interface InventoryOrderItem {
  id: string; // Unique ID for this line item in the order
  inventoryItemId: string; // FK to InventoryItem.id
  itemName: string; // Denormalized for display in order details
  quantityOrdered: number;
  costPerItem: number;
  quantityReceived: number; // Tracks how many have been received for this line item
}

export interface InventoryOrder {
  id: string;
  orderNumber: string; // e.g., PO-2024-001
  supplierId: string; // FK to DropdownOptionDisplayItem.id from 'invoiceProviders' category (re-using for suppliers)
  supplierName?: string; // Denormalized for display
  orderDate: string; // ISO date string
  expectedDeliveryDate?: string; // ISO date string
  receivedDate?: string; // ISO date string (for fully received orders)
  status: InventoryOrderStatus;
  items: InventoryOrderItem[];
  totalCost: number; // Calculated: sum of (quantityOrdered * costPerItem) for all items
  notes?: string;
  linkedInvoiceId?: string; // Optional FK to SupplierInvoice.id
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
}
