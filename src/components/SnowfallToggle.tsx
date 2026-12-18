import { Snowflake } from "lucide-react";
import { cn } from "@/lib/utils";
import { useChristmasSeason } from "../lib/christmas";
import { useSnow } from "../store/snow";
import { Button } from "./ui/button";

export default function SnowfallToggle({
  size = "sm",
}: {
  size?: "sm" | "xs";
}) {
  const { enabled, toggle } = useSnow();
  const seasonal = useChristmasSeason();
  const label = enabled ? "Turn snowfall off" : "Turn snowfall on";

  if (!seasonal) return null;

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggle}
      title={label}
      aria-label={label}
      aria-pressed={enabled}
      className={cn(
        size === "xs" ? "h-7 w-7" : "h-8 w-8",
        "transition-colors",
        enabled
          ? "bg-sky-400/15 text-sky-500 hover:bg-sky-400/20 hover:text-sky-400 dark:text-sky-300"
          : "text-muted-foreground hover:text-foreground",
      )}
    >
      <Snowflake size={size === "xs" ? 13 : 15} />
    </Button>
  );
}
