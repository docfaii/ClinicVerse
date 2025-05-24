
'use client';

import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription as PageDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter as DialogFooterComponent } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { PlusCircle, FileText as InvoiceIcon, Edit, Trash2, ReceiptEuro, Search, ArrowUpDown, ArrowUp, ArrowDown, Loader2, Eye } from "lucide-react";
import type { SupplierInvoice, SupplierInvoicePayment, DropdownOptionDisplayItem, InvoiceStatus as InvoiceStatusEnum } from "@/types";
import { InvoiceStatus, SupplierPaymentMode } from "@/types";
import AddEditInvoiceForm from "@/components/invoices/AddEditInvoiceForm";
import AddInvoicePaymentForm, { type InvoicePaymentFormInputs } from "@/components/invoices/AddInvoicePaymentForm";
import { useToast } from '@/hooks/use-toast';
import { initialDropdownCategories } from '@/app/settings/page';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';


const ITEMS_PER_PAGE = 10;

const getInvoiceProviders = (): DropdownOptionDisplayItem[] => {
  const providersCategory = initialDropdownCategories.find(cat => cat.id === 'invoiceProviders');
  return providersCategory ? providersCategory.options : [];
};

const getInvoiceStatusStyles = (status: InvoiceStatusEnum): DropdownOptionDisplayItem | undefined => {
    const statusCategory = initialDropdownCategories.find(cat => cat.id === 'invoiceStatuses');
    return statusCategory?.options.find(opt => opt.id === status);
};

const calculateBalance = (invoice: SupplierInvoice): number => {
  const totalPaid = invoice.payments.reduce((sum, payment) => sum + payment.amountPaid, 0);
  return invoice.totalAmount - totalPaid;
};

const updateInvoiceStatus = (invoice: SupplierInvoice): InvoiceStatus => {
  const balance = calculateBalance(invoice);
  if (invoice.totalAmount > 0 && balance <= 0 ) return InvoiceStatus.Paid; // only mark paid if totalAmount > 0
  if (balance < invoice.totalAmount && balance > 0) return InvoiceStatus.PartiallyPaid;
  if (invoice.status !== InvoiceStatus.Draft && invoice.status !== InvoiceStatus.Cancelled && new Date(invoice.dueDate) < new Date() && balance > 0) return InvoiceStatus.Overdue;
  return invoice.status; // Keep original status if no other condition met, e.g. Draft, Pending, Cancelled
};

type SortableInvoiceKeys = keyof SupplierInvoice | 'providerName' | 'balance';
type SortConfig = {
  key: SortableInvoiceKeys;
  direction: 'ascending' | 'descending';
} | null;

interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "destructive" | "outline" | null | undefined;
}

