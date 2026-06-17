import type { IconName } from "@/components/ui/Icon";

export interface NavItem {
  label: string;
  href: string;
  icon: IconName;
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: "dashboard" },
  { label: "Office View", href: "/office", icon: "office" },
  { label: "Mitarbeiter", href: "/workers", icon: "workers" },
  { label: "Mailbox", href: "/mailbox", icon: "mailbox" },
  { label: "Offerten", href: "/offers", icon: "offers" },
  { label: "Preisregeln", href: "/pricing-rules", icon: "pricing" },
  { label: "Einstellungen", href: "/settings", icon: "settings" },
];
