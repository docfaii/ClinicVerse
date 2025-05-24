
'use client';

import { useEffect, useState } from 'react';
import { useForm, Controller, useFieldArray, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DialogFooter } from '@/components/ui/dialog';
import { PlusCircle, Trash2, Loader2 } from 'lucide-react';
import type { InventoryOrder, InventoryOrderItem, InventoryItem as MainInventoryItem, DropdownOptionDisplayItem, InventoryOrderStatus as OrderStatusEnum } from '@/types';
import { InventoryOrderStatus } from '@/types';

const orderItemSchema = z.object({
  inventoryItemId: z.string().min(1, 'Item selection is required.'),
  itemName: z.string().optional(),
  quantityOrdered: z.preprocess(
    (val) => parseInt(z.string().parse(val), 10),
    z.number().min(1, 'Quantity must be at least 1.')
  ),
  costPerItem: z.preprocess(
    (val) => parseFloat(z.string().parse(val) || "0"), // Ensure empty string becomes 0
    z.number().min(0, 'Cost must be zero or a positive number.') // Allow 0
  ),
});

const inventoryOrderSchema = z.object({
  orderNumber: z.string().min(1, 'Order number is required.'),
  supplierId: z.string().min(1, 'Supplier is required.'),
  orderDate: z.string().refine((val) => !isNaN(Date.parse(val)), { message: 'Invalid order date.' }),
  expectedDeliveryDate: z.string().optional().refine((val) => !val || !isNaN(Date.parse(val)), { message: 'Invalid expected delivery date.' }),
  status: z.nativeEnum(InventoryOrderStatus),
  items: z.array(orderItemSchema).min(1, 'Order must have at least one item.'),
  notes: z.string().optional(),
});

export type InventoryOrderFormInputs = z.infer<typeof inventoryOrderSchema>;
export type InventoryOrderItemFormInputs = z.infer<typeof orderItemSchema>;


interface AddEditInventoryOrderFormProps {
  order: InventoryOrder | null;
  suppliersList: DropdownOptionDisplayItem[];
  inventoryItemsList: MainInventoryItem[];
  onSave: (orderData: InventoryOrder) => Promise<void> | void;
  onCancel: () => void;
}

