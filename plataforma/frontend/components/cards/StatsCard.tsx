import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  color?: "green" | "blue" | "purple" | "orange" | "red";
  trend?: { value: number; label: string };
  className?: string;
}

const colorMap = {
  green: {
    bg: "bg-green-50",
    icon: "bg-green-700 text-white",
    text: "text-green-700",
  },
  blue: {
    bg: "bg-blue-50",
    icon: "bg-blue-600 text-white",
    text: "text-blue-600",
  },
  purple: {
    bg: "bg-purple-50",
    icon: "bg-purple-600 text-white",
    text: "text-purple-600",
  },
  orange: {
    bg: "bg-orange-50",
    icon: "bg-orange-500 text-white",
    text: "text-orange-500",
  },
  red: {
    bg: "bg-red-50",
    icon: "bg-red-500 text-white",
    text: "text-red-500",
  },
};

export function StatsCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color = "green",
  trend,
  className,
}: StatsCardProps) {
  const colors = colorMap[color];

  return (
    <div
      className={cn(
        "bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow",
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-gray-500 font-medium">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
          {trend && (
            <div className="flex items-center gap-1 mt-2">
              <span
                className={cn(
                  "text-xs font-medium",
                  trend.value >= 0 ? "text-green-600" : "text-red-500"
                )}
              >
                {trend.value >= 0 ? "+" : ""}{trend.value}%
              </span>
              <span className="text-xs text-gray-400">{trend.label}</span>
            </div>
          )}
        </div>
        <div className={cn("w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0", colors.icon)}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}
