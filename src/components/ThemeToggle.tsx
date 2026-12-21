import { CloudRain, Moon, Sun } from "lucide-react";
import { useTheme } from "../store/theme";
import { Button } from "./ui/button";

export default function ThemeToggle({ size = "sm" }: { size?: "xs" | "sm" }) {
  const { theme, toggle } = useTheme();
  const iconSize = size === "xs" ? 13 : 15;

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={toggle}
      className={`
        relative rounded-full bg-gradient-to-br from-muted/40 to-muted/20 
        border border-border hover:bg-muted/60 hover:border-border/60
        transition-all duration-300
        ${size === "xs" ? "h-6 w-6" : "h-7 w-7"}
      `}
      title={
        theme === "light"
          ? "Switch to night mode"
          : theme === "dark"
            ? "Switch to cloud mode"
            : "Switch to day mode"
      }
    >
      <div className="flex items-center justify-center">
        {theme === "light" ? (
          <Moon size={iconSize} className="text-yellow-500" />
        ) : theme === "dark" ? (
          <CloudRain size={iconSize} className="text-blue-400" />
        ) : (
          <Sun size={iconSize} className="text-orange-500" />
        )}
      </div>
      <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-primary/20 to-accent/20 opacity-0 transition-opacity duration-300 hover:opacity-100 pointer-events-none" />
    </Button>
  );
}
