import {
  Home,
  Building2,
  Truck,
  Package,
  Warehouse,
  Wrench,
  Piano,
  Globe,
  type LucideIcon,
} from "lucide-react";
import type { ServiceItem } from "@/lib/content/services-data";

export const serviceIcons: Record<ServiceItem["icon"], LucideIcon> = {
  home: Home,
  building2: Building2,
  truck: Truck,
  package: Package,
  warehouse: Warehouse,
  wrench: Wrench,
  piano: Piano,
  globe: Globe,
};
