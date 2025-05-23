
'use client';

import type { PatientVisit } from '@/types';
import { VisitStatus, PaymentMode, LabWorkStatus } from '@/types';
import { Button } from '@/components/ui/button';
import { DialogFooter } from '@/components/ui/dialog'; 
import { CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { useForm, Controller, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';

const visitSchema = z.object({
  patientName: z.string().min(2, { message: 'Patient name must be at least 2 characters.' }),
  patientId: z.string().optional(),
  date: z.string().refine((val) => !isNaN(Date.parse(val)), { message: 'Invalid date format.' }),
  reason: z.string().min(5, { message: 'Reason must be at least 5 characters.' }),
  treatmentsPerformedStr: z.string().min(3, { message: 'At least one treatment must be listed.' }),
  clinicianNotes: z.string().optional(),
  totalBillAmount: z.preprocess(
    (val) => parseFloat(z.string().parse(val)),
    z.number().positive({ message: 'Total bill amount must be a positive number.' })
  ),
  status: z.nativeEnum(VisitStatus),
  followUpRequired: z.boolean().optional().default(false),
  nextAppointmentDate: z.string().optional(),
}).refine(data => {
  if (data.followUpRequired && !data.nextAppointmentDate) {
    return false;
  }
  if (data.nextAppointmentDate && isNaN(Date.parse(data.nextAppointmentDate))) {
    return false;
  }
  return true;
}, {
  message: "Next appointment date is required if follow-up is checked and must be a valid date.",
  path: ["nextAppointmentDate"],
});

type VisitFormInputs = z.infer<typeof visitSchema>;

interface AddEditVisitFormProps {
  visit: PatientVisit | null;
  onSave: (visitData: PatientVisit) => Promise<void> | void; // Can be async
  onCancel: () => void;
}

export default function AddEditVisitForm({ visit, onSave, onCancel }: AddEditVisitFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register, handleSubmit, control, watch, reset, formState: { errors } } = useForm<VisitFormInputs>({
    resolver: zodResolver(visitSchema),
    defaultValues: {
      patientName: visit?.patientName || '',
      patientId: visit?.patientId || '',
      date: visit ? new Date(visit.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      reason: visit?.reason || '',
      treatmentsPerformedStr: visit?.treatmentsPerformed.join(', ') || '',
      clinicianNotes: visit?.clinicianNotes || '',
      totalBillAmount: visit?.totalBillAmount || 0,
      status: visit?.status || VisitStatus.Scheduled,
      followUpRequired: visit?.followUpRequired || false,
      nextAppointmentDate: visit?.nextAppointmentDate ? new Date(visit.nextAppointmentDate).toISOString().split('T')[0] : '',
    },
  });

  useEffect(() => {
    if (visit) {
      reset({
        patientName: visit.patientName,
        patientId: visit.patientId || '',
        date: new Date(visit.date).toISOString().split('T')[0],
        reason: visit.reason,
        treatmentsPerformedStr: visit.treatmentsPerformed.join(', '),
        clinicianNotes: visit.clinicianNotes || '',
        totalBillAmount: visit.totalBillAmount,
        status: visit.status,
        followUpRequired: visit.followUpRequired || false,
        nextAppointmentDate: visit.nextAppointmentDate ? new Date(visit.nextAppointmentDate).toISOString().split('T')[0] : '',
      });
    } else {
      reset({
        patientName: '',
        patientId: '',
        date: new Date().toISOString().split('T')[0],
        reason: '',
        treatmentsPerformedStr: '',
        clinicianNotes: '',
        totalBillAmount: 0,
        status: VisitStatus.Scheduled,
        followUpRequired: false,
        nextAppointmentDate: '',
      });
    }
  }, [visit, reset]);

  const followUpSelected = watch('followUpRequired');

  const onSubmit: SubmitHandler<VisitFormInputs> = async (data) => {
    setIsSubmitting(true);
    const treatmentsPerformed = data.treatmentsPerformedStr.split(',').map(t => t.trim()).filter(t => t.length > 0);
    
    const processedData: PatientVisit = {
      ...(visit || { id: String(Date.now()), createdAt: new Date().toISOString(), paymentDetails: [], labWorkItems: [] }), 
      patientName: data.patientName,
      patientId: data.patientId,
      date: new Date(data.date).toISOString(),
      reason: data.reason,
      treatmentsPerformed,
      clinicianNotes: data.clinicianNotes,
      totalBillAmount: data.totalBillAmount,
      paymentDetails: visit ? visit.paymentDetails : [], 
      labWorkItems: visit ? visit.labWorkItems : [],
      status: data.status,
      followUpRequired: data.followUpRequired,
      nextAppointmentDate: data.followUpRequired && data.nextAppointmentDate ? new Date(data.nextAppointmentDate).toISOString() : undefined,
      updatedAt: new Date().toISOString(),
    };
    try {
      await onSave(processedData);
    } catch (error) {
        console.error("Error saving visit:", error);
        // Optionally show a toast message here for the error
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <CardContent className="space-y-4 max-h-[60vh] overflow-y-auto p-4">
        <div>
          <Label htmlFor="patientName">Patient Name</Label>
          <Input id="patientName" {...register('patientName')} />
          {errors.patientName && <p className="text-xs text-destructive mt-1">{errors.patientName.message}</p>}
        </div>
        <div>
          <Label htmlFor="patientId">Patient ID (Optional)</Label>
          <Input id="patientId" {...register('patientId')} />
        </div>
        <div>
          <Label htmlFor="date">Visit Date</Label>
          <Input id="date" type="date" {...register('date')} />
          {errors.date && <p className="text-xs text-destructive mt-1">{errors.date.message}</p>}
        </div>
        <div>
          <Label htmlFor="reason">Reason for Visit</Label>
          <Textarea id="reason" {...register('reason')} />
          {errors.reason && <p className="text-xs text-destructive mt-1">{errors.reason.message}</p>}
        </div>
        <div>
          <Label htmlFor="treatmentsPerformedStr">Treatments Performed (comma-separated)</Label>
          <Textarea id="treatmentsPerformedStr" {...register('treatmentsPerformedStr')} placeholder="e.g., Cleaning, X-Ray, Filling" />
          {errors.treatmentsPerformedStr && <p className="text-xs text-destructive mt-1">{errors.treatmentsPerformedStr.message}</p>}
        </div>
        <div>
          <Label htmlFor="clinicianNotes">Clinician Notes (Optional)</Label>
          <Textarea id="clinicianNotes" {...register('clinicianNotes')} />
        </div>
        <div>
          <Label htmlFor="totalBillAmount">Total Bill Amount</Label>
          <Input id="totalBillAmount" type="number" step="0.01" {...register('totalBillAmount')} />
          {errors.totalBillAmount && <p className="text-xs text-destructive mt-1">{errors.totalBillAmount.message}</p>}
        </div>
        <div>
          <Label htmlFor="status">Visit Status</Label>
          <Controller
            name="status"
            control={control}
            render={({ field }) => (
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <SelectTrigger id="status">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(VisitStatus).map(statusVal => (
                    <SelectItem key={statusVal} value={statusVal}>{statusVal}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {errors.status && <p className="text-xs text-destructive mt-1">{errors.status.message}</p>}
        </div>
        <div className="flex items-center space-x-2">
          <Controller
            name="followUpRequired"
            control={control}
            render={({ field }) => (
              <Checkbox
                id="followUpRequired"
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            )}
          />
          <Label htmlFor="followUpRequired">Follow-up Required?</Label>
        </div>
        {followUpSelected && (
          <div>
            <Label htmlFor="nextAppointmentDate">Next Appointment Date</Label>
            <Input id="nextAppointmentDate" type="date" {...register('nextAppointmentDate')} />
            {errors.nextAppointmentDate && <p className="text-xs text-destructive mt-1">{errors.nextAppointmentDate.message}</p>}
          </div>
        )}
      </CardContent>
      <DialogFooter className="p-4 border-t">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>Cancel</Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</> : 'Save Visit'}
        </Button>
      </DialogFooter>
    </form>
  );
}
