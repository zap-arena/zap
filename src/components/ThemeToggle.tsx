import { CloudRain, Moon, Sun } from "lucide-react";
import { useTheme } from "../store/theme";
import { Button } from "./ui/button";

export default function ThemeToggle({ size = "sm" }: { size?: "sm" | "xs" }) {
  const { theme, toggle } = useTheme();
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggle}
      title={
        theme === "light"
          ? "Switch to night mode"
          : theme === "dark"
            ? "Switch to cloud mode"
            : "Switch to day mode"
      }
      className={`${size === "xs" ? "h-7 w-7" : "h-8 w-8"} text-muted-foreground hover:text-foreground transition-colors`}
    >
      {theme === "light" ? (
        <Moon size={size === "xs" ? 13 : 15} />
      ) : theme === "dark" ? (
        <CloudRain size={size === "xs" ? 13 : 15} />
      ) : (
        <Sun size={size === "xs" ? 13 : 15} />
      )}
    </Button>
  );
}
