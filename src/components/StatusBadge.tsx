import { cn } from "@/lib/utils";

const styles: Record<string, string> = {
  pending: "bg-warning/25 text-warning-foreground",
  approved: "bg-success/15 text-success",
  fulfilled: "bg-primary/10 text-primary",
  rejected: "bg-destructive/10 text-destructive",
  urgent: "bg-accent/15 text-accent",
  critical: "bg-destructive/10 text-destructive",
  normal: "bg-muted text-muted-foreground",
};

export function StatusBadge({ value }: { value: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize", styles[value] ?? styles["normal"])}>
      {value}
    </span>
  );
}
