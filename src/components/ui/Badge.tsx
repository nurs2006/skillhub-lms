import { cn } from "@/lib/utils/cn";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "video" | "pdf" | "presentation" | "success" | "outline";
  className?: string;
}

export function Badge({ children, variant = "default", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        {
          "bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300":
            variant === "default",
          "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300":
            variant === "video",
          "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300": variant === "pdf",
          "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300":
            variant === "presentation",
          "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300":
            variant === "success",
          "border border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-400":
            variant === "outline",
        },
        className
      )}
    >
      {children}
    </span>
  );
}
