import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { PlusCircle, Archive, PackageSearch, AlertTriangle } from "lucide-react";
import Image from "next/image";

export default function InventoryPage() {
  // Placeholder data
  const inventoryItems = [
    { id: "1", name: "Dental Masks", quantity: 150, maxStock: 200, unit: "boxes", lowStockThreshold: 20, imageUrl: "https://placehold.co/80x80", imageHint: "medical masks" },
    { id: "2", name: "Gloves (Medium)", quantity: 80, maxStock: 100, unit: "boxes", lowStockThreshold: 15, imageUrl: "https://placehold.co/80x80", imageHint: "medical gloves" },
    { id: "3", name: "Anesthetic Solution", quantity: 15, maxStock: 50, unit: "vials", lowStockThreshold: 10, imageUrl: "https://placehold.co/80x80", imageHint: "medical vials" },
    { id: "4", name: "Cotton Rolls", quantity: 250, maxStock: 300, unit: "packs", lowStockThreshold: 50, imageUrl: "https://placehold.co/80x80", imageHint: "dental supplies" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Inventory Management</h1>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" /> Add New Item
        </Button>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="shadow-md">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Inventory Value</CardTitle>
            <PackageSearch className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$12,450.00</div>
            <p className="text-xs text-muted-foreground">Estimated current value</p>
          </CardContent>
        </Card>
        <Card className="shadow-md">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock Items</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {inventoryItems.filter(item => item.quantity < item.lowStockThreshold).length} Items
            </div>
            <p className="text-xs text-muted-foreground">Require immediate attention</p>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>Inventory List</CardTitle>
          <CardDescription>Current stock levels and details.</CardDescription>
        </CardHeader>
        <CardContent>
          {inventoryItems.length > 0 ? (
            <ul className="space-y-6">
              {inventoryItems.map((item) => {
                const stockPercentage = (item.quantity / item.maxStock) * 100;
                const isLowStock = item.quantity < item.lowStockThreshold;
                return (
                  <li key={item.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between rounded-lg border p-4 shadow-sm hover:bg-muted/50">
                    <div className="flex items-center gap-4 mb-3 sm:mb-0 flex-grow">
                      <Image 
                        src={item.imageUrl}
                        alt={item.name} 
                        width={60} 
                        height={60} 
                        className="rounded-md object-cover"
                        data-ai-hint={item.imageHint}
                      />
                      <div className="flex-grow">
                        <h3 className="font-semibold text-lg">{item.name}</h3>
                        <p className="text-sm text-muted-foreground">
                          {item.quantity} / {item.maxStock} {item.unit}
                          {isLowStock && <span className="ml-2 text-destructive font-semibold">(Low Stock!)</span>}
                        </p>
                        <Progress value={stockPercentage} className={`mt-1 h-2 ${isLowStock ? '[&>div]:bg-destructive' : ''}`} />
                      </div>
                    </div>
                    <div className="flex gap-2 mt-2 sm:mt-0 sm:ml-4">
                      <Button variant="outline" size="sm">Details</Button>
                      <Button variant="outline" size="sm">Adjust Stock</Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="text-center py-8">
              <Archive className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No inventory items found.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
