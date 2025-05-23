
'use client';

import { Button } from '@/components/ui/button';
import { DialogFooter } from '@/components/ui/dialog';
import { CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useForm, Controller, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useEffect, useState } from 'react';
import { SupplierPaymentMode, type SupplierInvoicePayment } from '@/types';
import { Loader2 } from 'lucide-react';

const paymentSchema = z.object({
  paymentDate: z.string().refine((val) => !isNaN(Date.parse(val)), { message: 'Invalid payment date.' }),
  amountPaid: z.preprocess(
    (val) => parseFloat(z.string().parse(val)),
    z.number().positive({ message: 'Amount paid must be a positive number.' })
  ),
  paymentMode: z.nativeEnum(SupplierPaymentMode),
  referenceNumber: z.string().optional(),
  notes: z.string().optional(),
});

export type InvoicePaymentFormInputs = z.infer<typeof paymentSchema>;

interface AddInvoicePaymentFormProps {
  onSave: (paymentData: InvoicePaymentFormInputs) => Promise<void> | void;
  onCancel: () => void;
  invoiceTotal: number;
  currentBalance: number;
}

export default function AddInvoicePaymentForm({ onSave, onCancel, invoiceTotal, currentBalance }: AddInvoicePaymentFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register, handleSubmit, control, reset, formState: { errors }, watch } = useForm<InvoicePaymentFormInputs>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      paymentDate: new Date().toISOString().split('T')[0],
      amountPaid: Math.max(0, currentBalance), 
      paymentMode: SupplierPaymentMode.BankTransfer,
      referenceNumber: '',
      notes: '',
    },
  });

  const amountPaidValue = watch("amountPaid");

  useEffect(() => {
     reset(prev => ({...prev, amountPaid: Math.max(0, currentBalance)}));
  }, [currentBalance, reset])


  const onSubmit: SubmitHandler<InvoicePaymentFormInputs> = async (data) => {
    setIsSubmitting(true);
    try {
        await onSave(data);
        reset({ 
          paymentDate: new Date().toISOString().split('T')[0],
          amountPaid: 0, 
          paymentMode: SupplierPaymentMode.BankTransfer,
          referenceNumber: '',
          notes: '',
        });
    } catch (error) {
        console.error("Error saving payment:", error);
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <CardContent className="space-y-4 max-h-[60vh] overflow-y-auto p-4">
        <div className="text-sm text-muted-foreground">
            Invoice Total: ${invoiceTotal.toFixed(2)} / Current Balance: ${currentBalance.toFixed(2)}
        </div>
        <div>
          <Label htmlFor="paymentDate">Payment Date</Label>
          <Input id="paymentDate" type="date" {...register('paymentDate')} />
          {errors.paymentDate && <p className="text-xs text-destructive mt-1">{errors.paymentDate.message}</p>}
        </div>

        <div>
          <Label htmlFor="amountPaid">Amount Paid</Label>
          <Input id="amountPaid" type="number" step="0.01" {...register('amountPaid')} />
          {errors.amountPaid && <p className="text-xs text-destructive mt-1">{errors.amountPaid.message}</p>}
           {amountPaidValue > currentBalance && currentBalance > 0 && (
            <p className="text-xs text-orange-600 mt-1">Payment exceeds current balance of ${currentBalance.toFixed(2)}.</p>
          )}
           {amountPaidValue <= 0 && (
            <p className="text-xs text-destructive mt-1">Amount paid must be greater than zero.</p>
          )}
        </div>

        <div>
          <Label htmlFor="paymentMode">Payment Mode</Label>
          <Controller
            name="paymentMode"
            control={control}
            render={({ field }) => (
              <Select onValueChange={field.onChange} value={field.value}>
                <SelectTrigger id="paymentMode">
                  <SelectValue placeholder="Select payment mode" />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(SupplierPaymentMode).map(mode => (
                    <SelectItem key={mode} value={mode}>{mode}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {errors.paymentMode && <p className="text-xs text-destructive mt-1">{errors.paymentMode.message}</p>}
        </div>

        <div>
          <Label htmlFor="referenceNumber">Reference Number (Optional)</Label>
          <Input id="referenceNumber" {...register('referenceNumber')} />
        </div>

        <div>
          <Label htmlFor="notes">Notes (Optional)</Label>
          <Textarea id="notes" {...register('notes')} />
        </div>
      </CardContent>
      <DialogFooter className="p-4 border-t">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>Cancel</Button>
        <Button type="submit" disabled={isSubmitting || amountPaidValue <=0 || amountPaidValue > invoiceTotal}>
          {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</> : 'Save Payment'}
        </Button>
      </DialogFooter>
    </form>
  );
}
