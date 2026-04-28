import { cn, STATUS_LABELS, STATUS_COLORS } from "@/lib/utils";

interface BadgeProps {
  status?: string;
  children?: React.ReactNode;
  className?: string;
  variant?: "default" | "outline";
}

export function Badge({ status, children, className, variant = "default" }: BadgeProps) {
  const label = status ? (STATUS_LABELS[status] ?? status) : children;
  const colorClass = status ? (STATUS_COLORS[status] ?? "bg-gray-100 text-gray-800") : "bg-gray-100 text-gray-800";

  if (variant === "outline") {
    return (
      <span className={cn("inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border", className)}>
        {label}
      </span>
    );
  }

  return (
    <span className={cn("inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium", colorClass, className)}>
      {label}
    </span>
  );
}
