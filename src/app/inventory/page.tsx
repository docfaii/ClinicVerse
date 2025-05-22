
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { PlusCircle, Archive, PackageSearch, AlertTriangle, Edit, Trash2, Settings2, Search, ArrowUpDown, ArrowUp, ArrowDown, ShoppingCart } from "lucide-react";
import Image from "next/image";
import { useAuth } from "@/context/AuthContext";
import { UserRole, type InventoryItem, type InventoryOrder, InventoryOrderStatus, type DropdownOptionDisplayItem } from "@/types";
import { useState, useEffect, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { initialDropdownCategories } from '@/app/settings/page'; // For supplier lookup

const ITEMS_PER_PAGE = 5;
const ORDERS_PER_PAGE = 5;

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


export default function InventoryPage() {
  const { user } = useAuth();
  const [mounted, setMounted] = useState(false);
  const [invoiceProviders, setInvoiceProviders] = useState<DropdownOptionDisplayItem[]>([]);

  useEffect(() => {
    setMounted(true);
    setInvoiceProviders(getInvoiceProviders());
  }, []);

  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([
    { id: "1", name: "Dental Masks", quantity: 150, maxStock: 200, unit: "boxes", lowStockThreshold: 20, imageUrl: "https://placehold.co/80x80", imageHint: "medical masks" },
    { id: "2", name: "Gloves (Medium)", quantity: 80, maxStock: 100, unit: "boxes", lowStockThreshold: 15, imageUrl: "https://placehold.co/80x80", imageHint: "medical gloves" },
    { id: "3", name: "Anesthetic Solution", quantity: 15, maxStock: 50, unit: "vials", lowStockThreshold: 10, imageUrl: "https://placehold.co/80x80", imageHint: "medical vials" },
    { id: "4", name: "Cotton Rolls", quantity: 250, maxStock: 300, unit: "packs", lowStockThreshold: 50, imageUrl: "https://placehold.co/80x80", imageHint: "dental supplies" },
    { id: "5", name: "Composite Resin A2", quantity: 5, maxStock: 20, unit: "syringes", lowStockThreshold: 5, imageUrl: "https://placehold.co/80x80", imageHint: "dental material" },
    { id: "6", name: "Bonding Agent", quantity: 12, maxStock: 25, unit: "bottles", lowStockThreshold: 5, imageUrl: "https://placehold.co/80x80", imageHint: "dental liquid" },
    { id: "7", name: "Prophy Paste", quantity: 90, maxStock: 150, unit: "cups", lowStockThreshold: 30, imageUrl: "https://placehold.co/80x80", imageHint: "dental paste" },
  ]);

  const [inventoryOrders, setInventoryOrders] = useState<InventoryOrder[]>([
    {
      id: "ord1", orderNumber: "PO-2024-001", supplierId: "prov1",
      orderDate: new Date("2024-07-01").toISOString(), expectedDeliveryDate: new Date("2024-07-15").toISOString(),
      status: InventoryOrderStatus.Received,
      items: [
        { id: "oi1", inventoryItemId: "1", itemName: "Dental Masks", quantityOrdered: 10, costPerItem: 10, quantityReceived: 10 },
        { id: "oi2", inventoryItemId: "2", itemName: "Gloves (Medium)", quantityOrdered: 5, costPerItem: 12, quantityReceived: 5 },
      ],
      totalCost: (10*10) + (5*12), 
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    },
    {
      id: "ord2", orderNumber: "PO-2024-002", supplierId: "prov2",
      orderDate: new Date("2024-07-10").toISOString(), expectedDeliveryDate: new Date("2024-07-25").toISOString(),
      status: InventoryOrderStatus.Ordered,
      items: [
        { id: "oi3", inventoryItemId: "3", itemName: "Anesthetic Solution", quantityOrdered: 20, costPerItem: 8, quantityReceived: 0 },
      ],
      totalCost: 20*8,
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    },
  ]);

  // State for Inventory Items Table
  const [searchTermItems, setSearchTermItems] = useState('');
  const [sortConfigItems, setSortConfigItems] = useState<ItemSortConfig>({ key: 'name', direction: 'ascending' });
  const [currentPageItems, setCurrentPageItems] = useState(1);

  // State for Inventory Orders Table (will be used later for filtering/sorting)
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
  
  const totalPagesItems = Math.ceil(filteredAndSortedItems.length / ITEMS_PER_PAGE);
  const paginatedItems = useMemo(() => {
    const startIndex = (currentPageItems - 1) * ITEMS_PER_PAGE;
    return filteredAndSortedItems.slice(startIndex, startIndex + ITEMS_PER_PAGE);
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

  // Placeholder for Add/Edit Item Dialog Logic
  const handleAddItem = () => alert("Add New Item dialog to be implemented.");
  const handleEditItem = (item: InventoryItem) => alert(`Edit Item dialog for ${item.name} to be implemented.`);
  const handleAdjustStock = (item: InventoryItem) => alert(`Adjust Stock dialog for ${item.name} to be implemented.`);
  const handleDeleteItem = (itemId: string) => {
    if(confirm("Are you sure you want to delete this item?")) {
      setInventoryItems(prev => prev.filter(item => item.id !== itemId));
    }
  };

  // --- Inventory Orders Logic ---
  const displayedOrders = useMemo(() => {
    let processedOrders = inventoryOrders.map(order => ({
      ...order,
      supplierName: invoiceProviders.find(p => p.id === order.supplierId)?.name || 'Unknown Supplier',
    }));
    // TODO: Add filtering and sorting for orders
    const startIndex = (currentPageOrders - 1) * ORDERS_PER_PAGE;
    return processedOrders.slice(startIndex, startIndex + ORDERS_PER_PAGE);
  }, [inventoryOrders, invoiceProviders, currentPageOrders, searchTermOrders, sortConfigOrders]);

  const totalPagesOrders = Math.ceil(inventoryOrders.length / ORDERS_PER_PAGE);
  
  const handleAddNewOrder = () => alert("Add New Order dialog to be implemented.");
  const handleViewOrderDetails = (order: InventoryOrder) => alert(`View details for order ${order.orderNumber}`);
  const handleEditOrder = (order: InventoryOrder) => alert(`Edit order ${order.orderNumber}`);
  const handleDeleteOrder = (orderId: string) => {
     if(confirm("Are you sure you want to delete this order?")) {
      setInventoryOrders(prev => prev.filter(order => order.id !== orderId));
    }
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
    <div className="space-y-8"> {/* Increased spacing between sections */}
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
              Showing {((currentPageItems - 1) * ITEMS_PER_PAGE) + 1} to {Math.min(currentPageItems * ITEMS_PER_PAGE, filteredAndSortedItems.length)} of {filteredAndSortedItems.length} items.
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
      <section className="mt-12"> {/* Added margin-top for separation */}
        <Card className="shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-2xl"><ShoppingCart /> Inventory Orders</CardTitle>
              <CardDescription>Manage purchase orders for inventory restocking.</CardDescription>
            </div>
            {canManageInventory && (
              <Button onClick={handleAddNewOrder}>
                <PlusCircle className="mr-2 h-4 w-4" /> Add New Order
              </Button>
            )}
          </CardHeader>
          <CardContent>
            {displayedOrders.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order #</TableHead>
                    <TableHead>Supplier</TableHead>
                    <TableHead>Order Date</TableHead>
                    <TableHead>Expected Delivery</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Total Cost</TableHead>
                    {canManageInventory && <TableHead className="text-right">Actions</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {displayedOrders.map((order) => (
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
                      {canManageInventory && (
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon" onClick={() => handleViewOrderDetails(order)} title="View Details">
                             <PackageSearch className="h-4 w-4" /> {/* Using PackageSearch for view details */}
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleEditOrder(order)} title="Edit Order">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDeleteOrder(order.id)} className="text-destructive hover:text-destructive" title="Delete Order">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="text-center p-8">
                <ShoppingCart className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No inventory orders found. {canManageInventory ? "Start by adding a new order." : ""}</p>
              </div>
            )}
          </CardContent>
        </Card>
        {displayedOrders.length > 0 && totalPagesOrders > 1 && (
          <div className="flex items-center justify-between mt-4">
            <p className="text-sm text-muted-foreground">
              Showing {((currentPageOrders - 1) * ORDERS_PER_PAGE) + 1} to {Math.min(currentPageOrders * ORDERS_PER_PAGE, inventoryOrders.length)} of {inventoryOrders.length} orders.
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
        {displayedOrders.length > 0 && totalPagesOrders > 1 && <p className="text-xs text-muted-foreground text-center mt-2">Page {currentPageOrders} of {totalPagesOrders}</p>}
      </section> {/* End Inventory Orders Section */}
    </div>
  );
}
