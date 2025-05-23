
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { PlusCircle, Archive, PackageSearch, AlertTriangle, Edit, Trash2, Settings2, Search, ArrowUpDown, ArrowUp, ArrowDown, ShoppingCart, Eye, CheckCircle2 } from "lucide-react";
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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import AddEditInventoryOrderForm from "@/components/inventory/AddEditInventoryOrderForm";
import { useToast } from "@/hooks/use-toast";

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

interface ReceptionItemData {
  inventoryOrderItemId: string; // Corresponds to InventoryOrderItem.id
  inventoryItemId: string; // Corresponds to InventoryItem.id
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

  // Dialog states for Orders
  const [isAddEditOrderDialogOpen, setIsAddEditOrderDialogOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<InventoryOrder | null>(null);
  const [isViewOrderDialogOpen, setIsViewOrderDialogOpen] = useState(false);
  const [viewingOrder, setViewingOrder] = useState<InventoryOrder | null>(null);

  // State for Mark as Received Dialog
  const [isMarkAsReceivedDialogOpen, setIsMarkAsReceivedDialogOpen] = useState(false);
  const [orderBeingMarkedAsReceived, setOrderBeingMarkedAsReceived] = useState<InventoryOrder | null>(null);
  const [receptionFormData, setReceptionFormData] = useState<ReceptionFormData>({
    receiveDate: new Date().toISOString().split('T')[0],
    notes: '',
    items: [],
  });


  useEffect(() => {
    setMounted(true);
    setInvoiceProviders(getInvoiceProviders());
  }, []);

  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([
    { id: "item1", name: "Dental Masks", quantity: 150, maxStock: 200, unit: "boxes", lowStockThreshold: 20, imageUrl: "https://placehold.co/80x80", imageHint: "medical masks" },
    { id: "item2", name: "Gloves (Medium)", quantity: 80, maxStock: 100, unit: "boxes", lowStockThreshold: 15, imageUrl: "https://placehold.co/80x80", imageHint: "medical gloves" },
    { id: "item3", name: "Anesthetic Solution", quantity: 15, maxStock: 50, unit: "vials", lowStockThreshold: 10, imageUrl: "https://placehold.co/80x80", imageHint: "medical vials" },
    { id: "item4", name: "Cotton Rolls", quantity: 250, maxStock: 300, unit: "packs", lowStockThreshold: 50, imageUrl: "https://placehold.co/80x80", imageHint: "dental supplies" },
    { id: "item5", name: "Composite Resin A2", quantity: 5, maxStock: 20, unit: "syringes", lowStockThreshold: 5, imageUrl: "https://placehold.co/80x80", imageHint: "dental material" },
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
        if (sortConfigOrders.key === 'orderDate' || sortConfigOrders.key === 'expectedDeliveryDate') {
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
    setEditingOrder(order);
    setIsAddEditOrderDialogOpen(true);
  };
  const handleViewOrderDetails = (order: InventoryOrder) => {
    setViewingOrder(order);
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
    if (!canManageInventory) return;
    if (editingOrder) {
      setInventoryOrders(prev => prev.map(o => o.id === orderData.id ? orderData : o));
      toast({ title: "Order Updated", description: `Order ${orderData.orderNumber} has been updated.`});
    } else {
      setInventoryOrders(prev => [orderData, ...prev]);
      toast({ title: "Order Added", description: `New order ${orderData.orderNumber} has been added.`});
    }
    setIsAddEditOrderDialogOpen(false);
    setEditingOrder(null);
  };

  const handleOpenMarkAsReceivedDialog = (order: InventoryOrder) => {
    if (!canManageInventory) return;
    setOrderBeingMarkedAsReceived(order);
    const initialReceptionItems = order.items.map(item => ({
      inventoryOrderItemId: item.id,
      inventoryItemId: item.inventoryItemId,
      itemName: item.itemName,
      quantityOrdered: item.quantityOrdered,
      quantityAlreadyReceived: item.quantityReceived,
      quantityNewlyReceived: Math.max(0, item.quantityOrdered - item.quantityReceived), // Default to remaining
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
    if (isNaN(newlyReceivedQty)) return; // Or handle error

    setReceptionFormData(prev => ({
      ...prev,
      items: prev.items.map(item =>
        item.inventoryOrderItemId === inventoryOrderItemId
          ? { ...item, quantityNewlyReceived: newlyReceivedQty }
          : item
      ),
    }));
  };

  const handleConfirmReception = () => {
    if (!orderBeingMarkedAsReceived || !canManageInventory) return;

    let allItemsFullyReceived = true;
    let anyItemReceivedInThisBatch = false;

    // Client-side validation before proceeding
    for (const receptionItem of receptionFormData.items) {
      if (receptionItem.quantityNewlyReceived < 0) {
        toast({ title: "Validation Error", description: `Newly received quantity for ${receptionItem.itemName} cannot be negative.`, variant: "destructive" });
        return;
      }
      if (receptionItem.quantityAlreadyReceived + receptionItem.quantityNewlyReceived > receptionItem.quantityOrdered) {
        toast({ title: "Validation Error", description: `Total received quantity for ${receptionItem.itemName} cannot exceed quantity ordered.`, variant: "destructive" });
        return;
      }
      if (receptionItem.quantityNewlyReceived > 0) {
        anyItemReceivedInThisBatch = true;
      }
    }

    if (!anyItemReceivedInThisBatch && receptionFormData.items.length > 0) {
        toast({ title: "No Items Received", description: "Please enter quantities for items being received.", variant: "destructive" });
        // Optionally keep the dialog open, or close if preferred
        // setIsMarkAsReceivedDialogOpen(false);
        // setOrderBeingMarkedAsReceived(null);
        return;
    }


    const updatedInventoryItems = [...inventoryItems];
    const updatedOrderItems = orderBeingMarkedAsReceived.items.map(orderItem => {
      const receptionDetail = receptionFormData.items.find(rf => rf.inventoryOrderItemId === orderItem.id);
      let newQuantityReceived = orderItem.quantityReceived;

      if (receptionDetail && receptionDetail.quantityNewlyReceived > 0) {
        newQuantityReceived += receptionDetail.quantityNewlyReceived;

        // Update main inventory item stock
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
  };


  const getOrderStatusBadgeVariant = (status: InventoryOrderStatus) => {
    switch (status) {
      case InventoryOrderStatus.Received: return 'bg-green-500/20 text-green-700 border-green-500';
      case InventoryOrderStatus.Ordered: return 'bg-blue-500/20 text-blue-700 border-blue-500';
      case InventoryOrderStatus.PartiallyReceived: return 'bg-yellow-500/20 text-yellow-700 border-yellow-500';
      case InventoryOrderStatus.Cancelled: return 'bg-red-500/20 text-red-700 border-red-500';
      case InventoryOrderStatus.Draft: return 'bg-gray-500/20 text-gray-700 border-gray-500';
      default: return 'border-primary text-primary';
    }
  };


  if (!mounted) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="flex items-center justify-between">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          {canManageInventory && <div className="h-10 bg-primary rounded w-36"></div>}
        </div>
         <div className="grid gap-4 md:grid-cols-2">
            <Card className="shadow-md"><CardHeader><div className="h-4 bg-muted rounded w-1/2"></div></CardHeader><CardContent><div className="h-8 bg-muted rounded w-1/3"></div></CardContent></Card>
            <Card className="shadow-md"><CardHeader><div className="h-4 bg-muted rounded w-1/2"></div></CardHeader><CardContent><div className="h-8 bg-muted rounded w-1/3"></div></CardContent></Card>
        </div>
        <div className="h-10 bg-muted rounded w-full md:w-1/3 mb-4"></div>
        <Card><CardHeader><div className="h-6 bg-muted rounded w-1/4"></div></CardHeader><CardContent><div className="h-60 bg-muted rounded"></div></CardContent></Card>
        <Card className="mt-8"><CardHeader><div className="h-6 bg-muted rounded w-1/4"></div></CardHeader><CardContent><div className="h-40 bg-muted rounded"></div></CardContent></Card>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Inventory Items Section */}
      <section>
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-6">
          <h1 className="text-3xl font-bold tracking-tight">Inventory Management</h1>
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

        <div className="flex items-center gap-2 mb-4">
          <Search className="h-5 w-5 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search by item name..."
            value={searchTermItems}
            onChange={(e) => { setSearchTermItems(e.target.value); setCurrentPageItems(1);}}
            className="max-w-sm"
          />
        </div>

        {paginatedItems.length > 0 ? (
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Inventory Item List</CardTitle>
              <CardDescription>Current stock levels and details.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[80px]">Image</TableHead>
                    {createSortableHeaderItems('name', 'Item Name')}
                    {createSortableHeaderItems('quantity', 'Quantity')}
                    <TableHead>Max Stock</TableHead>
                    <TableHead>Unit</TableHead>
                    <TableHead>Stock Level</TableHead>
                    {canManageInventory && <TableHead className="text-right">Actions</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedItems.map((item) => {
                    const stockPercentage = (item.quantity / item.maxStock) * 100;
                    const isLowStock = item.quantity < item.lowStockThreshold;
                    return (
                      <TableRow key={item.id} className="hover:bg-muted/50">
                        <TableCell>
                          <Image
                            src={item.imageUrl}
                            alt={item.name}
                            width={50}
                            height={50}
                            className="rounded-md object-cover"
                            data-ai-hint={item.imageHint}
                          />
                        </TableCell>
                        <TableCell className="font-medium">{item.name}</TableCell>
                        <TableCell className={`font-semibold ${isLowStock ? 'text-destructive' : ''}`}>{item.quantity}</TableCell>
                        <TableCell>{item.maxStock}</TableCell>
                        <TableCell>{item.unit}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                             <Progress value={stockPercentage} className={`h-2 w-full ${isLowStock ? '[&>div]:bg-destructive' : ''}`} />
                             <span className="text-xs text-muted-foreground">{stockPercentage.toFixed(0)}%</span>
                          </div>
                          {isLowStock && <p className="text-xs text-destructive mt-1">Low Stock!</p>}
                        </TableCell>
                        {canManageInventory && (
                          <TableCell className="text-right">
                            <Button variant="ghost" size="icon" onClick={() => handleEditItem(item)} title="Edit Item">
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => handleAdjustStock(item)} title="Adjust Stock">
                              <Settings2 className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => handleDeleteItem(item.id)} className="text-destructive hover:text-destructive" title="Delete Item">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        )}
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        ) : (
           <Card className="text-center p-8 shadow-md">
            <Archive className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <CardTitle className="text-xl mb-2">No Inventory Items Found</CardTitle>
            <p className="text-muted-foreground mb-4">
              {searchTermItems ? "No items match your search." : "Start by adding a new inventory item."}
            </p>
            {!searchTermItems && canManageInventory && (
              <Button onClick={handleAddItem}>
                  <PlusCircle className="mr-2 h-4 w-4" /> Add First Item
              </Button>
            )}
          </Card>
        )}

        {paginatedItems.length > 0 && totalPagesItems > 1 && (
          <div className="flex items-center justify-between mt-4">
            <p className="text-sm text-muted-foreground">
              Showing {((currentPageItems - 1) * ITEMS_PER_PAGE_ITEMS) + 1} to {Math.min(currentPageItems * ITEMS_PER_PAGE_ITEMS, filteredAndSortedItems.length)} of {filteredAndSortedItems.length} items.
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
        )}
        {paginatedItems.length > 0 && totalPagesItems > 1 && <p className="text-xs text-muted-foreground text-center mt-2">Page {currentPageItems} of {totalPagesItems}</p>}
      </section> {/* End Inventory Items Section */}

      {/* Inventory Orders Section */}
      <section className="mt-12">
        <Card className="shadow-lg">
          <CardHeader className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2 text-2xl"><ShoppingCart /> Inventory Orders</CardTitle>
              <CardDescription>Manage purchase orders for inventory restocking.</CardDescription>
            </div>
             <div className="flex items-center gap-2 w-full md:w-auto">
                <Search className="h-5 w-5 text-muted-foreground" />
                <Input
                    type="text"
                    placeholder="Search orders..."
                    value={searchTermOrders}
                    onChange={(e) => { setSearchTermOrders(e.target.value); setCurrentPageOrders(1);}}
                    className="max-w-xs"
                />
            </div>
            {canManageInventory && (
              <Button onClick={handleAddNewOrder} className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Add New Order
              </Button>
            )}
          </CardHeader>
          <CardContent>
            {paginatedOrders.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    {createSortableHeaderOrders('orderNumber', 'Order #')}
                    {createSortableHeaderOrders('supplierName', 'Supplier')}
                    {createSortableHeaderOrders('orderDate', 'Order Date')}
                    {createSortableHeaderOrders('expectedDeliveryDate', 'Expected Delivery')}
                    {createSortableHeaderOrders('status', 'Status')}
                    {createSortableHeaderOrders('totalCost', 'Total Cost', 'text-right')}
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedOrders.map((order) => {
                    const originalOrder = inventoryOrders.find(o => o.id === order.id)!;
                    const canMarkReceived = canManageInventory && (originalOrder.status === InventoryOrderStatus.Ordered || originalOrder.status === InventoryOrderStatus.PartiallyReceived);
                    return (
                    <TableRow key={order.id} className="hover:bg-muted/50">
                      <TableCell className="font-medium">{order.orderNumber}</TableCell>
                      <TableCell>{order.supplierName}</TableCell>
                      <TableCell>{new Date(order.orderDate).toLocaleDateString()}</TableCell>
                      <TableCell>{order.expectedDeliveryDate ? new Date(order.expectedDeliveryDate).toLocaleDateString() : 'N/A'}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={getOrderStatusBadgeVariant(order.status)}>
                          {order.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-semibold">${order.totalCost.toFixed(2)}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" onClick={() => handleViewOrderDetails(originalOrder)} title="View Details">
                           <Eye className="h-4 w-4" />
                        </Button>
                        {canManageInventory && (
                          <>
                          {canMarkReceived && (
                            <Button variant="ghost" size="icon" onClick={() => handleOpenMarkAsReceivedDialog(originalOrder)} title="Mark as Received">
                              <CheckCircle2 className="h-4 w-4 text-green-600" />
                            </Button>
                          )}
                          <Button variant="ghost" size="icon" onClick={() => handleEditOrder(originalOrder)} title="Edit Order" disabled={order.status === InventoryOrderStatus.Received || order.status === InventoryOrderStatus.Cancelled}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDeleteOrder(order.id)} className="text-destructive hover:text-destructive" title="Delete Order" disabled={order.status === InventoryOrderStatus.Received}>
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
              <div className="text-center p-8">
                <ShoppingCart className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">
                  {searchTermOrders ? "No orders match your search." : "No inventory orders found."}
                  {canManageInventory && !searchTermOrders ? " Start by adding a new order." : ""}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
        {paginatedOrders.length > 0 && totalPagesOrders > 1 && (
          <div className="flex items-center justify-between mt-4">
            <p className="text-sm text-muted-foreground">
              Showing {((currentPageOrders - 1) * ITEMS_PER_PAGE_ORDERS) + 1} to {Math.min(currentPageOrders * ITEMS_PER_PAGE_ORDERS, filteredAndSortedOrders.length)} of {filteredAndSortedOrders.length} orders.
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
        )}
        {paginatedOrders.length > 0 && totalPagesOrders > 1 && <p className="text-xs text-muted-foreground text-center mt-2">Page {currentPageOrders} of {totalPagesOrders}</p>}
      </section>

      {/* Add/Edit Inventory Order Dialog */}
      <Dialog open={isAddEditOrderDialogOpen} onOpenChange={(isOpen) => {
        setIsAddEditOrderDialogOpen(isOpen);
        if (!isOpen) setEditingOrder(null);
      }}>
        <DialogContent className="sm:max-w-[700px] md:max-w-[800px] lg:max-w-[900px]">
          <DialogHeader>
            <DialogTitle>{editingOrder ? "Edit Inventory Order" : "Add New Inventory Order"}</DialogTitle>
            <DialogDescription>
              {editingOrder ? `Update details for order ${editingOrder.orderNumber}.` : "Enter details for the new inventory purchase order."}
            </DialogDescription>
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

      {/* View Order Details Dialog */}
      <Dialog open={isViewOrderDialogOpen} onOpenChange={(isOpen) => {
          setIsViewOrderDialogOpen(isOpen);
          if (!isOpen) setViewingOrder(null);
      }}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Order Details: {viewingOrder?.orderNumber}</DialogTitle>
            <DialogDescription>
              Summary of the selected inventory order.
            </DialogDescription>
          </DialogHeader>
          {viewingOrder && (
            <div className="space-y-4 py-4 max-h-[70vh] overflow-y-auto">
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
                <p><Badge variant="outline" className={getOrderStatusBadgeVariant(viewingOrder.status)}>{viewingOrder.status}</Badge></p>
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
          <DialogFooter className="pt-4">
            <Button variant="outline" onClick={() => setIsViewOrderDialogOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Mark Order as Received Dialog */}
      <Dialog open={isMarkAsReceivedDialogOpen} onOpenChange={(isOpen) => {
        if (!isOpen) {
          setOrderBeingMarkedAsReceived(null);
          setReceptionFormData({ receiveDate: new Date().toISOString().split('T')[0], notes: '', items: [] });
        }
        setIsMarkAsReceivedDialogOpen(isOpen);
      }}>
        <DialogContent className="sm:max-w-[700px] md:max-w-[800px]">
          <DialogHeader>
            <DialogTitle>Mark Order Received: {orderBeingMarkedAsReceived?.orderNumber}</DialogTitle>
            <DialogDescription>
              Confirm quantities received for each item in this order. Stock levels will be updated.
            </DialogDescription>
          </DialogHeader>
          {orderBeingMarkedAsReceived && (
            <div className="space-y-4 py-4 max-h-[70vh] overflow-y-auto">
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
                {receptionFormData.items.map((item, index) => (
                  <Card key={item.inventoryOrderItemId} className="p-3 bg-muted/50">
                    <div className="grid grid-cols-1 md:grid-cols-[2fr_1fr_1fr_1fr] gap-2 items-center">
                      <p className="font-medium">{item.itemName}</p>
                      <p className="text-sm">Ordered: {item.quantityOrdered}</p>
                      <p className="text-sm">Received: {item.quantityAlreadyReceived}</p>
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
          <DialogFooter className="pt-4 border-t">
            <Button variant="outline" onClick={() => setIsMarkAsReceivedDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleConfirmReception} disabled={!orderBeingMarkedAsReceived}>Confirm Reception</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
}

    