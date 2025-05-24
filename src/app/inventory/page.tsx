
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { PlusCircle, Archive, PackageSearch, AlertTriangle, Edit, Trash2, Settings2, Search, ArrowUpDown, ArrowUp, ArrowDown, ShoppingCart, Eye, CheckCircle2, Loader2 } from "lucide-react";
import Image from "next/image";
import { useAuth } from "@/context/AuthContext";
import { UserRole, type InventoryItem, type InventoryOrder, InventoryOrderStatus, type DropdownOptionDisplayItem, type InventoryOrderItem } from "@/types";
import { useState, useEffect, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { initialDropdownCategories } from '@/app/settings/page';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription as DialogDescriptionComponent, DialogFooter as DialogFooterComponent } from "@/components/ui/dialog";
import AddEditInventoryOrderForm from "@/components/inventory/AddEditInventoryOrderForm";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";


const ITEMS_PER_PAGE_ITEMS = 5;
const ITEMS_PER_PAGE_ORDERS = 5;

type SortableInventoryKeys = keyof InventoryItem;
type ItemSortConfig = {
  key: SortableInventoryKeys;
  direction: 'ascending' | 'descending';
} | null;

type SortableOrderKeys = keyof InventoryOrder | 'supplierName';
type OrderSortConfig = {
  key: SortableOrderKeys;
  direction: 'ascending' | 'descending';
} | null;


const getInvoiceProviders = (): DropdownOptionDisplayItem[] => {
  const providersCategory = initialDropdownCategories.find(cat => cat.id === 'invoiceProviders');
  return providersCategory ? providersCategory.options : [];
};

const getInventoryOrderStatusStyles = (status: InventoryOrderStatus): DropdownOptionDisplayItem | undefined => {
    const statusCategory = initialDropdownCategories.find(cat => cat.id === 'inventoryOrderStatuses');
    return statusCategory?.options.find(opt => opt.id === status);
};

interface ReceptionItemData {
  inventoryOrderItemId: string;
  inventoryItemId: string;
  itemName: string;
  quantityOrdered: number;
  quantityAlreadyReceived: number;
  quantityNewlyReceived: number;
}
interface ReceptionFormData {
  receiveDate: string;
  notes: string;
  items: ReceptionItemData[];
}