const getStatusBadgeProps = (status: InvoiceStatusEnum): { variant: BadgeProps['variant'], className: string, style?: React.CSSProperties } => {
    const styleInfo = getInvoiceStatusStyles(status);
    return {
        variant: styleInfo?.badgeStyle || 'outline',
        className: cn(
            'font-semibold',
            styleInfo?.color && styleInfo?.badgeStyle === 'default' ? '' : '',
            styleInfo?.color && styleInfo?.badgeStyle === 'secondary' ? '' : '',
            styleInfo?.color && styleInfo?.badgeStyle === 'destructive' ? '' : '',
            styleInfo?.color && styleInfo?.badgeStyle === 'outline' ? 'border-current' : ''
        ),
        style: {
            color: styleInfo?.color ? (styleInfo.badgeStyle === 'outline' || !styleInfo.badgeStyle ? styleInfo.color : undefined) : undefined,
            backgroundColor: styleInfo?.color && styleInfo.badgeStyle !== 'outline' ? `${styleInfo.color}20` : undefined,
            borderColor: styleInfo?.color ? styleInfo.color : undefined,
        }
    };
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
      dueDate: new Date("2024-06-30").toISOString(),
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
          aValue = aValue ? new Date(aValue).getTime() : 0;
          bValue = bValue ? new Date(bValue).getTime() : 0;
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
    setEditingInvoice(invoices.find(i => i.id === invoice.id) || null);
    setIsAddEditInvoiceDialogOpen(true);
  };

  const handleDeleteInvoice = (invoiceId: string) => {
    if (window.confirm("Are you sure you want to delete this invoice? This action cannot be undone.")) {
      setInvoices(prev => prev.filter(inv => inv.id !== invoiceId));
      toast({ title: "Invoice Deleted", description: `Invoice ID ${invoiceId} has been removed.`});
    }
  };

  const handleSaveInvoice = (invoiceData: SupplierInvoice) => {
    return new Promise<void>((resolve) => {
        setTimeout(() => {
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
            setIsAddEditInvoiceDialogOpen(false);
            resolve();
        }, 500);
    });
  };

  const handleOpenManagePayments = (invoice: SupplierInvoice) => {
    setCurrentInvoiceForPayments(invoices.find(i => i.id === invoice.id) || null);
    setIsManagePaymentsDialogOpen(true);
  };

  const handleAddPayment = (paymentData: InvoicePaymentFormInputs) => {
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        if (!currentInvoiceForPayments) {
          resolve();
          return;
        }

        const newPayment: SupplierInvoicePayment = {
          id: `pay-${Date.now()}`,
          ...paymentData,
          paymentDate: new Date(paymentData.paymentDate).toISOString(),
        };

        const updatedInvoices = invoices.map(inv => {
            if (inv.id === currentInvoiceForPayments.id) {
              const updatedInvoice = {
                ...inv,
                payments: [...inv.payments, newPayment],
                updatedAt: new Date().toISOString(),
              };
              return { ...updatedInvoice, status: updateInvoiceStatus(updatedInvoice) };
            }
            return inv;
          });
        setInvoices(updatedInvoices);


        const newlyUpdatedInvoiceForDialog = updatedInvoices.find(inv => inv.id === currentInvoiceForPayments.id);
        setCurrentInvoiceForPayments(newlyUpdatedInvoiceForDialog || null);


        toast({ title: "Payment Added", description: `Payment of $${paymentData.amountPaid.toFixed(2)} recorded for invoice ${currentInvoiceForPayments.invoiceNumber}.` });
        setIsAddPaymentDialogOpen(false);
        resolve();
      }, 500);
    });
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
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Skeleton className="h-8 w-1/3 mb-1 rounded" />
            <Skeleton className="h-4 w-1/2 rounded" />
          </div>
          <Skeleton className="h-10 w-36 rounded-md" />
        </div>

        <Card className="shadow-lg animate-pulse">
          <CardHeader className="border-b px-4 py-3 md:px-6 md:py-4">
             <div className="flex items-center gap-2">
                <Search className="h-5 w-5 text-muted-foreground" />
                <Skeleton className="h-9 w-full max-w-sm rounded-md" />
             </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="space-y-2 p-4">
                <div className="hidden md:flex justify-between py-2 border-b">
                    {[...Array(7)].map((_, i) => <Skeleton key={i} className="h-6 flex-1 mx-1" />)}
                    <Skeleton className="h-6 w-[100px] mx-1" />
                </div>
                {[...Array(ITEMS_PER_PAGE)].map((_, i) => (
                    <div key={i} className="flex items-center space-x-2 md:space-x-4 p-2 md:p-4 border-b">
                        <Skeleton className="h-4 flex-1" />
                        <Skeleton className="h-4 flex-1 hidden md:block" />
                        <Skeleton className="h-4 flex-1 hidden md:block" />
                        <Skeleton className="h-4 flex-1" />
                        <Skeleton className="h-4 flex-1" />
                        <Skeleton className="h-4 flex-1 hidden sm:block" />
                        <Skeleton className="h-4 flex-1 hidden md:block" />
                        <div className="flex gap-1 w-[100px] justify-end">
                            <Skeleton className="h-8 w-8 rounded-md" />
                            <Skeleton className="h-8 w-8 rounded-md" />
                            <Skeleton className="h-8 w-8 rounded-md" />
                        </div>
                    </div>
                ))}
            </div>
          </CardContent>
           <CardFooter className="border-t px-4 py-3 md:px-6 md:py-4">
            <div className="flex items-center justify-between w-full">
                <Skeleton className="h-4 w-1/4" />
                <div className="flex gap-2">
                    <Skeleton className="h-9 w-20 rounded-md" />
                    <Skeleton className="h-9 w-20 rounded-md" />
                </div>
            </div>
          </CardFooter>
        </Card>
      </div>
    );
  }


  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
            <h1 className="text-3xl font-bold tracking-tight">Supplier Invoices</h1>
            <PageDescription className="text-muted-foreground mt-1">Manage and track all your supplier invoices and payments.</PageDescription>
        </div>
        <Button onClick={handleAddInvoice} className="w-full md:w-auto">
          <PlusCircle className="mr-2 h-4 w-4" /> Add New Invoice
        </Button>
      </div>

      <Card className="shadow-lg border">
        <CardHeader className="border-b px-4 py-3 md:px-6 md:py-4">
           <div className="flex items-center gap-2">
            <Search className="h-5 w-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search by invoice # or provider..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              className="max-w-sm h-9"
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {paginatedInvoices.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  {createSortableHeader('invoiceNumber', 'Invoice #', "pl-4 md:pl-6")}
                  {createSortableHeader('providerName', 'Provider', "hidden md:table-cell")}
                  {createSortableHeader('invoiceDate', 'Invoice Date', "hidden sm:table-cell")}
                  {createSortableHeader('dueDate', 'Due Date')}
                  {createSortableHeader('totalAmount', 'Total', 'text-right hidden sm:table-cell')}
                  {createSortableHeader('balance', 'Balance', 'text-right')}
                  {createSortableHeader('status', 'Status', "hidden md:table-cell")}
                  <TableHead className="text-right pr-4 md:pr-6 w-[120px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedInvoices.map((invoice) => {
                  const badgeProps = getStatusBadgeProps(invoice.status);
                  return (
                  <TableRow key={invoice.id} className="hover:bg-muted/50">
                    <TableCell className="font-medium pl-4 md:pl-6">{invoice.invoiceNumber}</TableCell>
                    <TableCell className="hidden md:table-cell">{invoice.providerName}</TableCell>
                    <TableCell className="hidden sm:table-cell">{new Date(invoice.invoiceDate).toLocaleDateString()}</TableCell>
                    <TableCell>{new Date(invoice.dueDate).toLocaleDateString()}</TableCell>
                    <TableCell className="text-right hidden sm:table-cell">${invoice.totalAmount.toFixed(2)}</TableCell>
                    <TableCell className="text-right font-semibold">${(invoice.balance ?? calculateBalance(invoice)).toFixed(2)}</TableCell>
                    <TableCell className="hidden md:table-cell">
                      <Badge variant={badgeProps.variant} className={badgeProps.className} style={badgeProps.style}>
                        {invoice.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right space-x-0 pr-4 md:pr-6">
                      <Button variant="ghost" size="icon" onClick={() => handleOpenManagePayments(invoice)} title="Manage Payments" className="h-8 w-8">
                        <ReceiptEuro className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleEditInvoice(invoice)} title="Edit Invoice" className="h-8 w-8">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDeleteInvoice(invoice.id)} className="text-destructive hover:text-destructive h-8 w-8" title="Delete Invoice">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                )})}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center p-8 min-h-[200px] flex flex-col items-center justify-center">
              <InvoiceIcon className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <CardTitle className="text-xl mb-2">No Supplier Invoices Found</CardTitle>
              <PageDescription className="text-muted-foreground mb-4">
                {searchTerm ? "No invoices match your search criteria." : "Start by adding a new supplier invoice."}
              </PageDescription>
              {!searchTerm && (
                <Button onClick={handleAddInvoice}>
                    <PlusCircle className="mr-2 h-4 w-4" /> Add First Invoice
                </Button>
              )}
            </div>
          )}
        </CardContent>
        {paginatedInvoices.length > 0 && totalPages > 1 && (
          <CardFooter className="border-t px-4 py-3 md:px-6 md:py-4">
            <div className="flex items-center justify-between w-full">
                <p className="text-sm text-muted-foreground">
                    Page {currentPage} of {totalPages}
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
            <p className="text-xs text-muted-foreground text-center mt-2 w-full">
              Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1} to {Math.min(currentPage * ITEMS_PER_PAGE, filteredAndSortedInvoices.length)} of {filteredAndSortedInvoices.length} invoices.
            </p>
          </CardFooter>
        )}
      </Card>


      <Dialog open={isAddEditInvoiceDialogOpen} onOpenChange={(isOpen) => {
        if (!isAddEditInvoiceDialogOpen && isOpen) {
           // Dialog is opening, rely on useEffect in form
        } else if (isAddEditInvoiceDialogOpen && !isOpen) {
           setEditingInvoice(null); // Clear editingInvoice only when dialog is closing
        }
        setIsAddEditInvoiceDialogOpen(isOpen);
      }}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader className="p-6 pb-0">
            <DialogTitle>{editingInvoice ? "Edit Supplier Invoice" : "Add New Supplier Invoice"}</DialogTitle>
            <DialogDescription className="pt-1">
              {editingInvoice ? "Update the details for this supplier invoice." : "Enter the details for the new supplier invoice."}
            </DialogDescription>
          </DialogHeader>
          <AddEditInvoiceForm
            invoice={editingInvoice}
            providers={invoiceProviders}
            onSave={handleSaveInvoice}
            onCancel={() => {
              setIsAddEditInvoiceDialogOpen(false);
              setEditingInvoice(null);
            }}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={isManagePaymentsDialogOpen} onOpenChange={(isOpen) => {
        setIsManagePaymentsDialogOpen(isOpen);
        if (!isOpen) setCurrentInvoiceForPayments(null);
      }}>
        <DialogContent className="sm:max-w-[700px]">
          <DialogHeader className="p-6 pb-2">
            <DialogTitle>Manage Payments for Invoice: {currentInvoiceForPayments?.invoiceNumber}</DialogTitle>
            <DialogDescription className="pt-1">
              Total: ${currentInvoiceForPayments?.totalAmount.toFixed(2)} |
              Paid: $${currentInvoiceForPayments ? (currentInvoiceForPayments.totalAmount - calculateBalance(currentInvoiceForPayments)).toFixed(2) : '0.00'} |
              Balance: ${currentInvoiceForPayments ? calculateBalance(currentInvoiceForPayments).toFixed(2) : '0.00'}
            </DialogDescription>
          </DialogHeader>
          <div className="p-6 pt-2 space-y-4 max-h-[50vh] overflow-y-auto">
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
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground text-center py-4">No payments recorded for this invoice yet.</p>
            )}
          </div>
          <DialogFooterComponent className="p-6 border-t">
            <Button variant="outline" onClick={() => setIsManagePaymentsDialogOpen(false)}>Close</Button>
            <Button onClick={() => setIsAddPaymentDialogOpen(true)} disabled={currentInvoiceForPayments && calculateBalance(currentInvoiceForPayments) <= 0}>
              <PlusCircle className="mr-2 h-4 w-4" /> Add Payment
            </Button>
          </DialogFooterComponent>
        </DialogContent>
      </Dialog>

      <Dialog open={isAddPaymentDialogOpen} onOpenChange={setIsAddPaymentDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader className="p-6 pb-0">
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
