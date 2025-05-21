'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { DollarSign, Palette, ListChecks, UserCog, Bell } from "lucide-react";
import { useState, useEffect } from 'react';

export default function SettingsPage() {
  const [currency, setCurrency] = useState("USD");
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  // const { theme, setTheme } = useTheme(); // Placeholder for theme switching
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);


  return (
    <div className="space-y-8 max-w-4xl mx-auto">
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
            {/* {mounted && (
            <Switch
              id="darkModeToggle"
              checked={theme === 'dark'}
              onCheckedChange={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            />
            )} */}
             <Switch id="darkModeToggle" disabled /> {/* Placeholder until theme provider is set up */}
             <p className="text-xs text-muted-foreground">Theme toggle coming soon.</p>
          </div>
          <div>
            <Label htmlFor="accentColor">Accent Color (Placeholder)</Label>
            <div className="flex gap-2 mt-1">
              <Button variant="outline" style={{backgroundColor: '#3498DB', color: 'white'}} className="h-8 w-8 p-0 border-2 border-ring" />
              <Button variant="outline" style={{backgroundColor: '#2ECC71'}} className="h-8 w-8 p-0" />
              <Button variant="outline" style={{backgroundColor: '#E74C3C'}} className="h-8 w-8 p-0" />
              <Button variant="outline" style={{backgroundColor: '#F39C12'}} className="h-8 w-8 p-0" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><ListChecks /> Dropdown Options</CardTitle>
          <CardDescription>Manage options for various dropdowns like visit types, expense categories, etc.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="visitType">Visit Types (e.g., Check-up, Filling, Extraction)</Label>
            <div className="flex gap-2 mt-1">
              <Input id="visitType" placeholder="New visit type" className="flex-1" />
              <Button>Add Type</Button>
            </div>
            <ul className="mt-2 list-disc list-inside text-sm text-muted-foreground">
              <li>Check-up</li>
              <li>Consultation</li>
              <li>Emergency</li>
            </ul>
          </div>
          <Separator />
           <div>
            <Label htmlFor="expenseCategory">Expense Categories (e.g., Supplies, Utilities, Rent)</Label>
            <div className="flex gap-2 mt-1">
              <Input id="expenseCategory" placeholder="New category" className="flex-1" />
              <Button>Add Category</Button>
            </div>
             <ul className="mt-2 list-disc list-inside text-sm text-muted-foreground">
              <li>Medical Supplies</li>
              <li>Office Utilities</li>
              <li>Marketing</li>
            </ul>
          </div>
        </CardContent>
      </Card>
      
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
  );
}
