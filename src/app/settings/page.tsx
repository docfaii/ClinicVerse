
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription as DialogDescriptionComponent, DialogFooter as DialogFooterComponent } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DollarSign, Palette, ListChecks, UserCog, Bell, Trash2, PlusCircle, Tag, PaletteIcon, SmilePlus, CreditCard as CreditCardIcon, Stethoscope, Briefcase, FileText, BuildingIcon, Edit, UserPlus, Users, Loader2 } from "lucide-react";
import { useState, useEffect } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { SketchPicker, type ColorResult } from 'react-color';
import { ScrollArea } from "@/components/ui/scroll-area";
import * as LucideIcons from 'lucide-react';
import type { DropdownOptionDisplayItem, User, VisitStatus as VisitStatusEnum, InvoiceStatus as InvoiceStatusEnum, InventoryOrderStatus as InventoryOrderStatusEnum } from '@/types';
import { UserRole, UserStatus, VisitStatus, InvoiceStatus, InventoryOrderStatus } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { mockUsers as initialMockUsers } from '@/config/site';
import { useToast } from "@/hooks/use-toast";
import { useForm, Controller, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";


type DropdownCategory = {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  options: DropdownOptionDisplayItem[];
  newItemPlaceholder: string;
};

export const initialDropdownCategories: DropdownCategory[] = [
  {
    id: 'visitTypes',
    title: 'Visit Types',
    description: 'Manage types of patient visits (e.g., Check-up, Filling).',
    icon: Tag,
    options: [
      { id: 'vt1', name: 'Check-up', icon: 'ClipboardCheck', color: '#3498db', badgeStyle: 'default' },
      { id: 'vt2', name: 'Consultation', icon: 'MessageSquare', color: '#2ecc71', badgeStyle: 'secondary' },
      { id: 'vt3', name: 'Emergency', icon: 'AlertTriangle', color: '#e74c3c', badgeStyle: 'destructive' },
    ],
    newItemPlaceholder: 'New visit type',
  },
  {
    id: 'visitStatuses',
    title: 'Visit Statuses',
    description: 'Customize appearance of patient visit statuses.',
    icon: ListChecks,
    options: [
      { id: VisitStatus.Scheduled, name: 'Scheduled', icon: 'CalendarDays', color: 'hsl(var(--primary))', badgeStyle: 'outline' },
      { id: VisitStatus.Completed, name: 'Completed', icon: 'CheckCircle2', color: 'hsl(var(--success))', badgeStyle: 'default' },
      { id: VisitStatus.Cancelled, name: 'Cancelled', icon: 'XCircle', color: 'hsl(var(--destructive))', badgeStyle: 'destructive' },
      { id: VisitStatus.PendingLabWork, name: 'Pending Lab Work', icon: 'FlaskConical', color: 'hsl(var(--warning))', badgeStyle: 'secondary' },
      { id: VisitStatus.AwaitingPayment, name: 'Awaiting Payment', icon: 'Hourglass', color: 'hsl(var(--secondary-accent))', badgeStyle: 'outline' },
      { id: VisitStatus.FollowUpNeeded, name: 'Follow-up Needed', icon: 'Repeat', color: '#9b59b6', badgeStyle: 'secondary' },
    ],
    newItemPlaceholder: 'New visit status type',
  },
  {
    id: 'expenseCategories',
    title: 'Expense Categories',
    description: 'Define categories for expenses (e.g., Supplies, Utilities).',
    icon: CreditCardIcon,
    options: [
      { id: 'ec1', name: 'Medical Supplies', icon: 'ShoppingBag', color: '#f39c12' },
      { id: 'ec2', name: 'Office Utilities', icon: 'Lightbulb' },
      { id: 'ec3', name: 'Marketing', icon: 'Megaphone', color: '#9b59b6' },
    ],
    newItemPlaceholder: 'New expense category',
  },
  {
    id: 'treatmentTypes',
    title: 'Treatment Types',
    description: 'List specific treatments offered (e.g., Prophylaxis, Root Canal).',
    icon: Stethoscope,
    options: [
        { id: 'tt1', name: 'Prophylaxis (Cleaning)', icon: 'Sparkles', color: '#1abc9c' },
        { id: 'tt2', name: 'Composite Filling', icon: 'Layers', color: '#34495e' },
        { id: 'tt3', name: 'Root Canal Therapy', icon: 'GitBranch', color: '#e67e22' },
    ],
    newItemPlaceholder: 'New treatment type',
  },
  {
    id: 'paymentModes',
    title: 'Payment Modes (Patient)',
    description: 'Define accepted patient payment methods (e.g., Cash, Card, Insurance).',
    icon: DollarSign,
    options: [
        { id: 'pm1', name: 'Cash', icon: 'Landmark', color: '#27ae60' },
        { id: 'pm2', name: 'Credit Card', icon: 'CreditCard', color: '#2980b9' },
        { id: 'pm3', name: 'Insurance', icon: 'ShieldCheck', color: '#8e44ad' },
    ],
    newItemPlaceholder: 'New payment mode',
  },
  {
    id: 'labNames',
    title: 'Lab Names',
    description: 'Manage list of dental/medical labs used.',
    icon: Briefcase,
    options: [
        { id: 'lab1', name: 'City Dental Lab', icon: 'Building', color: '#7f8c8d' },
        { id: 'lab2', name: 'Precision Diagnostics', icon: 'FlaskConical', color: '#34495e' },
    ],
    newItemPlaceholder: 'New lab name',
  },
  {
    id: 'invoiceProviders',
    title: 'Invoice Providers / Suppliers',
    description: 'Manage list of suppliers or service providers for clinic invoices.',
    icon: BuildingIcon,
    options: [
        { id: 'prov1', name: 'Dental Supply Co.', icon: 'Truck', color: '#d35400' },
        { id: 'prov2', name: 'General Utilities Inc.', icon: 'Plug', color: '#c0392b' },
        { id: 'prov3', name: 'Marketing Solutions Ltd.', icon: 'Lightbulb', color: '#16a085' },
    ],
    newItemPlaceholder: 'New provider/supplier name',
  },
  {
    id: 'invoiceStatuses',
    title: 'Invoice Statuses',
    description: 'Customize appearance of supplier invoice statuses.',
    icon: FileText,
    options: [
      { id: InvoiceStatus.Draft, name: 'Draft', icon: 'FilePenLine', color: '#7f8c8d', badgeStyle: 'outline' },
      { id: InvoiceStatus.Pending, name: 'Pending', icon: 'FileClock', color: 'hsl(var(--primary))', badgeStyle: 'secondary' },
      { id: InvoiceStatus.PartiallyPaid, name: 'Partially Paid', icon: 'PieChart', color: 'hsl(var(--secondary-accent))', badgeStyle: 'secondary' },
      { id: InvoiceStatus.Paid, name: 'Paid', icon: 'CheckCircle', color: 'hsl(var(--success))', badgeStyle: 'default' },
      { id: InvoiceStatus.Overdue, name: 'Overdue', icon: 'CalendarX2', color: 'hsl(var(--destructive))', badgeStyle: 'destructive' },
      { id: InvoiceStatus.Cancelled, name: 'Cancelled', icon: 'FileX2', color: '#95a5a6', badgeStyle: 'outline' },
    ],
    newItemPlaceholder: 'New invoice status type',
  },
  {
    id: 'inventoryOrderStatuses',
    title: 'Inventory Order Statuses',
    description: 'Customize appearance of inventory order statuses.',
    icon: ListChecks,
    options: [
      { id: InventoryOrderStatus.Draft, name: 'Draft', icon: 'Edit3', color: '#7f8c8d', badgeStyle: 'outline' },
      { id: InventoryOrderStatus.Ordered, name: 'Ordered', icon: 'ShoppingCart', color: 'hsl(var(--primary))', badgeStyle: 'secondary' },
      { id: InventoryOrderStatus.PartiallyReceived, name: 'Partially Received', icon: 'Truck', color: 'hsl(var(--secondary-accent))', badgeStyle: 'secondary' },
      { id: InventoryOrderStatus.Received, name: 'Received', icon: 'Archive', color: 'hsl(var(--success))', badgeStyle: 'default' },
      { id: InventoryOrderStatus.Cancelled, name: 'Cancelled', icon: 'Ban', color: 'hsl(var(--destructive))', badgeStyle: 'destructive' },
    ],
    newItemPlaceholder: 'New inventory order status',
  },
];

const lucideIconNames = Object.keys(LucideIcons).filter(key => key !== 'createLucideIcon' && key !== 'LucideIcon' && key !== 'default' && key !== 'Loader2') as (keyof typeof LucideIcons)[];


const userFormSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  email: z.string().email({ message: "Invalid email address." }),
  role: z.nativeEnum(UserRole),
  status: z.nativeEnum(UserStatus).optional(),
});

