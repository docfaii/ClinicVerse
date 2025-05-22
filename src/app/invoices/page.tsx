
'use client';

import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { PlusCircle, FileText as InvoiceIcon, Edit, Trash2, ReceiptEuro, Search, ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import type { SupplierInvoice, SupplierInvoicePayment, DropdownOptionDisplayItem } from "@/types";
import { InvoiceStatus, SupplierPaymentMode } from "@/types";
import AddEditInvoiceForm from "@/components/invoices/AddEditInvoiceForm";
import AddInvoicePaymentForm, { type InvoicePaymentFormInputs } from "@/components/invoices/AddInvoicePaymentForm";
import { useToast } from '@/hooks/use-toast';
import { initialDropdownCategories } from '@/app/settings/page'; 

const ITEMS_PER_PAGE = 5;

const getInvoiceProviders = (): DropdownOptionDisplayItem[] => {
  const providersCategory = initialDropdownCategories.find(cat => cat.id === 'invoiceProviders');
  return providersCategory ? providersCategory.options : [];
};

// Helper to calculate balance
const calculateBalance = (invoice: SupplierInvoice): number => {
  const totalPaid = invoice.payments.reduce((sum, payment) => sum + payment.amountPaid, 0);
  return invoice.totalAmount - totalPaid;
};

// Helper to update invoice status based on payments
const updateInvoiceStatus = (invoice: SupplierInvoice): InvoiceStatus => {
  const balance = calculateBalance(invoice);
  if (balance <= 0 && invoice.totalAmount > 0) return InvoiceStatus.Paid;
  if (balance < invoice.totalAmount && balance > 0) return InvoiceStatus.PartiallyPaid;
  if (balance === invoice.totalAmount && new Date(invoice.dueDate) < new Date() && invoice.status !== InvoiceStatus.Draft && invoice.status !== InvoiceStatus.Cancelled) return InvoiceStatus.Overdue;
  return invoice.status; // Keep original status if none of the above apply (e.g. Draft, Pending, Cancelled)
};

type SortableInvoiceKeys = keyof SupplierInvoice | 'providerName' | 'balance';
type SortConfig = {
  key: SortableInvoiceKeys;
  direction: 'ascending' | 'descending';
} | null;


export default function InvoicesPage() {
  const [isAddEditInvoiceDialogOpen, setIsAddEditInvoiceDialogOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<SupplierInvoice | null>(null);
  const { toast } = useToast();
  const [mounted, setMounted] = useState(false);
  const [invoiceProviders, setInvoiceProviders] = useState<DropdownOptionDisplayItem[]>([]);

  const [isManagePaymentsDialogOpen, setIsManagePaymentsDialogOpen] = useState(false);
  const [currentInvoiceForPayments, setCurrentInvoiceForPayments] = useState<SupplierInvoice | null>(null);
  const [isAddPaymentDialogOpen, setIsAddPaymentDialogOpen] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'invoiceDate', direction: 'descending' });
  const [currentPage, setCurrentPage] = useState(1);


  useEffect(() => {
    setMounted(true);
    setInvoiceProviders(getInvoiceProviders());
  }, []);

  const [invoices, setInvoices] = useState<SupplierInvoice[]>([
    {
      id: "inv1",
      invoiceNumber: "INV-2024-001",
      providerId: "prov1", 
      invoiceDate: new Date("2024-07-01").toISOString(),
      dueDate: new Date("2024-07-31").toISOString(),
      totalAmount: 500,
      itemsDescription: "Dental masks, gloves, and anesthetic solution.",
      status: InvoiceStatus.PartiallyPaid,
      payments: [{ id: "p1", paymentDate: new Date("2024-07-10").toISOString(), amountPaid: 200, paymentMode: SupplierPaymentMode.BankTransfer }],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: "inv2",
      invoiceNumber: "INV-2024-002",
      providerId: "prov2", 
      invoiceDate: new Date("2024-07-05").toISOString(),
      dueDate: new Date("2024-08-04").toISOString(),
      totalAmount: 150,
      itemsDescription: "Monthly electricity bill.",
      status: InvoiceStatus.Paid,
      payments: [{ id: "p2", paymentDate: new Date("2024-07-15").toISOString(), amountPaid: 150, paymentMode: SupplierPaymentMode.Cash }],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
     {
      id: "inv3",
      invoiceNumber: "INV-2024-003",
      providerId: "prov3", 
      invoiceDate: new Date("2024-06-01").toISOString(),
      dueDate: new Date("2024-06-30").toISOString(), // Overdue
      totalAmount: 300,
      itemsDescription: "Marketing services.",
      status: InvoiceStatus.Overdue,
      payments: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: "inv4",
      invoiceNumber: "INV-2024-004",
      providerId: "prov1",
      invoiceDate: new Date("2024-08-01").toISOString(),
      dueDate: new Date("2024-08-31").toISOString(),
      totalAmount: 750,
      itemsDescription: "New dental chair.",
      status: InvoiceStatus.Pending,
      payments: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: "inv5",
      invoiceNumber: "INV-2024-005",
      providerId: "prov2",
      invoiceDate: new Date("2024-08-10").toISOString(),
      dueDate: new Date("2024-09-09").toISOString(),
      totalAmount: 220,
      itemsDescription: "Software subscription.",
      status: InvoiceStatus.Pending,
      payments: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: "inv6",
      invoiceNumber: "INV-2024-006",
      providerId: "prov3",
      invoiceDate: new Date("2024-07-20").toISOString(),
      dueDate: new Date("2024-08-19").toISOString(),
      totalAmount: 450,
      itemsDescription: "Website maintenance.",
      status: InvoiceStatus.PartiallyPaid,
      payments: [{ id: "p3", paymentDate: new Date("2024-08-01").toISOString(), amountPaid: 100, paymentMode: SupplierPaymentMode.BankTransfer }],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ]);

  const filteredAndSortedInvoices = useMemo(() => {
    let processedInvoices = invoices.map(inv => {
      const provider = invoiceProviders.find(p => p.id === inv.providerId);
      const updatedStatus = updateInvoiceStatus(inv);
      return { ...inv, providerName: provider ? provider.name : 'Unknown Provider', status: updatedStatus, balance: calculateBalance(inv) };
    });

    if (searchTerm) {
      processedInvoices = processedInvoices.filter(inv =>
        inv.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (inv.providerName && inv.providerName.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    if (sortConfig !== null) {
      processedInvoices.sort((a, b) => {
        let aValue: any = a[sortConfig.key as keyof typeof a];
        let bValue: any = b[sortConfig.key as keyof typeof b];

        if (sortConfig.key === 'invoiceDate' || sortConfig.key === 'dueDate') {
          aValue = new Date(aValue).getTime();
          bValue = new Date(bValue).getTime();
        }

        if (aValue < bValue) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }
    return processedInvoices;
  }, [invoices, invoiceProviders, searchTerm, sortConfig]);

  const totalPages = Math.ceil(filteredAndSortedInvoices.length / ITEMS_PER_PAGE);
  const paginatedInvoices = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    return filteredAndSortedInvoices.slice(startIndex, endIndex);
  }, [filteredAndSortedInvoices, currentPage]);


  const handleAddInvoice = () => {
    setEditingInvoice(null);
    setIsAddEditInvoiceDialogOpen(true);
  };

  const handleEditInvoice = (invoice: SupplierInvoice) => {
    setEditingInvoice(invoice);
    setIsAddEditInvoiceDialogOpen(true);
  };

  const handleDeleteInvoice = (invoiceId: string) => {
    if (window.confirm("Are you sure you want to delete this invoice? This action cannot be undone.")) {
      setInvoices(prev => prev.filter(inv => inv.id !== invoiceId));
      toast({ title: "Invoice Deleted", description: `Invoice ID ${invoiceId} has been removed.`});
    }
  };
  
  const handleSaveInvoice = (invoiceData: SupplierInvoice) => {
    if (editingInvoice) {
      setInvoices(prev => prev.map(inv => (inv.id === invoiceData.id ? { ...invoiceData, updatedAt: new Date().toISOString(), status: updateInvoiceStatus(invoiceData) } : inv)));
      toast({ title: "Invoice Updated", description: `Invoice ${invoiceData.invoiceNumber} has been updated.`});
    } else {
      const newInvoiceWithId: SupplierInvoice = {
        ...invoiceData,
        id: `inv-${Date.now()}`, 
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        payments: invoiceData.payments || [], 
        status: updateInvoiceStatus(invoiceData),
      };
      setInvoices(prev => [newInvoiceWithId, ...prev]);
      toast({ title: "Invoice Added", description: `New invoice ${invoiceData.invoiceNumber} has been added.`});
    }
    setEditingInvoice(null);
  };

  const handleOpenManagePayments = (invoice: SupplierInvoice) => {
    setCurrentInvoiceForPayments(invoice);
    setIsManagePaymentsDialogOpen(true);
  };

  const handleAddPayment = (paymentData: InvoicePaymentFormInputs) => {
    if (!currentInvoiceForPayments) return;

    const newPayment: SupplierInvoicePayment = {
      id: `pay-${Date.now()}`,
      ...paymentData,
      paymentDate: new Date(paymentData.paymentDate).toISOString(),
    };

    setInvoices(prevInvoices => 
      prevInvoices.map(inv => {
        if (inv.id === currentInvoiceForPayments.id) {
          const updatedInvoice = {
            ...inv,
            payments: [...inv.payments, newPayment],
            updatedAt: new Date().toISOString(),
          };
          return { ...updatedInvoice, status: updateInvoiceStatus(updatedInvoice) };
        }
        return inv;
      })
    );
    
    setCurrentInvoiceForPayments(prev => {
        if (!prev) return null;
        const updatedInvoice = {
            ...prev,
            payments: [...prev.payments, newPayment],
        };
        return { ...updatedInvoice, status: updateInvoiceStatus(updatedInvoice) };
    });

    toast({ title: "Payment Added", description: `Payment of $${paymentData.amountPaid.toFixed(2)} recorded for invoice ${currentInvoiceForPayments.invoiceNumber}.` });
    setIsAddPaymentDialogOpen(false); 
  };

  const handleSort = (key: SortableInvoiceKeys) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
    setCurrentPage(1);
  };

  const renderSortIcon = (columnKey: SortableInvoiceKeys) => {
    if (!sortConfig || sortConfig.key !== columnKey) {
      return <ArrowUpDown className="ml-1 h-3 w-3 opacity-50" />;
    }
    if (sortConfig.direction === 'ascending') {
      return <ArrowUp className="ml-1 h-3 w-3" />;
    }
    return <ArrowDown className="ml-1 h-3 w-3" />;
  };

  const createSortableHeader = (key: SortableInvoiceKeys, label: string, className?: string) => (
    <TableHead className={className}>
      <Button variant="ghost" onClick={() => handleSort(key)} className="px-1 py-0 h-auto hover:bg-transparent font-semibold">
        {label}
        {renderSortIcon(key)}
      </Button>
    </TableHead>
  );


  if (!mounted) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="flex items-center justify-between">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          <div className="h-10 bg-primary rounded w-36"></div>
        </div>
        <div className="h-10 bg-muted rounded w-full md:w-1/3"></div>
        <Card>
          <CardHeader><div className="h-6 bg-muted rounded w-1/4"></div></CardHeader>
          <CardContent><div className="h-40 bg-muted rounded"></div></CardContent>
        </Card>
      </div>
    );
  }

  const getStatusBadgeVariant = (status: InvoiceStatus) => {
    switch (status) {
      case InvoiceStatus.Paid: return 'bg-green-500/20 text-green-700 border-green-500';
      case InvoiceStatus.PartiallyPaid: return 'bg-yellow-500/20 text-yellow-700 border-yellow-500';
      case InvoiceStatus.Overdue: return 'bg-red-500/20 text-red-700 border-red-500';
      case InvoiceStatus.Pending:
      case InvoiceStatus.Draft: 
        return 'bg-blue-500/20 text-blue-700 border-blue-500';
      case InvoiceStatus.Cancelled: return 'bg-gray-500/20 text-gray-700 border-gray-500';
      default: return 'border-primary text-primary';
    }
  };


  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Supplier Invoices</h1>
        <Button onClick={handleAddInvoice} className="w-full md:w-auto">
          <PlusCircle className="mr-2 h-4 w-4" /> Add New Invoice
        </Button>
      </div>
      
      <div className="flex items-center gap-2 mb-4">
        <Search className="h-5 w-5 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search by invoice # or provider..."
          value={searchTerm}
          onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
          className="max-w-sm"
        />
      </div>
      
      {paginatedInvoices.length > 0 ? (
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Invoice List</CardTitle>
            <CardDescription>Overview of all supplier invoices.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  {createSortableHeader('invoiceNumber', 'Invoice #')}
                  {createSortableHeader('providerName', 'Provider')}
                  {createSortableHeader('invoiceDate', 'Invoice Date')}
                  {createSortableHeader('dueDate', 'Due Date')}
                  {createSortableHeader('totalAmount', 'Total', 'text-right')}
                  {createSortableHeader('balance', 'Balance', 'text-right')}
                  {createSortableHeader('status', 'Status')}
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedInvoices.map((invoice) => (
                  <TableRow key={invoice.id} className="hover:bg-muted/50">
                    <TableCell className="font-medium">{invoice.invoiceNumber}</TableCell>
                    <TableCell>{invoice.providerName}</TableCell>
                    <TableCell>{new Date(invoice.invoiceDate).toLocaleDateString()}</TableCell>
                    <TableCell>{new Date(invoice.dueDate).toLocaleDateString()}</TableCell>
                    <TableCell className="text-right">${invoice.totalAmount.toFixed(2)}</TableCell>
                    <TableCell className="text-right font-semibold">${(invoice.balance ?? calculateBalance(invoice)).toFixed(2)}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={getStatusBadgeVariant(invoice.status)}>
                        {invoice.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" onClick={() => handleOpenManagePayments(invoices.find(i => i.id === invoice.id)!)} title="Manage Payments">
                        <ReceiptEuro className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleEditInvoice(invoices.find(i => i.id === invoice.id)!)} title="Edit Invoice">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDeleteInvoice(invoice.id)} className="text-destructive hover:text-destructive" title="Delete Invoice">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : (
        <Card className="text-center p-8 shadow-md">
           <InvoiceIcon className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <CardTitle className="text-xl mb-2">No Supplier Invoices Yet</CardTitle>
          <p className="text-muted-foreground mb-4">
             {searchTerm ? "No invoices match your search." : "Start by adding a new supplier invoice."}
          </p>
          {!searchTerm && (
            <Button onClick={handleAddInvoice}>
                <PlusCircle className="mr-2 h-4 w-4" /> Add First Invoice
            </Button>
          )}
        </Card>
      )}

       {paginatedInvoices.length > 0 && totalPages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <p className="text-sm text-muted-foreground">
            Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1} to {Math.min(currentPage * ITEMS_PER_PAGE, filteredAndSortedInvoices.length)} of {filteredAndSortedInvoices.length} invoices.
          </p>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
            >
              Previous
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
            >
              Next
            </Button>
          </div>
        </div>
      )}
       {paginatedInvoices.length > 0 && totalPages > 1 && <p className="text-xs text-muted-foreground text-center mt-2">Page {currentPage} of {totalPages}</p>}


      {/* Add/Edit Invoice Dialog */}
      <Dialog open={isAddEditInvoiceDialogOpen} onOpenChange={(isOpen) => {
        setIsAddEditInvoiceDialogOpen(isOpen);
        if (!isOpen) setEditingInvoice(null); 
      }}>
        <DialogContent className="sm:max-w-[600px]"> 
          <DialogHeader>
            <DialogTitle>{editingInvoice ? "Edit Supplier Invoice" : "Add New Supplier Invoice"}</DialogTitle>
            <DialogDescription>
              {editingInvoice ? "Update the details for this supplier invoice." : "Enter the details for the new supplier invoice."}
            </DialogDescription>
          </DialogHeader>
          <AddEditInvoiceForm 
            invoice={editingInvoice}
            providers={invoiceProviders}
            onSave={(data) => {
              handleSaveInvoice(data);
              setIsAddEditInvoiceDialogOpen(false);
            }} 
            onCancel={() => {
              setIsAddEditInvoiceDialogOpen(false);
              setEditingInvoice(null);
            }} 
          />
        </DialogContent>
      </Dialog>

      {/* Manage Payments Dialog */}
      <Dialog open={isManagePaymentsDialogOpen} onOpenChange={(isOpen) => {
        setIsManagePaymentsDialogOpen(isOpen);
        if (!isOpen) setCurrentInvoiceForPayments(null);
      }}>
        <DialogContent className="sm:max-w-[700px]">
          <DialogHeader>
            <DialogTitle>Manage Payments for Invoice: {currentInvoiceForPayments?.invoiceNumber}</DialogTitle>
            <DialogDescription>
              Total: ${currentInvoiceForPayments?.totalAmount.toFixed(2)} | 
              Paid: $${currentInvoiceForPayments ? (currentInvoiceForPayments.totalAmount - calculateBalance(currentInvoiceForPayments)).toFixed(2) : '0.00'} | 
              Balance: ${currentInvoiceForPayments ? calculateBalance(currentInvoiceForPayments).toFixed(2) : '0.00'}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 max-h-[50vh] overflow-y-auto">
            {currentInvoiceForPayments && currentInvoiceForPayments.payments.length > 0 ? (
              <ul className="space-y-3">
                {currentInvoiceForPayments.payments.map(payment => (
                  <li key={payment.id} className="flex justify-between items-center p-3 border rounded-md bg-muted/50">
                    <div>
                      <p className="font-semibold">${payment.amountPaid.toFixed(2)} <span className="text-xs text-muted-foreground">via {payment.paymentMode}</span></p>
                      <p className="text-xs text-muted-foreground">Date: {new Date(payment.paymentDate).toLocaleDateString()}</p>
                      {payment.referenceNumber && <p className="text-xs text-muted-foreground">Ref: {payment.referenceNumber}</p>}
                      {payment.notes && <p className="text-xs italic text-muted-foreground">Notes: {payment.notes}</p>}
                    </div>
                    {/* Add delete payment button here if needed in future */}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground text-center py-4">No payments recorded for this invoice yet.</p>
            )}
          </div>
          <DialogFooter className="pt-4 border-t">
            <Button variant="outline" onClick={() => setIsManagePaymentsDialogOpen(false)}>Close</Button>
            <Button onClick={() => setIsAddPaymentDialogOpen(true)} disabled={currentInvoiceForPayments && calculateBalance(currentInvoiceForPayments) <= 0}>
              <PlusCircle className="mr-2 h-4 w-4" /> Add Payment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

       {/* Add Payment Dialog (nested) */}
      <Dialog open={isAddPaymentDialogOpen} onOpenChange={setIsAddPaymentDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Add Payment to Invoice: {currentInvoiceForPayments?.invoiceNumber}</DialogTitle>
          </DialogHeader>
          {currentInvoiceForPayments && (
            <AddInvoicePaymentForm
              onSave={handleAddPayment}
              onCancel={() => setIsAddPaymentDialogOpen(false)}
              invoiceTotal={currentInvoiceForPayments.totalAmount}
              currentBalance={calculateBalance(currentInvoiceForPayments)}
            />
          )}
        </DialogContent>
      </Dialog>

    </div>
  );
}

