
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { PlusCircle, Archive, PackageSearch, AlertTriangle, Edit, Trash2, Settings2, Search, ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import Image from "next/image";
import { useAuth } from "@/context/AuthContext";
import { UserRole } from "@/types";
import { useState, useEffect, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const ITEMS_PER_PAGE = 5;

interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
  maxStock: number;
  unit: string;
  lowStockThreshold: number;
  imageUrl: string;
  imageHint: string;
}

type SortableInventoryKeys = keyof InventoryItem;
type SortConfig = {
  key: SortableInventoryKeys;
  direction: 'ascending' | 'descending';
} | null;


export default function InventoryPage() {
  const { user } = useAuth();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([
    { id: "1", name: "Dental Masks", quantity: 150, maxStock: 200, unit: "boxes", lowStockThreshold: 20, imageUrl: "https://placehold.co/80x80", imageHint: "medical masks" },
    { id: "2", name: "Gloves (Medium)", quantity: 80, maxStock: 100, unit: "boxes", lowStockThreshold: 15, imageUrl: "https://placehold.co/80x80", imageHint: "medical gloves" },
    { id: "3", name: "Anesthetic Solution", quantity: 15, maxStock: 50, unit: "vials", lowStockThreshold: 10, imageUrl: "https://placehold.co/80x80", imageHint: "medical vials" },
    { id: "4", name: "Cotton Rolls", quantity: 250, maxStock: 300, unit: "packs", lowStockThreshold: 50, imageUrl: "https://placehold.co/80x80", imageHint: "dental supplies" },
    { id: "5", name: "Composite Resin A2", quantity: 5, maxStock: 20, unit: "syringes", lowStockThreshold: 5, imageUrl: "https://placehold.co/80x80", imageHint: "dental material" },
    { id: "6", name: "Bonding Agent", quantity: 12, maxStock: 25, unit: "bottles", lowStockThreshold: 5, imageUrl: "https://placehold.co/80x80", imageHint: "dental liquid" },
    { id: "7", name: "Prophy Paste", quantity: 90, maxStock: 150, unit: "cups", lowStockThreshold: 30, imageUrl: "https://placehold.co/80x80", imageHint: "dental paste" },
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'name', direction: 'ascending' });
  const [currentPage, setCurrentPage] = useState(1);

  const canManageInventory = user && [UserRole.Admin, UserRole.Manager].includes(user.role);

  const filteredAndSortedItems = useMemo(() => {
    let processedItems = [...inventoryItems];

    if (searchTerm) {
      processedItems = processedItems.filter(item =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (sortConfig !== null) {
      processedItems.sort((a, b) => {
        let aValue: any = a[sortConfig.key as keyof typeof a];
        let bValue: any = b[sortConfig.key as keyof typeof b];
        
        if (aValue < bValue) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }
    return processedItems;
  }, [inventoryItems, searchTerm, sortConfig]);
  
  const totalPages = Math.ceil(filteredAndSortedItems.length / ITEMS_PER_PAGE);
  const paginatedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    return filteredAndSortedItems.slice(startIndex, endIndex);
  }, [filteredAndSortedItems, currentPage]);

  const handleSort = (key: SortableInventoryKeys) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
    setCurrentPage(1);
  };

  const renderSortIcon = (columnKey: SortableInventoryKeys) => {
    if (!sortConfig || sortConfig.key !== columnKey) {
      return <ArrowUpDown className="ml-1 h-3 w-3 opacity-50" />;
    }
    if (sortConfig.direction === 'ascending') {
      return <ArrowUp className="ml-1 h-3 w-3" />;
    }
    return <ArrowDown className="ml-1 h-3 w-3" />;
  };
  
  const createSortableHeader = (key: SortableInventoryKeys, label: string, className?: string) => (
    <TableHead className={className}>
      <Button variant="ghost" onClick={() => handleSort(key)} className="px-1 py-0 h-auto hover:bg-transparent font-semibold">
        {label}
        {renderSortIcon(key)}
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
      // Add toast notification here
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
        <div className="h-10 bg-muted rounded w-full md:w-1/3 mb-4"></div> {/* Search input placeholder */}
        <Card><CardHeader><div className="h-6 bg-muted rounded w-1/4"></div></CardHeader><CardContent><div className="h-60 bg-muted rounded"></div></CardContent></Card> {/* Table placeholder */}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Inventory Management</h1>
        {canManageInventory && (
          <Button onClick={handleAddItem} className="w-full md:w-auto">
            <PlusCircle className="mr-2 h-4 w-4" /> Add New Item
          </Button>
        )}
      </div>
      
      <div className="grid gap-4 md:grid-cols-2">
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
          value={searchTerm}
          onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1);}}
          className="max-w-sm"
        />
      </div>

      {paginatedItems.length > 0 ? (
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Inventory List</CardTitle>
            <CardDescription>Current stock levels and details.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[80px]">Image</TableHead>
                  {createSortableHeader('name', 'Item Name')}
                  {createSortableHeader('quantity', 'Quantity')}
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
            {searchTerm ? "No items match your search." : "Start by adding a new inventory item."}
          </p>
          {!searchTerm && canManageInventory && (
            <Button onClick={handleAddItem}>
                <PlusCircle className="mr-2 h-4 w-4" /> Add First Item
            </Button>
          )}
        </Card>
      )}
      
      {paginatedItems.length > 0 && totalPages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <p className="text-sm text-muted-foreground">
            Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1} to {Math.min(currentPage * ITEMS_PER_PAGE, filteredAndSortedItems.length)} of {filteredAndSortedItems.length} items.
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
      {paginatedItems.length > 0 && totalPages > 1 && <p className="text-xs text-muted-foreground text-center mt-2">Page {currentPage} of {totalPages}</p>}

      {/* Placeholder for Inventory Orders Section - To be developed in Sub-Phase B */}
      <Card className="shadow-lg mt-8">
        <CardHeader>
          <CardTitle>Inventory Orders</CardTitle>
          <CardDescription>Manage purchase orders for inventory restocking. (Coming Soon)</CardDescription>
        </CardHeader>
        <CardContent className="h-40 flex items-center justify-center">
          <p className="text-muted-foreground">Inventory order management will be implemented here.</p>
        </CardContent>
      </Card>

    </div>
  );
}
