import { cn } from "@/lib/utils";

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "text" | "card" | "chart";
}

export const Skeleton = ({
  className,
  variant = "default",
  ...props
}: SkeletonProps) => {
  return (
    <div
      className={cn(
        "animate-pulse rounded-md bg-slate-200 dark:bg-slate-700",
        {
          "h-4 w-full": variant === "text",
          "h-10 w-full": variant === "default",
          "h-40 w-full": variant === "card",
          "h-72 w-full": variant === "chart",
        },
        className
      )}
      {...props}
    />
  );
};

export const SkeletonCard = () => {
  return (
    <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-6 space-y-4">
      <Skeleton className="h-6 w-1/3" />
      <Skeleton className="h-10 w-full" />
      <Skeleton variant="text" />
      <Skeleton variant="text" className="w-5/6" />
    </div>
  );
};

export const SkeletonGrid = ({ count = 4 }: { count?: number }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
};

export const SkeletonChart = () => {
  return <Skeleton variant="chart" />;
};
