import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import type { LucideIcon } from "lucide-react";
import Image from "next/image";

interface DashboardCardProps {
  title: string;
  value?: string | number;
  description?: string;
  icon?: LucideIcon;
  imageUrl?: string;
  imageHint?: string;
  children?: React.ReactNode;
  className?: string;
}

export default function DashboardCard({
  title,
  value,
  description,
  icon: Icon,
  imageUrl,
  imageHint,
  children,
  className,
}: DashboardCardProps) {
  return (
    <Card className={`shadow-lg hover:shadow-xl transition-shadow duration-300 ${className}`}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-xl font-semibold">{title}</CardTitle>
        {Icon && <Icon className="h-6 w-6 text-primary" />}
      </CardHeader>
      <CardContent>
        {imageUrl && (
          <div className="mb-4 overflow-hidden rounded-md">
            <Image 
              src={imageUrl} 
              alt={title} 
              width={400} 
              height={200} 
              className="aspect-[2/1] w-full object-cover" 
              data-ai-hint={imageHint} 
            />
          </div>
        )}
        {value && <div className="text-3xl font-bold text-primary">{value}</div>}
        {description && <p className="text-sm text-muted-foreground mt-1">{description}</p>}
        {children}
      </CardContent>
    </Card>
  );
}
