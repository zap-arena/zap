import { Gift, Snowflake, Sparkles, Star, TreePine } from "lucide-react";

export default function ChristmasBanner({ active }: { active: boolean }) {
  if (!active) return null;

  return (
    <aside className="christmas-banner" aria-label="Christmas season">
      <span className="christmas-banner-tree" aria-hidden="true">
        <TreePine size={18} />
        <Star className="christmas-banner-star" size={9} />
      </span>
      <p className="christmas-banner-copy">
        <strong>Merry Christmas from ZAP!</strong>
      </p>
      <span className="christmas-banner-icons" aria-hidden="true">
        <Gift size={15} />
        <Snowflake size={15} />
        <Sparkles size={14} />
      </span>
    </aside>
  );
}
