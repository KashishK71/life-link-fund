import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/language";

const styles: Record<string, string> = {
  pending: "bg-warning/25 text-warning-foreground",
  submitted: "bg-warning/25 text-warning-foreground",
  under_review: "bg-warning/25 text-warning-foreground",
  needs_info: "bg-accent/15 text-accent",
  approved: "bg-success/15 text-success",
  fulfilled: "bg-primary/10 text-primary",
  completed: "bg-primary/10 text-primary",
  rejected: "bg-destructive/10 text-destructive",
  urgent: "bg-accent/15 text-accent",
  critical: "bg-destructive/10 text-destructive",
  normal: "bg-muted text-muted-foreground",
};

const labels: Record<string, string> = {
  pending: "Submitted",
  submitted: "Submitted",
  under_review: "Under review",
  needs_info: "Needs more information",
  approved: "Approved",
  fulfilled: "Completed",
  completed: "Completed",
  rejected: "Rejected",
  more_info: "More information requested",
  requester_reply: "Your response sent",
  low: "Low",
  medium: "Medium",
  urgent: "Urgent",
  critical: "Urgent",
  normal: "Low",
};

export function StatusBadge({ value }: { value: string }) {
  const { t } = useLanguage();
  const label = labels[value] ?? value.replaceAll("_", " ");
  return (
    <span role="status" className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold", styles[value] ?? styles["normal"] ?? "")}>
      {t(label)}
    </span>
  );
}
