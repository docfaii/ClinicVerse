
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { DollarSign, Palette, ListChecks, UserCog, Bell, Trash2, PlusCircle, Tag, PaletteIcon, SmilePlus, CreditCard as CreditCardIcon, Stethoscope, Briefcase, FileText, BuildingIcon } from "lucide-react"; // Added PaletteIcon, SmilePlus
import { useState, useEffect } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { SketchPicker, type ColorResult } from 'react-color'; // Assuming react-color is installed
import { ScrollArea } from "@/components/ui/scroll-area";
import * as LucideIcons from 'lucide-react'; // Import all icons
import type { DropdownOptionDisplayItem } from '@/types';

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
    id: 'invoiceProviders', // For Supplier Invoices
    title: 'Invoice Providers / Suppliers',
    description: 'Manage list of suppliers or service providers for clinic invoices.',
    icon: BuildingIcon, 
    options: [
        { id: 'prov1', name: 'Dental Supply Co.', icon: 'Truck', color: '#d35400' },
        { id: 'prov2', name: 'General Utilities Inc.', icon: 'Plug', color: '#c0392b' },
        { id: 'prov3', name: 'Marketing Solutions Ltd.', icon: 'Lightbulb', color: '#16a085' },
    ],
    newItemPlaceholder: 'New provider/supplier name',
  }
];

// Get a list of Lucide icon names
const lucideIconNames = Object.keys(LucideIcons).filter(key => key !== 'createLucideIcon' && key !== 'LucideIcon' && key !== 'default') as (keyof typeof LucideIcons)[];