export default function AddEditInventoryOrderForm({
  order,
  suppliersList,
  inventoryItemsList,
  onSave,
  onCancel,
}: AddEditInventoryOrderFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register, handleSubmit, control, reset, watch, formState: { errors } } = useForm<InventoryOrderFormInputs>({
    resolver: zodResolver(inventoryOrderSchema),
    defaultValues: {
      orderNumber: order?.orderNumber || '',
      supplierId: order?.supplierId || '',
      orderDate: order ? new Date(order.orderDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      expectedDeliveryDate: order?.expectedDeliveryDate ? new Date(order.expectedDeliveryDate).toISOString().split('T')[0] : '',
      status: order?.status || InventoryOrderStatus.Draft,
      items: order?.items.map(item => ({
        inventoryItemId: item.inventoryItemId,
        itemName: item.itemName,
        quantityOrdered: item.quantityOrdered,
        costPerItem: item.costPerItem,
      })) || [{ inventoryItemId: '', quantityOrdered: 1, costPerItem: 0 }],
      notes: order?.notes || '',
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items',
  });

  useEffect(() => {
    if (order) {
      const defaultItems = order.items.length > 0
        ? order.items.map(item => ({
            inventoryItemId: item.inventoryItemId,
            itemName: inventoryItemsList.find(i => i.id === item.inventoryItemId)?.name || 'Unknown Item',
            quantityOrdered: item.quantityOrdered,
            costPerItem: item.costPerItem,
          }))
        : [{ inventoryItemId: '', itemName: '', quantityOrdered: 1, costPerItem: 0 }];

      reset({
        orderNumber: order.orderNumber,
        supplierId: order.supplierId,
        orderDate: new Date(order.orderDate).toISOString().split('T')[0],
        expectedDeliveryDate: order.expectedDeliveryDate ? new Date(order.expectedDeliveryDate).toISOString().split('T')[0] : '',
        status: order.status,
        items: defaultItems,
        notes: order.notes || '',
      });
    } else {
      reset({
        orderNumber: `PO-${Date.now().toString().slice(-6)}`,
        supplierId: '',
        orderDate: new Date().toISOString().split('T')[0],
        expectedDeliveryDate: '',
        status: InventoryOrderStatus.Draft,
        items: [{ inventoryItemId: '', itemName: '', quantityOrdered: 1, costPerItem: 0 }],
        notes: '',
      });
    }
  }, [order, reset, inventoryItemsList]);

  const watchedItems = watch('items');

  const calculateTotalOrderCost = () => {
    return watchedItems.reduce((total, item) => {
      const quantity = Number(item.quantityOrdered) || 0;
      const cost = Number(item.costPerItem) || 0;
      return total + (quantity * cost);
    }, 0);
  };

  const onSubmitHandler: SubmitHandler<InventoryOrderFormInputs> = async (data) => {
    setIsSubmitting(true);
    const totalCost = data.items.reduce((sum, item) => sum + (item.quantityOrdered * item.costPerItem), 0);

    const processedOrderItems: InventoryOrderItem[] = data.items.map((item, index) => ({
      id: order?.items[index]?.id || `new-item-${Date.now()}-${index}`,
      inventoryItemId: item.inventoryItemId,
      itemName: inventoryItemsList.find(i => i.id === item.inventoryItemId)?.name || 'Unknown Item',
      quantityOrdered: item.quantityOrdered,
      costPerItem: item.costPerItem,
      quantityReceived: order?.items[index]?.quantityReceived || 0,
    }));

    const finalOrderData: InventoryOrder = {
      ...(order || { id: `ord-${Date.now()}`, createdAt: new Date().toISOString() }),
      orderNumber: data.orderNumber,
      supplierId: data.supplierId,
      orderDate: new Date(data.orderDate).toISOString(),
      expectedDeliveryDate: data.expectedDeliveryDate ? new Date(data.expectedDeliveryDate).toISOString() : undefined,
      status: data.status,
      items: processedOrderItems,
      totalCost,
      notes: data.notes,
      updatedAt: new Date().toISOString(),
    };
    try {
        await onSave(finalOrderData);
    } catch(error) {
        console.error("Error saving order:", error);
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmitHandler)}>
      <div className="space-y-4 p-4 max-h-[70vh] overflow-y-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="orderNumber">Order Number</Label>
            <Input id="orderNumber" {...register('orderNumber')} />
            {errors.orderNumber && <p className="text-xs text-destructive mt-1">{errors.orderNumber.message}</p>}
          </div>
          <div>
            <Label htmlFor="supplierId">Supplier</Label>
            <Controller
              name="supplierId"
              control={control}
              render={({ field }) => (
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger id="supplierId"><SelectValue placeholder="Select supplier" /></SelectTrigger>
                  <SelectContent>
                    {suppliersList.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.supplierId && <p className="text-xs text-destructive mt-1">{errors.supplierId.message}</p>}
          </div>
          <div>
            <Label htmlFor="orderDate">Order Date</Label>
            <Input id="orderDate" type="date" {...register('orderDate')} />
            {errors.orderDate && <p className="text-xs text-destructive mt-1">{errors.orderDate.message}</p>}
          </div>
          <div>
            <Label htmlFor="expectedDeliveryDate">Expected Delivery Date (Optional)</Label>
            <Input id="expectedDeliveryDate" type="date" {...register('expectedDeliveryDate')} />
            {errors.expectedDeliveryDate && <p className="text-xs text-destructive mt-1">{errors.expectedDeliveryDate.message}</p>}
          </div>
          <div>
            <Label htmlFor="status">Status</Label>
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger id="status"><SelectValue placeholder="Select status" /></SelectTrigger>
                  <SelectContent>
                    {Object.values(InventoryOrderStatus).map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.status && <p className="text-xs text-destructive mt-1">{errors.status.message}</p>}
          </div>
        </div>

        <div className="space-y-3 pt-4">
          <Label className="text-lg font-medium">Order Items</Label>
          {fields.map((field, index) => (
            <div key={field.id} className="grid grid-cols-1 sm:grid-cols-[2fr_1fr_1fr_auto] gap-3 items-end p-3 border rounded-md bg-muted/30">
              <div className="col-span-full sm:col-span-1">
                <Label htmlFor={`items.${index}.inventoryItemId`}>Item</Label>
                <Controller
                  name={`items.${index}.inventoryItemId`}
                  control={control}
                  render={({ field: controllerField }) => (
                    <Select onValueChange={controllerField.onChange} value={controllerField.value}>
                      <SelectTrigger><SelectValue placeholder="Select item" /></SelectTrigger>
                      <SelectContent>
                        {inventoryItemsList.map(item => (
                          <SelectItem key={item.id} value={item.id}>{item.name} (Stock: {item.quantity})</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.items?.[index]?.inventoryItemId && <p className="text-xs text-destructive mt-1">{errors.items[index].inventoryItemId?.message}</p>}
              </div>
              <div>
                <Label htmlFor={`items.${index}.quantityOrdered`}>Quantity</Label>
                <Input
                  id={`items.${index}.quantityOrdered`}
                  type="number"
                  min="1"
                  {...register(`items.${index}.quantityOrdered`)}
                />
                {errors.items?.[index]?.quantityOrdered && <p className="text-xs text-destructive mt-1">{errors.items[index].quantityOrdered?.message}</p>}
              </div>
              <div>
                <Label htmlFor={`items.${index}.costPerItem`}>Cost/Item</Label>
                <Input
                  id={`items.${index}.costPerItem`}
                  type="number"
                  step="0.01"
                  min="0"
                  {...register(`items.${index}.costPerItem`)}
                />
                {errors.items?.[index]?.costPerItem && <p className="text-xs text-destructive mt-1">{errors.items[index].costPerItem?.message}</p>}
              </div>
              <Button type="button" variant="destructive" size="icon" onClick={() => remove(index)} title="Remove Item" className="self-end h-9 w-9">
                <Trash2 className="h-4 w-4" />
              </Button>
              <div className="col-span-full text-sm text-muted-foreground">
                Line Subtotal: ${((Number(watchedItems[index]?.quantityOrdered) || 0) * (Number(watchedItems[index]?.costPerItem) || 0)).toFixed(2)}
              </div>
            </div>
          ))}
          {errors.items && typeof errors.items === 'object' && 'message' in errors.items && <p className="text-xs text-destructive mt-1">{errors.items.message as string}</p>}

          <Button type="button" variant="outline" onClick={() => append({ inventoryItemId: '', quantityOrdered: 1, costPerItem: 0 })}>
            <PlusCircle className="mr-2 h-4 w-4" /> Add Item to Order
          </Button>
        </div>

        <div className="pt-4">
            <Label htmlFor="notes">Notes (Optional)</Label>
            <Textarea id="notes" {...register('notes')} />
        </div>

        <div className="text-right font-semibold text-lg pt-4">
          Grand Total: ${calculateTotalOrderCost().toFixed(2)}
        </div>

      </div>
      <DialogFooter className="p-4 border-t">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>Cancel</Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</> : 'Save Order'}
        </Button>
      </DialogFooter>
    </form>
  );
}