export default function InventoryPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [mounted, setMounted] = useState(false);
  const [invoiceProviders, setInvoiceProviders] = useState<DropdownOptionDisplayItem[]>([]);

  const [isAddEditOrderDialogOpen, setIsAddEditOrderDialogOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<InventoryOrder | null>(null);
  const [isViewOrderDialogOpen, setIsViewOrderDialogOpen] = useState(false);
  const [viewingOrder, setViewingOrder] = useState<InventoryOrder | null>(null);

  const [isMarkAsReceivedDialogOpen, setIsMarkAsReceivedDialogOpen] = useState(false);
  const [orderBeingMarkedAsReceived, setOrderBeingMarkedAsReceived] = useState<InventoryOrder | null>(null);
  const [receptionFormData, setReceptionFormData] = useState<ReceptionFormData>({
    receiveDate: new Date().toISOString().split('T')[0],
    notes: '',
    items: [],
  });
  const [isConfirmingReception, setIsConfirmingReception] = useState(false);


  useEffect(() => {
    setMounted(true);
    setInvoiceProviders(getInvoiceProviders());
  }, []);

  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([
    { id: "item1", name: "Dental Masks", quantity: 150, maxStock: 200, unit: "boxes", lowStockThreshold: 20, imageUrl: "https://placehold.co/80x80.png", imageHint: "medical masks" },
    { id: "item2", name: "Gloves (Medium)", quantity: 80, maxStock: 100, unit: "boxes", lowStockThreshold: 15, imageUrl: "https://placehold.co/80x80.png", imageHint: "medical gloves" },
    { id: "item3", name: "Anesthetic Solution", quantity: 15, maxStock: 50, unit: "vials", lowStockThreshold: 10, imageUrl: "https://placehold.co/80x80.png", imageHint: "medical vials" },
    { id: "item4", name: "Cotton Rolls", quantity: 250, maxStock: 300, unit: "packs", lowStockThreshold: 50, imageUrl: "https://placehold.co/80x80.png", imageHint: "dental supplies" },
    { id: "item5", name: "Composite Resin A2", quantity: 5, maxStock: 20, unit: "syringes", lowStockThreshold: 5, imageUrl: "https://placehold.co/80x80.png", imageHint: "dental material" },
    { id: "item6", name: "Gauze Pads", quantity: 120, maxStock: 150, unit: "packs", lowStockThreshold: 30, imageUrl: "https://placehold.co/80x80.png", imageHint: "medical gauze" },
    { id: "item7", name: "Saliva Ejectors", quantity: 180, maxStock: 250, unit: "bags", lowStockThreshold: 40, imageUrl: "https://placehold.co/80x80.png", imageHint: "dental tools" },
    { id: "item8", name: "Disinfectant Wipes", quantity: 30, maxStock: 50, unit: "canisters", lowStockThreshold: 10, imageUrl: "https://placehold.co/80x80.png", imageHint: "cleaning supplies" },
  ]);

  const [inventoryOrders, setInventoryOrders] = useState<InventoryOrder[]>([
    {
      id: "ord1", orderNumber: "PO-2024-001", supplierId: "prov1",
      orderDate: new Date("2024-07-01").toISOString(), expectedDeliveryDate: new Date("2024-07-15").toISOString(),
      status: InventoryOrderStatus.Received, receivedDate: new Date("2024-07-14").toISOString(),
      items: [
        { id: "oi1", inventoryItemId: "item1", itemName: "Dental Masks", quantityOrdered: 10, costPerItem: 10, quantityReceived: 10 },
        { id: "oi2", inventoryItemId: "item2", itemName: "Gloves (Medium)", quantityOrdered: 5, costPerItem: 12, quantityReceived: 5 },
      ],
      totalCost: (10*10) + (5*12),
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    },
    {
      id: "ord2", orderNumber: "PO-2024-002", supplierId: "prov2",
      orderDate: new Date("2024-07-10").toISOString(), expectedDeliveryDate: new Date("2024-07-25").toISOString(),
      status: InventoryOrderStatus.Ordered,
      items: [
        { id: "oi3", inventoryItemId: "item3", itemName: "Anesthetic Solution", quantityOrdered: 20, costPerItem: 8, quantityReceived: 0 },
      ],
      totalCost: 20*8,
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    },
    {
      id: "ord3", orderNumber: "PO-2024-003", supplierId: "prov1",
      orderDate: new Date("2024-07-15").toISOString(), expectedDeliveryDate: new Date("2024-07-30").toISOString(),
      status: InventoryOrderStatus.PartiallyReceived,
      items: [
        { id: "oi4", inventoryItemId: "item4", itemName: "Cotton Rolls", quantityOrdered: 100, costPerItem: 1.5, quantityReceived: 50 },
        { id: "oi5", inventoryItemId: "item5", itemName: "Composite Resin A2", quantityOrdered: 10, costPerItem: 25, quantityReceived: 0 },
      ],
      totalCost: (100*1.5) + (10*25),
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    },
     {
      id: "ord4", orderNumber: "PO-2024-004", supplierId: "prov3",
      orderDate: new Date("2024-08-01").toISOString(), expectedDeliveryDate: new Date("2024-08-15").toISOString(),
      status: InventoryOrderStatus.Ordered,
      items: [
        { id: "oi6", inventoryItemId: "item6", itemName: "Gauze Pads", quantityOrdered: 50, costPerItem: 2, quantityReceived: 0 },
        { id: "oi7", inventoryItemId: "item7", itemName: "Saliva Ejectors", quantityOrdered: 30, costPerItem: 5, quantityReceived: 0 },
      ],
      totalCost: (50*2) + (30*5),
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    },
  ]);

  const [searchTermItems, setSearchTermItems] = useState('');
  const [sortConfigItems, setSortConfigItems] = useState<ItemSortConfig>({ key: 'name', direction: 'ascending' });
  const [currentPageItems, setCurrentPageItems] = useState(1);

  const [searchTermOrders, setSearchTermOrders] = useState('');
  const [sortConfigOrders, setSortConfigOrders] = useState<OrderSortConfig>({ key: 'orderDate', direction: 'descending' });
  const [currentPageOrders, setCurrentPageOrders] = useState(1);


  const canManageInventory = user && [UserRole.Admin, UserRole.Manager].includes(user.role);

  const filteredAndSortedItems = useMemo(() => {
    let processedItems = [...inventoryItems];
    if (searchTermItems) {
      processedItems = processedItems.filter(item =>
        item.name.toLowerCase().includes(searchTermItems.toLowerCase())
      );
    }
    if (sortConfigItems !== null) {
      processedItems.sort((a, b) => {
        let aValue: any = a[sortConfigItems.key as keyof typeof a];
        let bValue: any = b[sortConfigItems.key as keyof typeof b];
        if (aValue < bValue) return sortConfigItems.direction === 'ascending' ? -1 : 1;
        if (aValue > bValue) return sortConfigItems.direction === 'ascending' ? 1 : -1;
        return 0;
      });
    }
    return processedItems;
  }, [inventoryItems, searchTermItems, sortConfigItems]);

  const totalPagesItems = Math.ceil(filteredAndSortedItems.length / ITEMS_PER_PAGE_ITEMS);
  const paginatedItems = useMemo(() => {
    const startIndex = (currentPageItems - 1) * ITEMS_PER_PAGE_ITEMS;
    return filteredAndSortedItems.slice(startIndex, startIndex + ITEMS_PER_PAGE_ITEMS);
  }, [filteredAndSortedItems, currentPageItems]);

  const handleSortItems = (key: SortableInventoryKeys) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfigItems && sortConfigItems.key === key && sortConfigItems.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfigItems({ key, direction });
    setCurrentPageItems(1);
  };

  const renderSortIconItems = (columnKey: SortableInventoryKeys) => {
    if (!sortConfigItems || sortConfigItems.key !== columnKey) return <ArrowUpDown className="ml-1 h-3 w-3 opacity-50" />;
    if (sortConfigItems.direction === 'ascending') return <ArrowUp className="ml-1 h-3 w-3" />;
    return <ArrowDown className="ml-1 h-3 w-3" />;
  };

  const createSortableHeaderItems = (key: SortableInventoryKeys, label: string, className?: string) => (
    <TableHead className={className}>
      <Button variant="ghost" onClick={() => handleSortItems(key)} className="px-1 py-0 h-auto hover:bg-transparent font-semibold">
        {label}
        {renderSortIconItems(key)}
      </Button>
    </TableHead>
  );

  const handleAddItem = () => alert("Add New Item dialog to be implemented.");
  const handleEditItem = (item: InventoryItem) => alert(`Edit Item dialog for ${item.name} to be implemented.`);
  const handleAdjustStock = (item: InventoryItem) => alert(`Adjust Stock dialog for ${item.name} to be implemented.`);
  const handleDeleteItem = (itemId: string) => {
    if (!canManageInventory) return;
    if(confirm("Are you sure you want to delete this item?")) {
      setInventoryItems(prev => prev.filter(item => item.id !== itemId));
      toast({ title: "Item Deleted", description: "Inventory item has been removed." });
    }
  };

  const filteredAndSortedOrders = useMemo(() => {
    let processedOrders = inventoryOrders.map(order => ({
      ...order,
      supplierName: invoiceProviders.find(p => p.id === order.supplierId)?.name || 'Unknown Supplier',
    }));

    if (searchTermOrders) {
      processedOrders = processedOrders.filter(order =>
        order.orderNumber.toLowerCase().includes(searchTermOrders.toLowerCase()) ||
        (order.supplierName && order.supplierName.toLowerCase().includes(searchTermOrders.toLowerCase()))
      );
    }

    if (sortConfigOrders !== null) {
      processedOrders.sort((a, b) => {
        let aValue: any = a[sortConfigOrders.key as keyof typeof a];
        let bValue: any = b[sortConfigOrders.key as keyof typeof b];
        if (sortConfigOrders.key === 'orderDate' || sortConfigOrders.key === 'expectedDeliveryDate' || sortConfigOrders.key === 'receivedDate') {
            aValue = aValue ? new Date(aValue).getTime() : 0;
            bValue = bValue ? new Date(bValue).getTime() : 0;
        }
        if (aValue < bValue) return sortConfigOrders.direction === 'ascending' ? -1 : 1;
        if (aValue > bValue) return sortConfigOrders.direction === 'ascending' ? 1 : -1;
        return 0;
      });
    }
    return processedOrders;
  }, [inventoryOrders, invoiceProviders, searchTermOrders, sortConfigOrders]);

  const totalPagesOrders = Math.ceil(filteredAndSortedOrders.length / ITEMS_PER_PAGE_ORDERS);
  const paginatedOrders = useMemo(() => {
    const startIndex = (currentPageOrders - 1) * ITEMS_PER_PAGE_ORDERS;
    return filteredAndSortedOrders.slice(startIndex, startIndex + ITEMS_PER_PAGE_ORDERS);
  }, [filteredAndSortedOrders, currentPageOrders]);

  const handleSortOrders = (key: SortableOrderKeys) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfigOrders && sortConfigOrders.key === key && sortConfigOrders.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfigOrders({ key, direction });
    setCurrentPageOrders(1);
  };

  const renderSortIconOrders = (columnKey: SortableOrderKeys) => {
    if (!sortConfigOrders || sortConfigOrders.key !== columnKey) return <ArrowUpDown className="ml-1 h-3 w-3 opacity-50" />;
    if (sortConfigOrders.direction === 'ascending') return <ArrowUp className="ml-1 h-3 w-3" />;
    return <ArrowDown className="ml-1 h-3 w-3" />;
  };

  const createSortableHeaderOrders = (key: SortableOrderKeys, label: string, className?: string) => (
    <TableHead className={className}>
      <Button variant="ghost" onClick={() => handleSortOrders(key)} className="px-1 py-0 h-auto hover:bg-transparent font-semibold">
        {label}
        {renderSortIconOrders(key)}
      </Button>
    </TableHead>
  );

  const handleAddNewOrder = () => {
    if (!canManageInventory) return;
    setEditingOrder(null);
    setIsAddEditOrderDialogOpen(true);
  };
  const handleEditOrder = (order: InventoryOrder) => {
    if (!canManageInventory) return;
    setEditingOrder(inventoryOrders.find(o => o.id === order.id) || null);
    setIsAddEditOrderDialogOpen(true);
  };
  const handleViewOrderDetails = (order: InventoryOrder) => {
    setViewingOrder(inventoryOrders.find(o => o.id === order.id) || null);
    setIsViewOrderDialogOpen(true);
  };
  const handleDeleteOrder = (orderId: string) => {
     if (!canManageInventory) return;
     if(confirm("Are you sure you want to delete this order? This action cannot be undone.")) {
      setInventoryOrders(prev => prev.filter(order => order.id !== orderId));
      toast({ title: "Order Deleted", description: `Order ID ${orderId} has been removed.`});
    }
  };
  const handleSaveOrder = (orderData: InventoryOrder) => {
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        if (!canManageInventory) {
          resolve();
          return;
        }
        if (editingOrder) {
          setInventoryOrders(prev => prev.map(o => o.id === orderData.id ? orderData : o));
          toast({ title: "Order Updated", description: `Order ${orderData.orderNumber} has been updated.`});
        } else {
          setInventoryOrders(prev => [orderData, ...prev]);
          toast({ title: "Order Added", description: `New order ${orderData.orderNumber} has been added.`});
        }
        setIsAddEditOrderDialogOpen(false);
        setEditingOrder(null);
        resolve();
      }, 500);
    });
  };

  const handleOpenMarkAsReceivedDialog = (order: InventoryOrder) => {
    if (!canManageInventory) return;
    const currentOrder = inventoryOrders.find(o => o.id === order.id);
    if (!currentOrder) return;

    setOrderBeingMarkedAsReceived(currentOrder);
    const initialReceptionItems = currentOrder.items.map(item => ({
      inventoryOrderItemId: item.id,
      inventoryItemId: item.inventoryItemId,
      itemName: item.itemName,
      quantityOrdered: item.quantityOrdered,
      quantityAlreadyReceived: item.quantityReceived,
      quantityNewlyReceived: Math.max(0, item.quantityOrdered - item.quantityReceived),
    }));
    setReceptionFormData({
      receiveDate: new Date().toISOString().split('T')[0],
      notes: '',
      items: initialReceptionItems,
    });
    setIsMarkAsReceivedDialogOpen(true);
  };

  const handleReceptionItemChange = (inventoryOrderItemId: string, newlyReceivedQtyStr: string) => {
    const newlyReceivedQty = parseInt(newlyReceivedQtyStr, 10);
    // Allow 0, but not negative or NaN
    if (isNaN(newlyReceivedQty) || newlyReceivedQty < 0) {
       setReceptionFormData(prev => ({
        ...prev,
        items: prev.items.map(item =>
          item.inventoryOrderItemId === inventoryOrderItemId
            ? { ...item, quantityNewlyReceived: newlyReceivedQtyStr === "" ? 0 : item.quantityNewlyReceived } // Keep current if invalid or allow empty to mean 0
            : item
        ),
      }));
      return;
    }

    setReceptionFormData(prev => ({
      ...prev,
      items: prev.items.map(item =>
        item.inventoryOrderItemId === inventoryOrderItemId
          ? { ...item, quantityNewlyReceived: newlyReceivedQty }
          : item
      ),
    }));
  };

  const handleConfirmReception = async () => {
    if (!orderBeingMarkedAsReceived || !canManageInventory) return;
    setIsConfirmingReception(true);

    let allItemsFullyReceived = true;
    let anyItemReceivedInThisBatch = false;

    for (const receptionItem of receptionFormData.items) {
      if (receptionItem.quantityNewlyReceived < 0) {
        toast({ title: "Validation Error", description: `Newly received quantity for ${receptionItem.itemName} cannot be negative.`, variant: "destructive" });
        setIsConfirmingReception(false);
        return;
      }
      if (receptionItem.quantityAlreadyReceived + receptionItem.quantityNewlyReceived > receptionItem.quantityOrdered) {
        toast({ title: "Validation Error", description: `Total received quantity for ${receptionItem.itemName} cannot exceed quantity ordered.`, variant: "destructive" });
        setIsConfirmingReception(false);
        return;
      }
      if (receptionItem.quantityNewlyReceived > 0) {
        anyItemReceivedInThisBatch = true;
      }
    }

    if (!anyItemReceivedInThisBatch && receptionFormData.items.length > 0) {
        toast({ title: "No Items Received", description: "Please enter quantities for items being received or cancel.", variant: "destructive" });
        setIsConfirmingReception(false);
        return;
    }

    await new Promise(resolve => setTimeout(resolve, 700));


    const updatedInventoryItems = [...inventoryItems];
    const updatedOrderItems = orderBeingMarkedAsReceived.items.map(orderItem => {
      const receptionDetail = receptionFormData.items.find(rf => rf.inventoryOrderItemId === orderItem.id);
      let newQuantityReceived = orderItem.quantityReceived;

      if (receptionDetail && receptionDetail.quantityNewlyReceived > 0) {
        newQuantityReceived += receptionDetail.quantityNewlyReceived;
        const mainItemIndex = updatedInventoryItems.findIndex(invItem => invItem.id === orderItem.inventoryItemId);
        if (mainItemIndex !== -1) {
          updatedInventoryItems[mainItemIndex] = {
            ...updatedInventoryItems[mainItemIndex],
            quantity: updatedInventoryItems[mainItemIndex].quantity + receptionDetail.quantityNewlyReceived,
          };
        }
      }
      if (newQuantityReceived < orderItem.quantityOrdered) {
        allItemsFullyReceived = false;
      }
      return { ...orderItem, quantityReceived: newQuantityReceived };
    });

    const newOrderStatus = allItemsFullyReceived ? InventoryOrderStatus.Received : InventoryOrderStatus.PartiallyReceived;

    const updatedOrder: InventoryOrder = {
      ...orderBeingMarkedAsReceived,
      items: updatedOrderItems,
      status: newOrderStatus,
      receivedDate: newOrderStatus === InventoryOrderStatus.Received ? new Date(receptionFormData.receiveDate).toISOString() : orderBeingMarkedAsReceived.receivedDate,
      notes: orderBeingMarkedAsReceived.notes ? `${orderBeingMarkedAsReceived.notes}\nReception on ${new Date(receptionFormData.receiveDate).toLocaleDateString()}: ${receptionFormData.notes}` : `Reception on ${new Date(receptionFormData.receiveDate).toLocaleDateString()}: ${receptionFormData.notes}`,
      updatedAt: new Date().toISOString(),
    };

    setInventoryItems(updatedInventoryItems);
    setInventoryOrders(prevOrders => prevOrders.map(o => o.id === updatedOrder.id ? updatedOrder : o));

    toast({ title: "Order Reception Confirmed", description: `Order ${updatedOrder.orderNumber} status updated to ${newOrderStatus}. Stock levels adjusted.` });
    setIsMarkAsReceivedDialogOpen(false);
    setOrderBeingMarkedAsReceived(null);
    setIsConfirmingReception(false);
  };


  const getOrderStatusBadgeProps = (status: InventoryOrderStatus): { variant: BadgeProps['variant'], className: string, style?: React.CSSProperties } => {
    const styleInfo = getInventoryOrderStatusStyles(status);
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
            backgroundColor: styleInfo?.color && styleInfo.badgeStyle !== 'outline' ? `${styleInfo.color}20` : undefined, // Add alpha for background
            borderColor: styleInfo?.color ? styleInfo.color : undefined,
        }
    };
  };
  interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
    variant?: "default" | "secondary" | "destructive" | "outline" | null | undefined;
  }


  if (!mounted) {
    return (
      <div className="space-y-8">
        {/* Items Section Skeleton */}
        <section className="animate-pulse">
            <div className="flex items-center justify-between mb-6">
                <div className="flex-1">
                  <Skeleton className="h-8 w-1/3 mb-1 rounded" />
                  <Skeleton className="h-4 w-1/2 rounded" />
                </div>
                {canManageInventory && <Skeleton className="h-10 w-36 rounded-md" />}
            </div>
            <div className="grid gap-4 md:grid-cols-2 mb-6">
                <Card className="shadow-md"><CardHeader><Skeleton className="h-4 bg-muted rounded w-1/2" /></CardHeader><CardContent><Skeleton className="h-8 bg-muted rounded w-1/3" /></CardContent></Card>
                <Card className="shadow-md"><CardHeader><Skeleton className="h-4 bg-muted rounded w-1/2" /></CardHeader><CardContent><Skeleton className="h-8 bg-muted rounded w-1/3" /></CardContent></Card>
            </div>
            <Card className="shadow-lg border animate-pulse">
              <CardHeader className="border-b px-4 py-3 md:px-6 md:py-4">
                  <div className="flex items-center gap-2">
                    <Search className="h-5 w-5 text-muted-foreground" />
                    <Skeleton className="h-9 w-full max-w-sm rounded-md" />
                  </div>
              </CardHeader>
              <CardContent className="p-0">
                  <div className="space-y-2 p-4">
                      <div className="hidden md:flex justify-between py-2 border-b">
                          <Skeleton className="h-6 w-[80px]" />
                          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-6 flex-1 mx-1" />)}
                          <Skeleton className="h-6 w-[100px] mx-1" />
                      </div>
                      {[...Array(ITEMS_PER_PAGE_ITEMS)].map((_, i) => (
                          <div key={i} className="flex items-center space-x-2 md:space-x-4 p-2 md:p-4 border-b">
                              <Skeleton className="h-10 w-10 rounded-md" /> {/* Image */}
                              <Skeleton className="h-4 flex-1" />
                              <Skeleton className="h-4 flex-1" />
                              <Skeleton className="h-4 flex-1 hidden sm:block" />
                              <Skeleton className="h-4 flex-1 hidden md:block" />
                              <Skeleton className="h-4 flex-1" />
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
        </section>

        {/* Orders Section Skeleton */}
        <section className="mt-12 animate-pulse">
            <Card className="shadow-lg border">
                <CardHeader className="border-b px-4 py-3 md:px-6 md:py-4">
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                        <div><Skeleton className="h-6 w-48 mb-1 rounded" /><Skeleton className="h-4 w-64 rounded" /></div>
                        <div className="flex items-center gap-2 w-full md:w-auto"><Search className="h-5 w-5 text-muted-foreground" /><Skeleton className="h-9 w-52 rounded-md" /></div>
                        {canManageInventory && <Skeleton className="h-10 w-40 rounded-md" />}
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="space-y-2 p-4">
                        <div className="hidden md:flex justify-between py-2 border-b">
                            {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-6 flex-1 mx-1" />)}
                            <Skeleton className="h-6 w-[120px] mx-1" />
                        </div>
                        {[...Array(ITEMS_PER_PAGE_ORDERS)].map((_, i) => (
                            <div key={i} className="flex items-center space-x-2 md:space-x-4 p-2 md:p-4 border-b">
                                {[...Array(6)].map((_, j) => <Skeleton key={j} className="h-4 flex-1" />)}
                                <div className="flex gap-1 w-[120px] justify-end">
                                    <Skeleton className="h-8 w-8 rounded-md" />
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
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <section>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Inventory Management</h1>
            <CardDescription className="text-muted-foreground mt-1">Track stock levels and manage purchase orders.</CardDescription>
          </div>
          {canManageInventory && (
            <Button onClick={handleAddItem} className="w-full md:w-auto">
              <PlusCircle className="mr-2 h-4 w-4" /> Add New Item
            </Button>
          )}
        </div>

        <div className="grid gap-4 md:grid-cols-2 mb-6">
          <Card className="shadow-md">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Inventory Value</CardTitle>
              <PackageSearch className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">$12,450.00</div>
              <p className="text-xs text-muted-foreground">Estimated current value (placeholder)</p>
            </CardContent>
          </Card>
          <Card className="shadow-md">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Low Stock Items</CardTitle>
              <AlertTriangle className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {inventoryItems.filter(item => item.quantity < item.lowStockThreshold).length} Item(s)
              </div>
              <p className="text-xs text-muted-foreground">Require attention</p>
            </CardContent>
          </Card>
        </div>

        <Card className="shadow-lg border">
            <CardHeader className="border-b px-4 py-3 md:px-6 md:py-4">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <div>
                        <CardTitle className="text-xl">Inventory Item List</CardTitle>
                        <CardDescription className="mt-1">Current stock levels and details.</CardDescription>
                    </div>
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                        <Search className="h-5 w-5 text-muted-foreground" />
                        <Input
                            type="text"
                            placeholder="Search by item name..."
                            value={searchTermItems}
                            onChange={(e) => { setSearchTermItems(e.target.value); setCurrentPageItems(1);}}
                            className="max-w-sm h-9 w-full sm:w-auto"
                        />
                    </div>
                </div>
            </CardHeader>
            <CardContent className="p-0">
              {paginatedItems.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[60px] pl-4 md:pl-6">Image</TableHead>
                      {createSortableHeaderItems('name', 'Item Name')}
                      {createSortableHeaderItems('quantity', 'Quantity', "text-center")}
                      <TableHead className="hidden md:table-cell text-center">Max Stock</TableHead>
                      <TableHead className="hidden sm:table-cell">Unit</TableHead>
                      <TableHead className="min-w-[150px]">Stock Level</TableHead>
                      {canManageInventory && <TableHead className="text-right pr-4 md:pr-6 w-[120px]">Actions</TableHead>}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedItems.map((item) => {
                      const stockPercentage = item.maxStock > 0 ? (item.quantity / item.maxStock) * 100 : 0;
                      const isLowStock = item.quantity < item.lowStockThreshold;
                      return (
                        <TableRow key={item.id} className="hover:bg-muted/50">
                          <TableCell className="pl-4 md:pl-6">
                            <Image
                              src={item.imageUrl}
                              alt={item.name}
                              width={40}
                              height={40}
                              className="rounded-md object-cover"
                              data-ai-hint={item.imageHint}
                            />
                          </TableCell>
                          <TableCell className="font-medium">{item.name}</TableCell>
                          <TableCell className={`font-semibold text-center ${isLowStock ? 'text-destructive' : ''}`}>{item.quantity}</TableCell>
                          <TableCell className="hidden md:table-cell text-center">{item.maxStock}</TableCell>
                          <TableCell className="hidden sm:table-cell">{item.unit}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                               <Progress value={stockPercentage} className={`h-2 w-full ${isLowStock ? '[&>div]:bg-destructive' : ''}`} />
                               <span className="text-xs text-muted-foreground w-8 text-right">{stockPercentage.toFixed(0)}%</span>
                            </div>
                            {isLowStock && <p className="text-xs text-destructive mt-1">Low Stock!</p>}
                          </TableCell>
                          {canManageInventory && (
                            <TableCell className="text-right pr-4 md:pr-6">
                              <Button variant="ghost" size="icon" onClick={() => handleEditItem(item)} title="Edit Item" className="h-8 w-8">
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="icon" onClick={() => handleAdjustStock(item)} title="Adjust Stock" className="h-8 w-8">
                                <Settings2 className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="icon" onClick={() => handleDeleteItem(item.id)} className="text-destructive hover:text-destructive h-8 w-8" title="Delete Item">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          )}
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              ) : (
                 <div className="text-center p-8 min-h-[200px] flex flex-col items-center justify-center">
                  <Archive className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                  <CardTitle className="text-xl mb-2">No Inventory Items Found</CardTitle>
                  <CardDescription className="text-muted-foreground mb-4">
                    {searchTermItems ? "No items match your search." : "Start by adding a new inventory item."}
                  </CardDescription>
                  {!searchTermItems && canManageInventory && (
                    <Button onClick={handleAddItem}>
                        <PlusCircle className="mr-2 h-4 w-4" /> Add First Item
                    </Button>
                  )}
                </div>
              )}
            </CardContent>
            {paginatedItems.length > 0 && totalPagesItems > 1 && (
              <CardFooter className="border-t px-4 py-3 md:px-6 md:py-4">
                <div className="flex items-center justify-between w-full">
                  <p className="text-sm text-muted-foreground">
                    Page {currentPageItems} of {totalPagesItems}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPageItems(prev => Math.max(1, prev - 1))}
                      disabled={currentPageItems === 1}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPageItems(prev => Math.min(totalPagesItems, prev + 1))}
                      disabled={currentPageItems === totalPagesItems}
                    >
                      Next
                    </Button>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground text-center mt-2 w-full">
                  Showing {((currentPageItems - 1) * ITEMS_PER_PAGE_ITEMS) + 1} to {Math.min(currentPageItems * ITEMS_PER_PAGE_ITEMS, filteredAndSortedItems.length)} of {filteredAndSortedItems.length} items.
                </p>
              </CardFooter>
            )}
        </Card>
      </section>

      <section className="mt-10">
        <Card className="shadow-lg border">
          <CardHeader className="border-b px-4 py-3 md:px-6 md:py-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                    <CardTitle className="flex items-center gap-2 text-xl"><ShoppingCart /> Inventory Orders</CardTitle>
                    <CardDescription className="mt-1">Manage purchase orders for inventory restocking.</CardDescription>
                </div>
                 <div className="flex items-center gap-2 w-full sm:w-auto">
                    <Search className="h-5 w-5 text-muted-foreground" />
                    <Input
                        type="text"
                        placeholder="Search orders..."
                        value={searchTermOrders}
                        onChange={(e) => { setSearchTermOrders(e.target.value); setCurrentPageOrders(1);}}
                        className="max-w-xs h-9 w-full sm:w-auto"
                    />
                </div>
                {canManageInventory && (
                  <Button onClick={handleAddNewOrder} className="w-full sm:w-auto">
                    <PlusCircle className="mr-2 h-4 w-4" /> Add New Order
                  </Button>
                )}
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {paginatedOrders.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    {createSortableHeaderOrders('orderNumber', 'Order #', "pl-4 md:pl-6")}
                    {createSortableHeaderOrders('supplierName', 'Supplier', "hidden md:table-cell")}
                    {createSortableHeaderOrders('orderDate', 'Order Date', "hidden sm:table-cell")}
                    {createSortableHeaderOrders('expectedDeliveryDate', 'Expected Delivery', "hidden lg:table-cell")}
                    {createSortableHeaderOrders('status', 'Status')}
                    {createSortableHeaderOrders('totalCost', 'Total Cost', 'text-right hidden sm:table-cell')}
                    <TableHead className="text-right pr-4 md:pr-6 w-[150px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedOrders.map((order) => {
                    const originalOrder = inventoryOrders.find(o => o.id === order.id)!;
                    const canMarkReceived = canManageInventory && (originalOrder.status === InventoryOrderStatus.Ordered || originalOrder.status === InventoryOrderStatus.PartiallyReceived);
                    const badgeProps = getOrderStatusBadgeProps(order.status);
                    return (
                    <TableRow key={order.id} className="hover:bg-muted/50">
                      <TableCell className="font-medium pl-4 md:pl-6">{order.orderNumber}</TableCell>
                      <TableCell className="hidden md:table-cell">{order.supplierName}</TableCell>
                      <TableCell className="hidden sm:table-cell">{new Date(order.orderDate).toLocaleDateString()}</TableCell>
                      <TableCell className="hidden lg:table-cell">{order.expectedDeliveryDate ? new Date(order.expectedDeliveryDate).toLocaleDateString() : 'N/A'}</TableCell>
                      <TableCell>
                        <Badge variant={badgeProps.variant} className={badgeProps.className} style={badgeProps.style}>
                          {order.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-semibold hidden sm:table-cell">${order.totalCost.toFixed(2)}</TableCell>
                      <TableCell className="text-right space-x-0 pr-4 md:pr-6">
                        <Button variant="ghost" size="icon" onClick={() => handleViewOrderDetails(originalOrder)} title="View Details" className="h-8 w-8">
                           <Eye className="h-4 w-4" />
                        </Button>
                        {canManageInventory && (
                          <>
                          {canMarkReceived && (
                            <Button variant="ghost" size="icon" onClick={() => handleOpenMarkAsReceivedDialog(originalOrder)} title="Mark as Received" className="h-8 w-8">
                              <CheckCircle2 className="h-4 w-4 text-green-600" />
                            </Button>
                          )}
                          <Button variant="ghost" size="icon" onClick={() => handleEditOrder(originalOrder)} title="Edit Order" disabled={order.status === InventoryOrderStatus.Received || order.status === InventoryOrderStatus.Cancelled} className="h-8 w-8">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDeleteOrder(order.id)} className="text-destructive hover:text-destructive h-8 w-8" title="Delete Order" disabled={order.status === InventoryOrderStatus.Received}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                          </>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
                </TableBody>
              </Table>
            ) : (
              <div className="text-center p-8 min-h-[200px] flex flex-col items-center justify-center">
                <ShoppingCart className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <CardTitle className="text-xl mb-2">No Inventory Orders Found</CardTitle>
                <CardDescription className="text-muted-foreground mb-4">
                  {searchTermOrders ? "No orders match your search." : "No inventory orders found."}
                  {canManageInventory && !searchTermOrders ? " Start by adding a new order." : ""}
                </CardDescription>
                 {!searchTermOrders && canManageInventory && (
                    <Button onClick={handleAddNewOrder}>
                        <PlusCircle className="mr-2 h-4 w-4" /> Add First Order
                    </Button>
                  )}
              </div>
            )}
          </CardContent>
        {paginatedOrders.length > 0 && totalPagesOrders > 1 && (
           <CardFooter className="border-t px-4 py-3 md:px-6 md:py-4">
                <div className="flex items-center justify-between w-full">
                    <p className="text-sm text-muted-foreground">
                        Page {currentPageOrders} of {totalPagesOrders}
                    </p>
                    <div className="flex gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPageOrders(prev => Math.max(1, prev - 1))}
                        disabled={currentPageOrders === 1}
                    >
                        Previous
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPageOrders(prev => Math.min(totalPagesOrders, prev + 1))}
                        disabled={currentPageOrders === totalPagesOrders}
                    >
                        Next
                    </Button>
                    </div>
                </div>
                <p className="text-xs text-muted-foreground text-center mt-2 w-full">
                Showing {((currentPageOrders - 1) * ITEMS_PER_PAGE_ORDERS) + 1} to {Math.min(currentPageOrders * ITEMS_PER_PAGE_ORDERS, filteredAndSortedOrders.length)} of {filteredAndSortedOrders.length} orders.
                </p>
            </CardFooter>
        )}
        </Card>
      </section>

      <Dialog open={isAddEditOrderDialogOpen} onOpenChange={(isOpen) => {
        if (!isAddEditOrderDialogOpen && isOpen) {
          // Dialog is opening
        } else if (isAddEditOrderDialogOpen && !isOpen) {
          // Dialog is closing
          setEditingOrder(null);
        }
        setIsAddEditOrderDialogOpen(isOpen);
      }}>
        <DialogContent className="sm:max-w-[700px] md:max-w-[800px] lg:max-w-[900px]">
          <DialogHeader className="p-6 pb-0">
            <DialogTitle>{editingOrder ? "Edit Inventory Order" : "Add New Inventory Order"}</DialogTitle>
            <DialogDescriptionComponent className="pt-1">
              {editingOrder ? `Update details for order ${editingOrder.orderNumber}.` : "Enter details for the new inventory purchase order."}
            </DialogDescriptionComponent>
          </DialogHeader>
          <AddEditInventoryOrderForm
            order={editingOrder}
            suppliersList={invoiceProviders}
            inventoryItemsList={inventoryItems}
            onSave={handleSaveOrder}
            onCancel={() => {
              setIsAddEditOrderDialogOpen(false);
              setEditingOrder(null);
            }}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={isViewOrderDialogOpen} onOpenChange={(isOpen) => {
          setIsViewOrderDialogOpen(isOpen);
          if (!isOpen) setViewingOrder(null);
      }}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader className="p-6 pb-2">
            <DialogTitle>Order Details: {viewingOrder?.orderNumber}</DialogTitle>
            <DialogDescriptionComponent className="pt-1">
              Summary of the selected inventory order.
            </DialogDescriptionComponent>
          </DialogHeader>
          {viewingOrder && (
            <div className="space-y-4 px-6 py-2 max-h-[70vh] overflow-y-auto">
              <div>
                <Label className="font-semibold">Supplier:</Label>
                <p className="text-sm">{invoiceProviders.find(p => p.id === viewingOrder.supplierId)?.name || 'Unknown Supplier'}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="font-semibold">Order Date:</Label>
                  <p className="text-sm">{new Date(viewingOrder.orderDate).toLocaleDateString()}</p>
                </div>
                <div>
                  <Label className="font-semibold">Expected Delivery:</Label>
                  <p className="text-sm">{viewingOrder.expectedDeliveryDate ? new Date(viewingOrder.expectedDeliveryDate).toLocaleDateString() : 'N/A'}</p>
                </div>
              </div>
              <div>
                <Label className="font-semibold">Status:</Label>
                 <p><Badge
                    variant={getOrderStatusBadgeProps(viewingOrder.status).variant}
                    className={getOrderStatusBadgeProps(viewingOrder.status).className}
                    style={getOrderStatusBadgeProps(viewingOrder.status).style}
                  >{viewingOrder.status}</Badge></p>
              </div>

              <div className="space-y-2">
                <Label className="font-semibold text-lg">Items Ordered:</Label>
                {viewingOrder.items.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Item Name</TableHead>
                        <TableHead className="text-center">Qty Ordered</TableHead>
                        <TableHead className="text-center">Qty Received</TableHead>
                        <TableHead className="text-right">Cost/Item</TableHead>
                        <TableHead className="text-right">Subtotal</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {viewingOrder.items.map(item => (
                        <TableRow key={item.id}>
                          <TableCell>{item.itemName}</TableCell>
                          <TableCell className="text-center">{item.quantityOrdered}</TableCell>
                          <TableCell className="text-center">{item.quantityReceived}</TableCell>
                          <TableCell className="text-right">${item.costPerItem.toFixed(2)}</TableCell>
                          <TableCell className="text-right">${(item.quantityOrdered * item.costPerItem).toFixed(2)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <p className="text-sm text-muted-foreground">No items in this order.</p>
                )}
              </div>

              {viewingOrder.notes && (
                <div>
                  <Label className="font-semibold">Notes:</Label>
                  <p className="text-sm whitespace-pre-wrap bg-muted p-2 rounded-md">{viewingOrder.notes}</p>
                </div>
              )}

              <div className="text-right font-bold text-xl pt-4 border-t">
                Grand Total: ${viewingOrder.totalCost.toFixed(2)}
              </div>
            </div>
          )}
          <DialogFooterComponent className="p-6 pt-4 border-t">
            <Button variant="outline" onClick={() => setIsViewOrderDialogOpen(false)}>Close</Button>
          </DialogFooterComponent>
        </DialogContent>
      </Dialog>

      <Dialog open={isMarkAsReceivedDialogOpen} onOpenChange={(isOpen) => {
        if (!isOpen) {
          setOrderBeingMarkedAsReceived(null);
          setReceptionFormData({ receiveDate: new Date().toISOString().split('T')[0], notes: '', items: [] });
        }
        setIsMarkAsReceivedDialogOpen(isOpen);
      }}>
        <DialogContent className="sm:max-w-[700px] md:max-w-[800px]">
          <DialogHeader className="p-6 pb-0">
            <DialogTitle>Mark Order Received: {orderBeingMarkedAsReceived?.orderNumber}</DialogTitle>
            <DialogDescriptionComponent className="pt-1">
              Confirm quantities received for each item in this order. Stock levels will be updated.
            </DialogDescriptionComponent>
          </DialogHeader>
          {orderBeingMarkedAsReceived && (
            <div className="space-y-4 px-6 py-2 max-h-[70vh] overflow-y-auto">
              <div>
                <Label htmlFor="receiveDate">Receive Date</Label>
                <Input
                  id="receiveDate"
                  type="date"
                  value={receptionFormData.receiveDate}
                  onChange={(e) => setReceptionFormData(prev => ({ ...prev, receiveDate: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="receptionNotes">Receiving Notes (Optional)</Label>
                <Textarea
                  id="receptionNotes"
                  value={receptionFormData.notes}
                  onChange={(e) => setReceptionFormData(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="e.g., Partial shipment, 1 box damaged."
                />
              </div>

              <div className="space-y-3 pt-2">
                <Label className="text-md font-medium">Items to Receive:</Label>
                {receptionFormData.items.map((item) => (
                  <Card key={item.inventoryOrderItemId} className="p-3 bg-muted/30">
                    <div className="grid grid-cols-1 md:grid-cols-[2fr_1fr_1fr_1fr] gap-2 items-center">
                      <p className="font-medium">{item.itemName}</p>
                      <p className="text-sm text-muted-foreground">Ordered: {item.quantityOrdered}</p>
                      <p className="text-sm text-muted-foreground">So Far: {item.quantityAlreadyReceived}</p>
                      <div>
                        <Label htmlFor={`newlyReceived-${item.inventoryOrderItemId}`} className="text-xs">Now Receiving:</Label>
                        <Input
                          id={`newlyReceived-${item.inventoryOrderItemId}`}
                          type="number"
                          min="0"
                          max={item.quantityOrdered - item.quantityAlreadyReceived}
                          value={item.quantityNewlyReceived}
                          onChange={(e) => handleReceptionItemChange(item.inventoryOrderItemId, e.target.value)}
                          className="h-8"
                        />
                         {(item.quantityAlreadyReceived + item.quantityNewlyReceived) > item.quantityOrdered &&
                            <p className="text-xs text-destructive mt-1">Total received cannot exceed ordered.</p>
                         }
                         {item.quantityNewlyReceived < 0 &&
                            <p className="text-xs text-destructive mt-1">Cannot receive negative quantity.</p>
                         }
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}
          <DialogFooterComponent className="p-6 pt-4 border-t">
            <Button variant="outline" onClick={() => setIsMarkAsReceivedDialogOpen(false)} disabled={isConfirmingReception}>Cancel</Button>
            <Button onClick={handleConfirmReception} disabled={!orderBeingMarkedAsReceived || isConfirmingReception}>
              {isConfirmingReception ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Confirming...</> : 'Confirm Reception'}
            </Button>
          </DialogFooterComponent>
        </DialogContent>
      </Dialog>

    </div>
  );
}