export default function SettingsPage() {
  const [currency, setCurrency] = useState("USD");
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [dropdownCategories, setDropdownCategories] = useState<DropdownCategory[]>(initialDropdownCategories);
  const [newOptionInputs, setNewOptionInputs] = useState<Record<string, string>>({});
  
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const handleNewOptionInputChange = (categoryId: string, value: string) => {
    setNewOptionInputs(prev => ({ ...prev, [categoryId]: value }));
  };

  const handleAddOption = (categoryId: string) => {
    const categoryIndex = dropdownCategories.findIndex(cat => cat.id === categoryId);
    if (categoryIndex === -1 || !newOptionInputs[categoryId]?.trim()) return;

    const newOptionName = newOptionInputs[categoryId].trim();
    const updatedCategories = [...dropdownCategories];
    updatedCategories[categoryIndex].options.push({
      id: `${categoryId}-${Date.now()}`,
      name: newOptionName,
    });
    setDropdownCategories(updatedCategories);
    setNewOptionInputs(prev => ({ ...prev, [categoryId]: '' })); // Clear input
  };

  const handleDeleteOption = (categoryId: string, optionId: string) => {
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
    const categoryIndex = dropdownCategories.findIndex(cat => cat.id === categoryId);
    if (categoryIndex === -1) return;

    const updatedCategories = [...dropdownCategories];
    const optionIndex = updatedCategories[categoryIndex].options.findIndex(opt => opt.id === optionId);
    if (optionIndex === -1) return;

    (updatedCategories[categoryIndex].options[optionIndex] as any)[field] = value;
    setDropdownCategories(updatedCategories);
  };


  const renderLucideIcon = (iconName: keyof typeof LucideIcons | undefined, props?: LucideIcons.LucideProps) => {
    if (!iconName) return <SmilePlus className="h-4 w-4 text-muted-foreground" {...props} />; // Default icon
    const IconComponent = LucideIcons[iconName] as React.ElementType;
    if (!IconComponent) return <SmilePlus className="h-4 w-4 text-muted-foreground" {...props} />; // Fallback if name is invalid
    return <IconComponent className="h-4 w-4" {...props} />;
  };


  if (!mounted) {
    return (
      <div className="space-y-8 max-w-4xl mx-auto p-4">
         {/* Skeleton for page title */}
        <div className="animate-pulse">
          <div className="h-8 bg-muted rounded w-1/3 mb-2"></div>
          <div className="h-4 bg-muted rounded w-1/2"></div>
        </div>
        {/* Skeleton for cards */}
        {[1,2,3,4].map(i => (
            <div key={i} className="shadow-lg rounded-lg p-6 bg-card animate-pulse">
                <div className="h-6 bg-muted rounded w-1/4 mb-2"></div>
                <div className="h-4 bg-muted rounded w-1/2 mb-4"></div>
                <div className="space-y-4">
                    <div className="h-10 bg-muted rounded"></div>
                    <div className="h-10 bg-muted rounded"></div>
                </div>
            </div>
        ))}
      </div>
    );
  }


  return (
    <ScrollArea className="h-[calc(100vh-var(--header-height,4rem))]">
    <div className="space-y-8 max-w-4xl mx-auto p-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">Manage your clinic's preferences and configurations.</p>
      </div>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><UserCog /> Account Settings</CardTitle>
          <CardDescription>Update your personal information and account preferences.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="profileName">Full Name</Label>
            <Input id="profileName" defaultValue="Dr. Admin" />
          </div>
          <div>
            <Label htmlFor="profileEmail">Email Address</Label>
            <Input id="profileEmail" type="email" defaultValue="admin@clinic.com" />
          </div>
          <Button>Update Profile</Button>
        </CardContent>
      </Card>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><DollarSign /> Currency Settings</CardTitle>
          <CardDescription>Choose the default currency for financial transactions.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="currency">Default Currency</Label>
            <Select value={currency} onValueChange={setCurrency}>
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
      
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Palette /> Visual Styles</CardTitle>
          <CardDescription>Customize the look and feel of the application.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="darkModeToggle">Dark Mode</Label>
             <Switch id="darkModeToggle" disabled /> 
             <p className="text-xs text-muted-foreground">Theme toggle coming soon.</p>
          </div>
        </CardContent>
      </Card>

      {dropdownCategories.map((category) => (
        <Card key={category.id} className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><category.icon /> {category.title}</CardTitle>
            <CardDescription>{category.description}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <ul className="space-y-3">
              {category.options.map((option) => (
                <li key={option.id} className="flex items-center justify-between p-3 border rounded-md hover:bg-muted/50">
                  <div className="flex items-center gap-3 flex-grow">
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="ghost" size="sm" className="p-1 h-auto">
                          {renderLucideIcon(option.icon, { style: { color: option.color || 'hsl(var(--foreground))' } })}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                         <Select
                            value={option.icon || ''} // Handle undefined value for Select
                            onValueChange={(value) => handleOptionChange(category.id, option.id, 'icon', value as keyof typeof LucideIcons)}
                          >
                            <SelectTrigger className="w-[180px]">
                              <SelectValue placeholder="Select icon" />
                            </SelectTrigger>
                            <SelectContent className="max-h-60 overflow-y-auto">
                              <SelectItem value=""><em>No Icon</em></SelectItem>
                              {lucideIconNames.map(iconName => (
                                <SelectItem key={iconName} value={iconName}>
                                  <div className="flex items-center gap-2">
                                    {renderLucideIcon(iconName)} {iconName}
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                      </PopoverContent>
                    </Popover>

                    <Input 
                        value={option.name} 
                        onChange={(e) => handleOptionChange(category.id, option.id, 'name', e.target.value)}
                        className="flex-grow h-8"
                    />
                    
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button variant="outline" size="icon" className="h-8 w-8 p-0 border" style={{ backgroundColor: option.color || 'transparent' }}>
                                <PaletteIcon className="h-4 w-4" style={{ color: option.color ? 'white' : 'hsl(var(--foreground))'}}/>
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
                      >
                        <SelectTrigger className="w-[120px] h-8">
                          <SelectValue placeholder="Style" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="default">Default</SelectItem>
                          <SelectItem value="secondary">Secondary</SelectItem>
                          <SelectItem value="outline">Outline</SelectItem>
                          <SelectItem value="destructive">Destructive</SelectItem>
                        </SelectContent>
                      </Select>

                  </div>
                  <Button variant="ghost" size="icon" onClick={() => handleDeleteOption(category.id, option.id)} className="text-destructive hover:text-destructive">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </li>
              ))}
            </ul>
            <Separator />
            <div className="flex gap-2 mt-1 items-center">
              <Input
                id={`new-${category.id}`}
                placeholder={category.newItemPlaceholder}
                value={newOptionInputs[category.id] || ''}
                onChange={(e) => handleNewOptionInputChange(category.id, e.target.value)}
                className="flex-1"
              />
              <Button onClick={() => handleAddOption(category.id)} size="sm">
                <PlusCircle className="mr-2 h-4 w-4" /> Add
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
      
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Bell /> Notifications</CardTitle>
          <CardDescription>Manage your notification preferences.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
           <div className="flex items-center justify-between">
            <Label htmlFor="emailNotifications" className="flex flex-col">
              <span>Email Notifications</span>
              <span className="text-xs text-muted-foreground">Receive important updates via email.</span>
            </Label>
            <Switch
              id="emailNotifications"
              checked={notificationsEnabled}
              onCheckedChange={setNotificationsEnabled}
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <Label htmlFor="lowStockAlerts" className="flex flex-col">
              <span>Low Stock Alerts</span>
              <span className="text-xs text-muted-foreground">Get notified when inventory items are running low.</span>
            </Label>
            <Switch id="lowStockAlerts" defaultChecked />
          </div>
        </CardContent>
      </Card>
    </div>
    </ScrollArea>
  );
}