type UserFormInputs = z.infer<typeof userFormSchema>;

export default function SettingsPage() {
  const { user: currentUser } = useAuth();
  const { toast } = useToast();
  const [currency, setCurrency] = useState("USD");
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [dropdownCategories, setDropdownCategories] = useState<DropdownCategory[]>(initialDropdownCategories);
  const [newOptionInputs, setNewOptionInputs] = useState<Record<string, string>>({});

  const [mounted, setMounted] = useState(false);

  const [managedUsers, setManagedUsers] = useState<User[]>([]);
  const [isInviteUserDialogOpen, setIsInviteUserDialogOpen] = useState(false);
  const [isEditUserDialogOpen, setIsEditUserDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [isUserFormSubmitting, setIsUserFormSubmitting] = useState(false);


  const { register: registerUserForm, handleSubmit: handleSubmitUserForm, control: controlUserForm, reset: resetUserForm, formState: { errors: userFormErrors } } = useForm<UserFormInputs>({
    resolver: zodResolver(userFormSchema),
  });

  useEffect(() => {
    setMounted(true);
    setManagedUsers(Object.values(initialMockUsers));
  }, []);

  useEffect(() => {
    if (editingUser) {
      resetUserForm({
        id: editingUser.id,
        name: editingUser.name,
        email: editingUser.email,
        role: editingUser.role,
        status: editingUser.status || UserStatus.Active,
      });
    } else {
      resetUserForm({ name: '', email: '', role: UserRole.Receptionist, status: UserStatus.Active });
    }
  }, [editingUser, resetUserForm]);

  const canManageGlobalSettings = currentUser && [UserRole.Admin, UserRole.Manager].includes(currentUser.role);
  const isSuperAdmin = currentUser && currentUser.role === UserRole.Admin;


  const handleNewOptionInputChange = (categoryId: string, value: string) => {
    setNewOptionInputs(prev => ({ ...prev, [categoryId]: value }));
  };

  const handleAddOption = (categoryId: string) => {
    if (!canManageGlobalSettings) return;
    const categoryIndex = dropdownCategories.findIndex(cat => cat.id === categoryId);
    if (categoryIndex === -1 || !newOptionInputs[categoryId]?.trim()) return;

    const newOptionName = newOptionInputs[categoryId].trim();
    const updatedCategories = [...dropdownCategories];
    updatedCategories[categoryIndex].options.push({
      id: `${categoryId}-${Date.now()}`,
      name: newOptionName,
    });
    setDropdownCategories(updatedCategories);
    setNewOptionInputs(prev => ({ ...prev, [categoryId]: '' }));
  };

  const handleDeleteOption = (categoryId: string, optionId: string) => {
    if (!canManageGlobalSettings) return;
    const categoryIndex = dropdownCategories.findIndex(cat => cat.id === categoryId);
    if (categoryIndex === -1) return;

    const updatedCategories = [...dropdownCategories];
    updatedCategories[categoryIndex].options = updatedCategories[categoryIndex].options.filter(opt => opt.id !== optionId);
    setDropdownCategories(updatedCategories);
  };

  const handleOptionChange = (
    categoryId: string,
    optionId: string,
    field: keyof DropdownOptionDisplayItem,
    value: string | undefined | keyof typeof LucideIcons
  ) => {
    if (!canManageGlobalSettings) return;
    const categoryIndex = dropdownCategories.findIndex(cat => cat.id === categoryId);
    if (categoryIndex === -1) return;

    const updatedCategories = [...dropdownCategories];
    const optionIndex = updatedCategories[categoryIndex].options.findIndex(opt => opt.id === optionId);
    if (optionIndex === -1) return;

    (updatedCategories[categoryIndex].options[optionIndex] as any)[field] = value;
    setDropdownCategories(updatedCategories);
  };

  const handleInviteUser = () => {
    setEditingUser(null);
    resetUserForm({ name: '', email: '', role: UserRole.Receptionist, status: UserStatus.Active });
    setIsInviteUserDialogOpen(true);
  };

  const handleEditUser = (userToEdit: User) => {
    setEditingUser(userToEdit);
    setIsEditUserDialogOpen(true);
  };

  const onSaveUser: SubmitHandler<UserFormInputs> = async (data) => {
    setIsUserFormSubmitting(true);
    try {
        await new Promise(resolve => setTimeout(resolve, 500)); // Simulate API call

        if (editingUser) {
        setManagedUsers(prevUsers =>
            prevUsers.map(u => u.id === editingUser.id ? { ...u, ...data, status: data.status || UserStatus.Active } : u)
        );
        toast({ title: "User Updated", description: `${data.name}'s details have been updated.` });
        setIsEditUserDialogOpen(false);
        } else {
        const newUser: User = {
            id: `user-${Date.now()}`,
            name: data.name,
            email: data.email,
            role: data.role,
            status: data.status || UserStatus.Active,
            avatar: `https://placehold.co/100x100.png?text=${data.name.substring(0,2).toUpperCase()}`
        };
        setManagedUsers(prevUsers => [newUser, ...prevUsers]);
        toast({ title: "User Invited", description: `${data.name} has been added.` });
        setIsInviteUserDialogOpen(false);
        }
        setEditingUser(null);
    } catch (error) {
        toast({ title: "Error", description: "Failed to save user.", variant: "destructive"});
    } finally {
        setIsUserFormSubmitting(false);
    }
  };

  const toggleUserStatus = (userId: string) => {
    setManagedUsers(prevUsers =>
      prevUsers.map(u =>
        u.id === userId
          ? { ...u, status: u.status === UserStatus.Active ? UserStatus.Inactive : UserStatus.Active }
          : u
      )
    );
    toast({ title: "User Status Updated" });
  };


  const renderLucideIcon = (iconName: keyof typeof LucideIcons | undefined, props?: LucideIcons.LucideProps) => {
    if (!iconName) return <SmilePlus className="h-4 w-4 text-muted-foreground" {...props} />;
    const IconComponent = LucideIcons[iconName] as React.ElementType;
    if (!IconComponent) return <SmilePlus className="h-4 w-4 text-muted-foreground" {...props} />;
    return <IconComponent className="h-4 w-4" {...props} />;
  };


  if (!mounted) {
    return (
      <ScrollArea className="h-[calc(100vh-var(--header-height,4rem))]">
        <div className="space-y-8 max-w-4xl mx-auto p-4 md:p-6">
          <div className="animate-pulse">
            <Skeleton className="h-8 w-1/3 mb-2 rounded-md" />
            <Skeleton className="h-4 w-1/2 rounded-md" />
          </div>
          {[1,2,3,4].map(i => (
              <Card key={i} className="shadow-lg animate-pulse">
                  <CardHeader>
                    <Skeleton className="h-6 w-1/4 mb-2 rounded-md" />
                    <Skeleton className="h-4 w-1/2 rounded-md" />
                  </CardHeader>
                  <CardContent className="space-y-4 pt-4">
                      <Skeleton className="h-10 rounded-md" />
                      <Skeleton className="h-10 rounded-md" />
                  </CardContent>
              </Card>
          ))}
        </div>
      </ScrollArea>
    );
  }

  return (
    <>
      <ScrollArea className="h-[calc(100vh-var(--header-height,4rem))]">
      <div className="space-y-8 max-w-4xl mx-auto p-4 md:p-6">
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground">Manage your clinic's preferences and configurations.</p>
        </div>

        <Card className="shadow-lg border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl"><UserCog /> Account Settings</CardTitle>
            <CardDescription>Update your personal information and account preferences.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pt-4">
            <div>
              <Label htmlFor="profileName">Full Name</Label>
              <Input id="profileName" defaultValue={currentUser?.name || "User"} />
            </div>
            <div>
              <Label htmlFor="profileEmail">Email Address</Label>
              <Input id="profileEmail" type="email" defaultValue={currentUser?.email || ""} readOnly />
            </div>
            <Button>Update Profile</Button>
          </CardContent>
        </Card>

        {isSuperAdmin && (
          <Card className="shadow-lg border">
            <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
              <div>
                <CardTitle className="flex items-center gap-2 text-xl"><Users /> User Management</CardTitle>
                <CardDescription>Manage users, roles, and statuses within your clinic.</CardDescription>
              </div>
              <Button onClick={handleInviteUser} size="sm" disabled={!canManageGlobalSettings} className="w-full sm:w-auto mt-2 sm:mt-0">
                <UserPlus className="mr-2 h-4 w-4" /> Invite New User
              </Button>
            </CardHeader>
            <CardContent className="pt-4">
              {managedUsers.length > 0 ? (
                <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="min-w-[150px]">Name</TableHead>
                      <TableHead className="hidden sm:table-cell min-w-[200px]">Email</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right w-[100px]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {managedUsers.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell className="font-medium">{user.name}</TableCell>
                        <TableCell className="hidden sm:table-cell">{user.email}</TableCell>
                        <TableCell>{user.role}</TableCell>
                        <TableCell>
                          <Badge variant={user.status === UserStatus.Active ? "default" : "outline"}
                                 className={user.status === UserStatus.Active ? "bg-success/20 text-success-foreground border-success" : "bg-muted text-muted-foreground border-border"}>
                            {user.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right space-x-0">
                          <Button variant="ghost" size="icon" onClick={() => handleEditUser(user)} title="Edit User" disabled={!canManageGlobalSettings} className="h-8 w-8">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => toggleUserStatus(user.id)}
                            title={user.status === UserStatus.Active ? "Deactivate User" : "Activate User"}
                            className={user.status === UserStatus.Active ? "text-destructive hover:text-destructive h-8 w-8" : "text-green-600 hover:text-green-600 h-8 w-8"}
                            disabled={!canManageGlobalSettings || user.id === currentUser?.id} 
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-4">No users to display.</p>
              )}
            </CardContent>
          </Card>
        )}

        <Card className="shadow-lg border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl"><DollarSign /> Currency Settings</CardTitle>
            <CardDescription>Choose the default currency for financial transactions.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pt-4">
            <div>
              <Label htmlFor="currency">Default Currency</Label>
              <Select value={currency} onValueChange={setCurrency} disabled={!canManageGlobalSettings}>
                <SelectTrigger id="currency" className="w-[200px]">
                  <SelectValue placeholder="Select currency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="USD">USD ($)</SelectItem>
                  <SelectItem value="EUR">EUR (€)</SelectItem>
                  <SelectItem value="GBP">GBP (£)</SelectItem>
                  <SelectItem value="CAD">CAD (C$)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <p className="text-sm text-muted-foreground">Current currency: {currency}</p>
          </CardContent>
        </Card>

        <Card className="shadow-lg border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl"><Palette /> Visual Styles</CardTitle>
            <CardDescription>Customize the look and feel of the application.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pt-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="darkModeToggle">Dark Mode</Label>
               <Switch id="darkModeToggle" disabled />
               <p className="text-xs text-muted-foreground">Theme toggle coming soon.</p>
            </div>
          </CardContent>
        </Card>

        {dropdownCategories.map((category) => (
          <Card key={category.id} className="shadow-lg border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl"><category.icon /> {category.title}</CardTitle>
              <CardDescription>{category.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 pt-4">
              <ul className="space-y-4">
                {category.options.map((option) => (
                  <li key={option.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3 border rounded-md hover:bg-muted/50">
                    <div className="flex items-center gap-3 flex-grow w-full sm:w-auto">
                      <Popover>
                        <PopoverTrigger asChild disabled={!canManageGlobalSettings}>
                          <Button variant="ghost" size="sm" className="p-1 h-auto" disabled={!canManageGlobalSettings}>
                            {renderLucideIcon(option.icon, { style: { color: option.color || 'hsl(var(--foreground))' }, className:"h-5 w-5" })}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                           <Select
                              value={option.icon || ''}
                              onValueChange={(value) => handleOptionChange(category.id, option.id, 'icon', value as keyof typeof LucideIcons)}
                              disabled={!canManageGlobalSettings}
                            >
                              <SelectTrigger className="w-[200px]">
                                <SelectValue placeholder="Select icon" />
                              </SelectTrigger>
                              <SelectContent className="max-h-60">
                                <ScrollArea className="h-[200px]">
                                <SelectItem value=""><em>No Icon</em></SelectItem>
                                {lucideIconNames.map(iconName => (
                                  <SelectItem key={iconName} value={iconName}>
                                    <div className="flex items-center gap-2">
                                      {renderLucideIcon(iconName)} {iconName}
                                    </div>
                                  </SelectItem>
                                ))}
                                </ScrollArea>
                              </SelectContent>
                            </Select>
                        </PopoverContent>
                      </Popover>

                      <Input
                          value={option.name}
                          onChange={(e) => handleOptionChange(category.id, option.id, 'name', e.target.value)}
                          className="flex-grow h-9 text-sm"
                          disabled={!canManageGlobalSettings}
                      />
                    </div>
                    <div className="flex items-center gap-2 w-full sm:w-auto justify-end sm:justify-start pt-2 sm:pt-0">
                      <Popover>
                          <PopoverTrigger asChild disabled={!canManageGlobalSettings}>
                              <Button variant="outline" size="icon" className="h-9 w-9 p-0 border" style={{ backgroundColor: option.color || 'transparent' }} disabled={!canManageGlobalSettings}>
                                  <PaletteIcon className="h-4 w-4" style={{ color: option.color ? (option.color.startsWith('#') && parseInt(option.color.substring(1,3), 16) < 128 ? 'white' : 'hsl(var(--foreground))') : 'hsl(var(--foreground))'}}/>
                              </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0">
                              <SketchPicker
                                  color={option.color || '#000000'}
                                  onChangeComplete={(color: ColorResult) => handleOptionChange(category.id, option.id, 'color', color.hex)}
                              />
                          </PopoverContent>
                      </Popover>

                       <Select
                          value={option.badgeStyle || 'default'}
                          onValueChange={(value) => handleOptionChange(category.id, option.id, 'badgeStyle', value)}
                          disabled={!canManageGlobalSettings}
                        >
                          <SelectTrigger className="w-[130px] h-9 text-sm">
                            <SelectValue placeholder="Style" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="default">Default</SelectItem>
                            <SelectItem value="secondary">Secondary</SelectItem>
                            <SelectItem value="outline">Outline</SelectItem>
                            <SelectItem value="destructive">Destructive</SelectItem>
                          </SelectContent>
                        </Select>
                    
                        {canManageGlobalSettings && (
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteOption(category.id, option.id)} className="text-destructive hover:text-destructive h-9 w-9">
                            <Trash2 className="h-4 w-4" />
                        </Button>
                        )}
                    </div>
                  </li>
                ))}
              </ul>
              {canManageGlobalSettings && (
                <>
                  <Separator className="my-4" />
                  <div className="flex flex-col sm:flex-row gap-2 items-start sm:items-center">
                    <Input
                      id={`new-${category.id}`}
                      placeholder={category.newItemPlaceholder}
                      value={newOptionInputs[category.id] || ''}
                      onChange={(e) => handleNewOptionInputChange(category.id, e.target.value)}
                      className="flex-1 h-9 text-sm"
                    />
                    <Button onClick={() => handleAddOption(category.id)} size="sm" className="w-full sm:w-auto">
                      <PlusCircle className="mr-2 h-4 w-4" /> Add Option
                    </Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        ))}

        <Card className="shadow-lg border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl"><Bell /> Notifications</CardTitle>
            <CardDescription>Manage your notification preferences.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 pt-4">
             <div className="flex items-center justify-between p-3 border rounded-md">
              <Label htmlFor="emailNotifications" className="flex flex-col space-y-1 cursor-pointer">
                <span>Email Notifications</span>
                <span className="text-xs font-normal text-muted-foreground">Receive important updates via email.</span>
              </Label>
              <Switch
                id="emailNotifications"
                checked={notificationsEnabled}
                onCheckedChange={setNotificationsEnabled}
              />
            </div>
            <Separator />
            <div className="flex items-center justify-between p-3 border rounded-md">
              <Label htmlFor="lowStockAlerts" className="flex flex-col space-y-1 cursor-pointer">
                <span>Low Stock Alerts</span>
                <span className="text-xs font-normal text-muted-foreground">Get notified when inventory items are running low.</span>
              </Label>
              <Switch id="lowStockAlerts" defaultChecked />
            </div>
          </CardContent>
        </Card>
      </div>
      </ScrollArea>

      {/* Invite User Dialog */}
      <Dialog open={isInviteUserDialogOpen} onOpenChange={(isOpen) => { if (!isUserFormSubmitting) setIsInviteUserDialogOpen(isOpen); }}>
        <DialogContent className="sm:max-w-[425px] p-0">
          <DialogHeader className="p-6 pb-2">
            <DialogTitle>Invite New User</DialogTitle>
            <DialogDescriptionComponent className="pt-1">
              Enter the details for the new user. They will receive a (simulated) invitation.
            </DialogDescriptionComponent>
          </DialogHeader>
          <form onSubmit={handleSubmitUserForm(onSaveUser)} className="space-y-4 px-6 pb-6 pt-2">
            <div>
              <Label htmlFor="invite-name">Full Name</Label>
              <Input id="invite-name" {...registerUserForm("name")} />
              {userFormErrors.name && <p className="text-xs text-destructive mt-1">{userFormErrors.name.message}</p>}
            </div>
            <div>
              <Label htmlFor="invite-email">Email</Label>
              <Input id="invite-email" type="email" {...registerUserForm("email")} />
              {userFormErrors.email && <p className="text-xs text-destructive mt-1">{userFormErrors.email.message}</p>}
            </div>
            <div>
              <Label htmlFor="invite-role">Role</Label>
              <Controller
                name="role"
                control={controlUserForm}
                defaultValue={UserRole.Receptionist}
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger id="invite-role">
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.values(UserRole).map(role => (
                        <SelectItem key={role} value={role}>{role}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
               {userFormErrors.role && <p className="text-xs text-destructive mt-1">{userFormErrors.role.message}</p>}
            </div>
            <DialogFooterComponent className="pt-4 px-0 pb-0">
              <Button type="button" variant="outline" onClick={() => setIsInviteUserDialogOpen(false)} disabled={isUserFormSubmitting}>Cancel</Button>
              <Button type="submit" disabled={isUserFormSubmitting}>
                {isUserFormSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Inviting...</> : 'Invite User'}
              </Button>
            </DialogFooterComponent>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit User Dialog */}
      <Dialog open={isEditUserDialogOpen} onOpenChange={(isOpen) => { if (!isUserFormSubmitting) setIsEditUserDialogOpen(isOpen); }}>
        <DialogContent className="sm:max-w-[425px] p-0">
          <DialogHeader className="p-6 pb-2">
            <DialogTitle>Edit User: {editingUser?.name}</DialogTitle>
            <DialogDescriptionComponent className="pt-1">Update the user's role and status.</DialogDescriptionComponent>
          </DialogHeader>
          <form onSubmit={handleSubmitUserForm(onSaveUser)} className="space-y-4 px-6 pb-6 pt-2">
            <div>
              <Label htmlFor="edit-name">Full Name</Label>
              <Input id="edit-name" {...registerUserForm("name")} />
               {userFormErrors.name && <p className="text-xs text-destructive mt-1">{userFormErrors.name.message}</p>}
            </div>
            <div>
              <Label htmlFor="edit-email">Email</Label>
              <Input id="edit-email" type="email" {...registerUserForm("email")} readOnly />
              {userFormErrors.email && <p className="text-xs text-destructive mt-1">{userFormErrors.email.message}</p>}
            </div>
            <div>
              <Label htmlFor="edit-role">Role</Label>
              <Controller
                name="role"
                control={controlUserForm}
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger id="edit-role">
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.values(UserRole).map(role => (
                        <SelectItem key={role} value={role}>{role}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {userFormErrors.role && <p className="text-xs text-destructive mt-1">{userFormErrors.role.message}</p>}
            </div>
             <div>
              <Label htmlFor="edit-status">Status</Label>
              <Controller
                name="status"
                control={controlUserForm}
                defaultValue={UserStatus.Active}
                render={({ field }) => (
                  <Select onValueChange={(value) => field.onChange(value as UserStatus)} value={field.value || UserStatus.Active}>
                    <SelectTrigger id="edit-status">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.values(UserStatus).map(status => (
                        <SelectItem key={status} value={status}>{status}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {userFormErrors.status && <p className="text-xs text-destructive mt-1">{userFormErrors.status.message}</p>}
            </div>
            <DialogFooterComponent className="pt-4 px-0 pb-0">
              <Button type="button" variant="outline" onClick={() => setIsEditUserDialogOpen(false)} disabled={isUserFormSubmitting}>Cancel</Button>
              <Button type="submit" disabled={isUserFormSubmitting}>
                {isUserFormSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</> : 'Save Changes'}
              </Button>
            </DialogFooterComponent>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
