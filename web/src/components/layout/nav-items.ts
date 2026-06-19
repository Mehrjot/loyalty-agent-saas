import {
  LayoutDashboard,
  Users,
  Sparkles,
  Gift,
  BarChart3,
  Settings,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  description: string;
}

export const NAV_ITEMS: NavItem[] = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    description: "Executive overview",
  },
  {
    label: "Segments",
    href: "/segments",
    icon: Users,
    description: "Customer segmentation",
  },
  {
    label: "Campaigns",
    href: "/campaigns",
    icon: Sparkles,
    description: "AI campaign generator",
  },
  {
    label: "Offers",
    href: "/offers",
    icon: Gift,
    description: "Offer recommendations",
  },
  {
    label: "Analytics",
    href: "/analytics",
    icon: BarChart3,
    description: "Performance analytics",
  },
  {
    label: "Settings",
    href: "/settings",
    icon: Settings,
    description: "Platform configuration",
  },
];
