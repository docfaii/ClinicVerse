
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import type { LucideIcon } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface DashboardCardProps {
  title: string;
  value?: string | number;
  description?: string;
  icon?: LucideIcon;
  imageUrl?: string;
  imageHint?: string;
  children?: React.ReactNode;
  className?: string;
  variant?: 'default' | 'kpi' | 'action';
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
  variant = 'default',
}: DashboardCardProps) {
  return (
    <Card className={cn(
      "shadow-md hover:shadow-lg transition-shadow duration-200 ease-in-out flex flex-col",
      variant === 'kpi' && "p-4", // More compact padding for KPIs
      className
    )}>
      <CardHeader className={cn(
        "pb-2",
        variant === 'kpi' ? "flex flex-row items-center justify-between space-y-0" : "flex flex-row items-start justify-between space-y-0"
      )}>
        <div className="space-y-1">
          <CardTitle className={cn(
            "font-semibold tracking-tight",
            variant === 'kpi' ? "text-sm" : "text-lg"
          )}>
            {title}
          </CardTitle>
          {variant !== 'kpi' && description && <CardDescription className="text-xs">{description}</CardDescription>}
        </div>
        {Icon && <Icon className={cn(
          "text-muted-foreground",
          variant === 'kpi' ? "h-5 w-5" : "h-6 w-6 text-primary"
        )} />}
      </CardHeader>
      <CardContent className={cn(
        "pt-0 flex-grow",
        variant === 'kpi' && "pt-1 pb-0" // Compact content for KPIs
      )}>
        {variant === 'kpi' && value && (
          <div className="text-2xl font-bold text-primary">{value}</div>
        )}
        {variant === 'kpi' && description && (
          <p className="text-xs text-muted-foreground pt-1">{description}</p>
        )}

        {variant !== 'kpi' && imageUrl && (
          <div className="mb-3 mt-1 overflow-hidden rounded-md">
            <Image 
              src={imageUrl} 
              alt={title} 
              width={400} 
              height={200} 
              className="aspect-video w-full object-cover transition-transform duration-300 group-hover:scale-105" 
              data-ai-hint={imageHint} 
            />
          </div>
        )}
        {variant !== 'kpi' && value && (
          <div className="text-3xl font-bold text-primary mb-1">{value}</div>
        )}
        {children && <div className={cn(variant !== 'kpi' && "mt-auto pt-2")}>{children}</div>}
      </CardContent>
    </Card>
  );
}
