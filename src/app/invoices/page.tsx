
'use client';

import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogClose } from "@/components/ui/dialog";
import { PlusCircle, FileText, Edit, Trash2, Eye, Landmark, ReceiptEuro } from "lucide-react";
import type { SupplierInvoice, SupplierInvoicePayment, DropdownOptionDisplayItem } from "@/types";
import { InvoiceStatus, SupplierPaymentMode } from "@/types";
import AddEditInvoiceForm from "@/components/invoices/AddEditInvoiceForm";
import AddInvoicePaymentForm, { type InvoicePaymentFormInputs } from "@/components/invoices/AddInvoicePaymentForm";
import { useToast } from '@/hooks/use-toast';
import { initialDropdownCategories } from '@/app/settings/page'; 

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


export default function InvoicesPage() {
  const [isAddEditInvoiceDialogOpen, setIsAddEditInvoiceDialogOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<SupplierInvoice | null>(null);
  const { toast } = useToast();
  const [mounted, setMounted] = useState(false);
  const [invoiceProviders, setInvoiceProviders] = useState<DropdownOptionDisplayItem[]>([]);

  const [isManagePaymentsDialogOpen, setIsManagePaymentsDialogOpen] = useState(false);
  const [currentInvoiceForPayments, setCurrentInvoiceForPayments] = useState<SupplierInvoice | null>(null);
  const [isAddPaymentDialogOpen, setIsAddPaymentDialogOpen] = useState(false);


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
  ]);

  // Populate providerName for display
  const displayInvoices = useMemo(() => invoices.map(inv => {
    const provider = invoiceProviders.find(p => p.id === inv.providerId);
    const updatedStatus = updateInvoiceStatus(inv); // Recalculate status
    return { ...inv, providerName: provider ? provider.name : 'Unknown Provider', status: updatedStatus };
  }), [invoices, invoiceProviders]);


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
          // Recalculate status after adding payment
          return { ...updatedInvoice, status: updateInvoiceStatus(updatedInvoice) };
        }
        return inv;
      })
    );
    
    // Update currentInvoiceForPayments to reflect the new payment for the dialog
    setCurrentInvoiceForPayments(prev => {
        if (!prev) return null;
        const updatedInvoice = {
            ...prev,
            payments: [...prev.payments, newPayment],
        };
        return { ...updatedInvoice, status: updateInvoiceStatus(updatedInvoice) };
    });

    toast({ title: "Payment Added", description: `Payment of $${paymentData.amountPaid.toFixed(2)} recorded for invoice ${currentInvoiceForPayments.invoiceNumber}.` });
    setIsAddPaymentDialogOpen(false); // Close the add payment form dialog
  };


  if (!mounted) {
    // Basic skeleton or loading state
    return (
      <div className="space-y-6 animate-pulse">
        <div className="flex items-center justify-between">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          <div className="h-10 bg-primary rounded w-36"></div>
        </div>
        <Card>
          <CardHeader><div className="h-6 bg-muted rounded w-1/4"></div></CardHeader>
          <CardContent><div className="h-20 bg-muted rounded"></div></CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Supplier Invoices</h1>
        <Button onClick={handleAddInvoice}>
          <PlusCircle className="mr-2 h-4 w-4" /> Add New Invoice
        </Button>
      </div>
      
      {displayInvoices.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {displayInvoices.map((invoice) => (
            <Card key={invoice.id} className="shadow-lg flex flex-col">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-xl">Inv: {invoice.invoiceNumber}</CardTitle>
                    <CardDescription>
                      Provider: {invoice.providerName} <br />
                      Due: {new Date(invoice.dueDate).toLocaleDateString()}
                    </CardDescription>
                  </div>
                  <Badge variant={
                    invoice.status === InvoiceStatus.Paid ? "default" : 
                    invoice.status === InvoiceStatus.PartiallyPaid ? "secondary" : 
                    invoice.status === InvoiceStatus.Overdue ? "destructive" : "outline"
                  }
                  className={`
                    ${invoice.status === InvoiceStatus.Paid ? 'bg-green-500/20 text-green-700 border-green-500' : ''}
                    ${invoice.status === InvoiceStatus.PartiallyPaid ? 'bg-yellow-500/20 text-yellow-700 border-yellow-500' : ''}
                    ${invoice.status === InvoiceStatus.Overdue ? 'bg-red-500/20 text-red-700 border-red-500' : ''}
                    ${invoice.status === InvoiceStatus.Pending || invoice.status === InvoiceStatus.Draft ? 'bg-blue-500/20 text-blue-700 border-blue-500' : ''}
                    ${invoice.status === InvoiceStatus.Cancelled ? 'bg-gray-500/20 text-gray-700 border-gray-500' : ''}
                  `}
                  >{invoice.status}</Badge>
                </div>
              </CardHeader>
              <CardContent className="flex-grow">
                <p className="text-2xl font-bold text-primary">${invoice.totalAmount.toFixed(2)}</p>
                <p className="text-sm text-muted-foreground">
                  Balance Due: ${calculateBalance(invoice).toFixed(2)}
                </p>
                <p className="text-xs mt-2 line-clamp-2">Items: {invoice.itemsDescription}</p>
              </CardContent>
              <CardFooter className="border-t pt-4 mt-auto">
                <div className="flex w-full justify-end gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleOpenManagePayments(invoice)} className="flex-1">
                    <ReceiptEuro className="mr-1 h-3 w-3" /> Payments
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleEditInvoice(invoices.find(i => i.id === invoice.id)!)} className="flex-1">
                    <Edit className="mr-1 h-3 w-3" /> Edit
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDeleteInvoice(invoice.id)} className="text-destructive hover:text-destructive">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="text-center p-8 shadow-md">
           <FileText className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <CardTitle className="text-xl mb-2">No Supplier Invoices Yet</CardTitle>
          <p className="text-muted-foreground mb-4">Start by adding a new supplier invoice.</p>
          <Button onClick={handleAddInvoice}>
            <PlusCircle className="mr-2 h-4 w-4" /> Add First Invoice
          </Button>
        </Card>
      )}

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
              Paid: $${(currentInvoiceForPayments?.totalAmount || 0) - calculateBalance(currentInvoiceForPayments!)}.toFixed(2) | 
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
