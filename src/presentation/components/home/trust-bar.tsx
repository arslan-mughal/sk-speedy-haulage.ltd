import { ShieldCheck, BadgeCheck, Star, Clock } from "lucide-react";
import { Container } from "@/presentation/components/ui/layout-primitives";

const items = [
  { icon: ShieldCheck, label: "Fully insured & Goods-in-Transit covered" },
  { icon: BadgeCheck, label: "DBS-checked, uniformed crews" },
  { icon: Star, label: "Rated by customers we've moved recently" },
  { icon: Clock, label: "Same-day quotes, 7 days a week" },
];

export function TrustBar() {
  return (
    <div className="border-b border-ink/10 bg-white py-6">
      <Container className="grid grid-cols-2 gap-6 sm:grid-cols-4">
        {items.map((item) => (
          <div key={item.label} className="flex items-center gap-3">
            <item.icon className="h-5 w-5 shrink-0 text-route" aria-hidden="true" />
            <span className="text-xs font-medium leading-snug text-ink/70">{item.label}</span>
          </div>
        ))}
      </Container>
    </div>
  );
}
