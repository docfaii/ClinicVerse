import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlusCircle, Users } from "lucide-react";
import Image from "next/image";

export default function PatientsPage() {
  // Placeholder data
  const visits = [
    { id: "1", patientName: "John Doe", date: "2024-07-15", reason: "Check-up", status: "Completed" },
    { id: "2", patientName: "Jane Smith", date: "2024-07-16", reason: "Filling", status: "Scheduled" },
    { id: "3", patientName: "Alice Brown", date: "2024-07-16", reason: "Toothache", status: "Scheduled" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Patient Visits</h1>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" /> Add New Visit
        </Button>
      </div>
      
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {visits.map((visit) => (
          <Card key={visit.id} className="shadow-lg">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl">{visit.patientName}</CardTitle>
                <Users className="h-5 w-5 text-primary" />
              </div>
            </CardHeader>
            <CardContent>
              <Image 
                src="https://placehold.co/300x150" 
                alt={`Visit for ${visit.patientName}`} 
                width={300} 
                height={150} 
                className="mb-4 w-full rounded-md object-cover aspect-video"
                data-ai-hint="patient consultation"
              />
              <p className="text-sm text-muted-foreground"><strong>Date:</strong> {visit.date}</p>
              <p className="text-sm text-muted-foreground"><strong>Reason:</strong> {visit.reason}</p>
              <p className="text-sm">
                <strong>Status:</strong> 
                <span className={`ml-1 font-semibold ${visit.status === "Completed" ? "text-green-600" : "text-blue-600"}`}>
                  {visit.status}
                </span>
              </p>
              <Button variant="outline" size="sm" className="mt-4 w-full">View Details</Button>
            </CardContent>
          </Card>
        ))}
      </div>
       {visits.length === 0 && (
        <Card className="text-center p-8 shadow-md">
           <Users className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <CardTitle className="text-xl mb-2">No Patient Visits Yet</CardTitle>
          <p className="text-muted-foreground mb-4">Start by adding a new patient visit record.</p>
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" /> Add First Visit
          </Button>
        </Card>
      )}
    </div>
  );
}
