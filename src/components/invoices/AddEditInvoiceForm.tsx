
'use client';

import type { SupplierInvoice, DropdownOptionDisplayItem } from '@/types';
import { InvoiceStatus } from '@/types';
import { Button } from '@/components/ui/button';
import { DialogFooter }
from '@/components/ui/dialog';
import { CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useForm, Controller, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useEffect, useState } from 'react';
import { Link as LinkIcon, Loader2 } from 'lucide-react'; // Updated import
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';


const invoiceSchema = z.object({
  invoiceNumber: z.string().min(1, { message: 'Invoice number is required.' }),
  providerId: z.string().min(1, { message: 'Provider is required.' }),
  invoiceDate: z.string().refine((val) => !isNaN(Date.parse(val)), { message: 'Invalid invoice date.' }),
  dueDate: z.string().refine((val) => !isNaN(Date.parse(val)), { message: 'Invalid due date.' }),
  totalAmount: z.preprocess(
    (val) => parseFloat(z.string().parse(val)),
    z.number().positive({ message: 'Total amount must be a positive number.' })
  ),
  itemsDescription: z.string().min(5, { message: 'Items description must be at least 5 characters.' }),
  notes: z.string().optional(),
  status: z.nativeEnum(InvoiceStatus),
});

type InvoiceFormInputs = z.infer<typeof invoiceSchema>;

interface AddEditInvoiceFormProps {
  invoice: SupplierInvoice | null;
  providers: DropdownOptionDisplayItem[];
  onSave: (invoiceData: SupplierInvoice) => Promise<void> | void;
  onCancel: () => void;
}

