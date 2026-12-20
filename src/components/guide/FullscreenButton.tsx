import { Maximize2, Minimize2 } from "lucide-react";
import type { ButtonHTMLAttributes } from "react";

interface FullscreenButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "title"> {
  active: boolean;
  label?: string;
}

/** Fullscreen toggle used by the course visualizers. */
export default function FullscreenButton({
  active,
  label = "Fullscreen",
  type = "button",
  ...props
}: Readonly<FullscreenButtonProps>) {
  return (
    <button
      type={type}
      aria-pressed={active}
      aria-label={active ? "Exit fullscreen" : `Enter fullscreen`}
      title={active ? "Exit fullscreen (Esc)" : "View visualization fullscreen"}
      {...props}
    >
      {active ? (
        <Minimize2 size={13} aria-hidden="true" />
      ) : (
        <Maximize2 size={13} aria-hidden="true" />
      )}
      <span>{active ? "Exit" : label}</span>
    </button>
  );
}
