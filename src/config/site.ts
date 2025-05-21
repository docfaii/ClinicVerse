
import { type NavItem, UserRole, UserStatus } from '@/types'; // Added UserStatus
import {
  LayoutDashboard,
  Users,
  CreditCard,
  Archive,
  Sparkles,
  Settings,
  BriefcaseMedical,
  FileText, // Used for Invoices
  Building, // Could be used for Suppliers/Providers if specific icon needed
} from 'lucide-react';

export const siteConfig = {
  name: 'ClinicVerse',
  description: 'Modern Clinic Management System',
};

export const navMenuItems: NavItem[] = [
  {
    href: '/dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    roles: [UserRole.Admin, UserRole.Manager, UserRole.Dentist, UserRole.Receptionist],
  },
  {
    href: '/patients',
    label: 'Patient Visits',
    icon: Users,
    roles: [UserRole.Admin, UserRole.Dentist, UserRole.Receptionist],
    isQuickAdd: true,
  },
  {
    href: '/invoices',
    label: 'Supplier Invoices',
    icon: FileText, // Using FileText for invoices
    roles: [UserRole.Admin, UserRole.Manager],
    isQuickAdd: true,
  },
  {
    href: '/expenses',
    label: 'Expenses',
    icon: CreditCard,
    roles: [UserRole.Admin, UserRole.Manager],
    isQuickAdd: true,
  },
  {
    href: '/inventory',
    label: 'Inventory',
    icon: Archive,
    roles: [UserRole.Admin, UserRole.Manager],
    isQuickAdd: true,
  },
  {
    href: '/ai-assistant',
    label: 'AI Assistant',
    icon: Sparkles,
    roles: [UserRole.Admin, UserRole.Dentist],
  },
  {
    href: '/settings',
    label: 'Settings',
    icon: Settings,
    roles: [UserRole.Admin, UserRole.Manager, UserRole.Dentist, UserRole.Receptionist],
  },
];

export const quickAddItems: NavItem[] = navMenuItems.filter(item => item.isQuickAdd);

// Example user roles and names for login simulation
export const mockUsers = {
  'admin@clinic.com': { id: '1', name: 'Dr. Admin', email: 'admin@clinic.com', role: UserRole.Admin, avatar: 'https://placehold.co/100x100', status: UserStatus.Active },
  'manager@clinic.com': { id: '2', name: 'Ms. Manager', email: 'manager@clinic.com', role: UserRole.Manager, avatar: 'https://placehold.co/100x100', status: UserStatus.Active },
  'dentist@clinic.com': { id: '3', name: 'Dr. Dentist', email: 'dentist@clinic.com', role: UserRole.Dentist, avatar: 'https://placehold.co/100x100', status: UserStatus.Active },
  'receptionist@clinic.com': { id: '4', name: 'Mr. Reception', email: 'receptionist@clinic.com', role: UserRole.Receptionist, avatar: 'https://placehold.co/100x100', status: UserStatus.Inactive },
};
