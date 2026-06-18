import { cn } from "@/lib/utils/cn";

interface AvatarProps {
  initials: string;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

export function Avatar({ initials, size = "md", className }: AvatarProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-emerald-400 font-semibold text-white",
        {
          "h-8 w-8 text-xs": size === "sm",
          "h-10 w-10 text-sm": size === "md",
          "h-14 w-14 text-lg": size === "lg",
          "h-20 w-20 text-2xl": size === "xl",
        },
        className
      )}
    >
      {initials}
    </div>
  );
}