export default function AddEditInvoiceForm({ invoice, providers, onSave, onCancel }: AddEditInvoiceFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register, handleSubmit, control, reset, formState: { errors } } = useForm<InvoiceFormInputs>({
    resolver: zodResolver(invoiceSchema),
    defaultValues: {
      invoiceNumber: invoice?.invoiceNumber || '',
      providerId: invoice?.providerId || '',
      invoiceDate: invoice ? new Date(invoice.invoiceDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      dueDate: invoice ? new Date(invoice.dueDate).toISOString().split('T')[0] : new Date(new Date().setDate(new Date().getDate() + 30)).toISOString().split('T')[0], 
      totalAmount: invoice?.totalAmount || 0,
      itemsDescription: invoice?.itemsDescription || '',
      notes: invoice?.notes || '',
      status: invoice?.status || InvoiceStatus.Pending,
    },
  });

  useEffect(() => {
    if (invoice) {
      reset({
        invoiceNumber: invoice.invoiceNumber,
        providerId: invoice.providerId,
        invoiceDate: new Date(invoice.invoiceDate).toISOString().split('T')[0],
        dueDate: new Date(invoice.dueDate).toISOString().split('T')[0],
        totalAmount: invoice.totalAmount,
        itemsDescription: invoice.itemsDescription,
        notes: invoice.notes || '',
        status: invoice.status,
      });
    } else {
      reset({
        invoiceNumber: '',
        providerId: '',
        invoiceDate: new Date().toISOString().split('T')[0],
        dueDate: new Date(new Date().setDate(new Date().getDate() + 30)).toISOString().split('T')[0],
        totalAmount: 0,
        itemsDescription: '',
        notes: '',
        status: InvoiceStatus.Pending,
      });
    }
  }, [invoice, reset]);

  const onSubmit: SubmitHandler<InvoiceFormInputs> = async (data) => {
    setIsSubmitting(true);
    const processedData: SupplierInvoice = {
      ...(invoice || { id: String(Date.now()), createdAt: new Date().toISOString(), payments: [] }), 
      invoiceNumber: data.invoiceNumber,
      providerId: data.providerId,
      invoiceDate: new Date(data.invoiceDate).toISOString(),
      dueDate: new Date(data.dueDate).toISOString(),
      totalAmount: data.totalAmount,
      itemsDescription: data.itemsDescription,
      notes: data.notes,
      status: data.status,
      payments: invoice ? invoice.payments : [], 
      updatedAt: new Date().toISOString(),
    };
    try {
        await onSave(processedData);
    } catch (error) {
        console.error("Error saving invoice:", error);
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <CardContent className="space-y-4 max-h-[60vh] overflow-y-auto p-4">
        <div>
          <Label htmlFor="invoiceNumber">Invoice Number</Label>
          <Input id="invoiceNumber" {...register('invoiceNumber')} />
          {errors.invoiceNumber && <p className="text-xs text-destructive mt-1">{errors.invoiceNumber.message}</p>}
        </div>

        <div>
          <Label htmlFor="providerId">Provider/Supplier</Label>
          <Controller
            name="providerId"
            control={control}
            render={({ field }) => (
              <Select onValueChange={field.onChange} value={field.value}>
                <SelectTrigger id="providerId">
                  <SelectValue placeholder="Select provider" />
                </SelectTrigger>
                <SelectContent>
                  {providers.map(provider => (
                    <SelectItem key={provider.id} value={provider.id}>{provider.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {errors.providerId && <p className="text-xs text-destructive mt-1">{errors.providerId.message}</p>}
        </div>

        <div className="grid grid-cols-2 gap-4">
            <div>
                <Label htmlFor="invoiceDate">Invoice Date</Label>
                <Input id="invoiceDate" type="date" {...register('invoiceDate')} />
                {errors.invoiceDate && <p className="text-xs text-destructive mt-1">{errors.invoiceDate.message}</p>}
            </div>
            <div>
                <Label htmlFor="dueDate">Due Date</Label>
                <Input id="dueDate" type="date" {...register('dueDate')} />
                {errors.dueDate && <p className="text-xs text-destructive mt-1">{errors.dueDate.message}</p>}
            </div>
        </div>

        <div>
          <Label htmlFor="totalAmount">Total Amount</Label>
          <Input id="totalAmount" type="number" step="0.01" {...register('totalAmount')} />
          {errors.totalAmount && <p className="text-xs text-destructive mt-1">{errors.totalAmount.message}</p>}
        </div>
        
        <div>
          <Label htmlFor="itemsDescription">Items/Services Description</Label>
          <Textarea id="itemsDescription" {...register('itemsDescription')} placeholder="e.g., 10 boxes of masks, 5 bottles of anesthetic" />
          {errors.itemsDescription && <p className="text-xs text-destructive mt-1">{errors.itemsDescription.message}</p>}
        </div>

        <div>
          <Label htmlFor="notes">Notes (Optional)</Label>
          <Textarea id="notes" {...register('notes')} />
        </div>

        <div>
          <Label htmlFor="status">Invoice Status</Label>
          <Controller
            name="status"
            control={control}
            render={({ field }) => (
              <Select onValueChange={field.onChange} value={field.value}>
                <SelectTrigger id="status">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(InvoiceStatus).map(statusVal => (
                    <SelectItem key={statusVal} value={statusVal}>{statusVal}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {errors.status && <p className="text-xs text-destructive mt-1">{errors.status.message}</p>}
        </div>
        
        <div className="space-y-1 pt-2">
            <Label htmlFor="linkInventoryOrder">Link to Inventory Order</Label>
             <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button type="button" variant="outline" className="w-full justify-start" disabled>
                    <LinkIcon className="mr-2 h-4 w-4" />
                    Select Inventory Order...
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>This feature will be available once inventory order management is implemented.</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            <p className="text-xs text-muted-foreground">
              Associate this invoice with a specific inventory purchase order. (Future Feature)
            </p>
        </div>

      </CardContent>
      <DialogFooter className="p-4 border-t">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>Cancel</Button>
        <Button type="submit" disabled={isSubmitting}>
           {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</> : 'Save Invoice'}
        </Button>
      </DialogFooter>
    </form>
  );
}
