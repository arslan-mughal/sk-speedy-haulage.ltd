"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ListChecks,
  MessageSquare,
  LogOut,
  ExternalLink,
  Settings,
  FileText,
  SlidersHorizontal,
  ListTree,
  Boxes,
  ClipboardList,
  Users,
  Truck,
  Receipt,
  Star,
  ChevronDown,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface NavLink {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Which NotificationCounts key drives this link's badge, if any. */
  countKey?: keyof NotificationCounts;
}

interface NavGroup {
  label: string;
  icon: LucideIcon;
  links: NavLink[];
}

type NavEntry = ({ kind: "link" } & NavLink) | ({ kind: "group" } & NavGroup);

const navEntries: NavEntry[] = [
  { kind: "link", href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { kind: "link", href: "/admin/leads", label: "Leads", icon: ListChecks, countKey: "newLeads" },
  {
    kind: "link",
    href: "/admin/job-sheets",
    label: "Job sheets",
    icon: ClipboardList,
    countKey: "newJobSheets",
  },
  {
    kind: "link",
    href: "/admin/invoices",
    label: "Invoices",
    icon: Receipt,
    countKey: "overdueInvoices",
  },
  { kind: "link", href: "/admin/reviews", label: "Reviews", icon: Star, countKey: "pendingReviews" },
  { kind: "link", href: "/admin/crew", label: "Crew", icon: Users },
  { kind: "link", href: "/admin/vehicles", label: "Vehicles", icon: Truck },
  {
    kind: "link",
    href: "/admin/messages",
    label: "Messages",
    icon: MessageSquare,
    countKey: "unreadMessages",
  },
  {
    kind: "group",
    label: "Quote form",
    icon: SlidersHorizontal,
    links: [
      { href: "/admin/quote-fields", label: "Fields", icon: ListTree },
      { href: "/admin/quote-options", label: "Options", icon: SlidersHorizontal },
      { href: "/admin/inventory-items", label: "Inventory checklist", icon: Boxes },
    ],
  },
  { kind: "link", href: "/admin/settings", label: "Site settings", icon: Settings },
  { kind: "link", href: "/admin/legal-pages", label: "Legal pages", icon: FileText },
];

const POLL_INTERVAL_MS = 20_000;

interface NotificationCounts {
  unreadMessages: number;
  newLeads: number;
  newJobSheets: number;
  overdueInvoices: number;
  pendingReviews: number;
}

function NavLinkRow({
  link,
  isActive,
  collapsed,
  badgeCount,
}: {
  link: NavLink;
  isActive: boolean;
  collapsed: boolean;
  badgeCount: number;
}) {
  const showBadge = badgeCount > 0;
  return (
    <Link
      href={link.href}
      title={link.label}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
        collapsed && "md:justify-center md:px-0",
        isActive ? "bg-cargo/10 text-cargo" : "text-cargo/60 hover:bg-cargo/5 hover:text-cargo"
      )}
    >
      <span className="relative shrink-0">
        <link.icon className="h-4 w-4 shrink-0" />
        {showBadge && (
          <span
            className={cn(
              "absolute -right-1.5 -top-1.5 hidden h-3.5 w-3.5 items-center justify-center rounded-full bg-amber text-[9px] font-bold text-ink",
              collapsed && "md:flex"
            )}
          />
        )}
      </span>
      <span className={cn("flex-1", collapsed && "md:hidden")}>{link.label}</span>
      {showBadge && (
        <span
          className={cn(
            "flex h-5 min-w-5 items-center justify-center rounded-full bg-amber px-1.5 text-[11px] font-bold text-ink",
            collapsed && "md:hidden"
          )}
        >
          {badgeCount}
        </span>
      )}
    </Link>
  );
}

export function AdminShell({
  brandName,
  unreadMessages = 0,
  newLeads = 0,
  newJobSheets = 0,
  overdueInvoices = 0,
  pendingReviews = 0,
  children,
}: {
  brandName: string;
  unreadMessages?: number;
  newLeads?: number;
  newJobSheets?: number;
  overdueInvoices?: number;
  pendingReviews?: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  // Seeded from the server-rendered props, then kept fresh by polling —
  // this is what lets the sidebar badges pick up a brand-new lead,
  // message, job, overdue invoice, or review without the admin refreshing
  // the page.
  const [counts, setCounts] = useState<NotificationCounts>({
    unreadMessages,
    newLeads,
    newJobSheets,
    overdueInvoices,
    pendingReviews,
  });

  // Which nav groups (e.g. "Quote form") are expanded. Starts with any
  // group that contains the current page already open, so a direct visit
  // or refresh on e.g. /admin/quote-options doesn't land on a collapsed
  // group hiding the very page you're on.
  const [openGroups, setOpenGroups] = useState<Set<string>>(
    () =>
      new Set(
        navEntries
          .filter((entry) => entry.kind === "group" && entry.links.some((l) => pathname === l.href))
          .map((entry) => entry.label)
      )
  );

  function toggleGroup(label: string) {
    setOpenGroups((prev) => {
      const next = new Set(prev);
      if (next.has(label)) next.delete(label);
      else next.add(label);
      return next;
    });
  }

  useEffect(() => {
    let cancelled = false;
    let intervalId: number | undefined;

    async function fetchCounts() {
      try {
        const res = await fetch("/api/admin/notifications");
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as NotificationCounts;
        if (!cancelled) setCounts(data);
      } catch {
        // Transient network error — the next poll will retry.
      }
    }

    function startPolling() {
      fetchCounts();
      intervalId = window.setInterval(fetchCounts, POLL_INTERVAL_MS);
    }

    function stopPolling() {
      if (intervalId) window.clearInterval(intervalId);
      intervalId = undefined;
    }

    // Pause polling while the tab is hidden, and refresh immediately when
    // the admin switches back to it — cheaper than polling constantly, and
    // snappier than waiting out the interval after coming back.
    function handleVisibilityChange() {
      if (document.visibilityState === "visible") {
        startPolling();
      } else {
        stopPolling();
      }
    }

    if (document.visibilityState === "visible") startPolling();
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      cancelled = true;
      stopPolling();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  // Close the drawer whenever the route changes (e.g. after tapping a link).
  // Adjusted during render rather than in an effect, per React's guidance on
  // resetting state when a prop changes — avoids an extra render cycle.
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setOpen(false);
  }

  // Lock background scroll while the mobile drawer is open
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  function toggleCollapsed() {
    setCollapsed((prev) => !prev);
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen">
      {open && (
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-30 bg-ink/50 md:hidden"
        />
      )}

      {/* Sticky rather than static so the nav stays reachable on desktop no
          matter how tall the page content gets (long lead/message lists,
          an expanded row, etc.) instead of scrolling out of view. */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex h-screen shrink-0 flex-col overflow-y-auto border-r border-ink/10 bg-ink text-cargo transition-[transform,width] duration-200 ease-out",
          "md:sticky md:top-0 md:translate-x-0",
          collapsed ? "md:w-20" : "md:w-64",
          "w-64",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div
          className={cn(
            "flex items-center gap-2 px-6 py-6",
            collapsed ? "md:justify-center md:px-0" : "justify-between"
          )}
        >
          <div className={cn("flex items-center gap-2", collapsed && "md:hidden")}>
            <svg
              width="24"
              height="24"
              viewBox="0 0 28 28"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <circle cx="14" cy="14" r="12" stroke="#FAFAF7" strokeWidth="2" />
              <circle cx="14" cy="14" r="4" fill="#F2A900" />
            </svg>
            <span className="font-display text-lg font-extrabold">{brandName}</span>
          </div>
          {collapsed && (
            <svg
              width="24"
              height="24"
              viewBox="0 0 28 28"
              fill="none"
              aria-hidden="true"
              className="hidden shrink-0 md:block"
            >
              <circle cx="14" cy="14" r="12" stroke="#FAFAF7" strokeWidth="2" />
              <circle cx="14" cy="14" r="4" fill="#F2A900" />
            </svg>
          )}
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className="p-1 text-cargo/70 md:hidden"
          >
            <X className="h-5 w-5 shrink-0" />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-1 px-3">
          {navEntries.map((entry) => {
            if (entry.kind === "link") {
              return (
                <NavLinkRow
                  key={entry.href}
                  link={entry}
                  isActive={pathname === entry.href}
                  collapsed={collapsed}
                  badgeCount={entry.countKey ? counts[entry.countKey] : 0}
                />
              );
            }

            const isGroupActive = entry.links.some((l) => pathname === l.href);
            const isOpen = openGroups.has(entry.label);

            // Collapsed (icon-only) sidebar has no room to show an expanded
            // sub-list, so the group button just jumps straight to its
            // first page instead — expand the sidebar to get the full
            // dropdown back.
            if (collapsed) {
              return (
                <Link
                  key={entry.label}
                  href={entry.links[0]!.href}
                  title={entry.label}
                  className={cn(
                    "flex items-center justify-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors md:justify-center md:px-0",
                    isGroupActive
                      ? "bg-cargo/10 text-cargo"
                      : "text-cargo/60 hover:bg-cargo/5 hover:text-cargo"
                  )}
                >
                  <entry.icon className="h-4 w-4 shrink-0" />
                </Link>
              );
            }

            return (
              <div key={entry.label}>
                <button
                  type="button"
                  onClick={() => toggleGroup(entry.label)}
                  aria-expanded={isOpen}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors",
                    isGroupActive
                      ? "text-cargo"
                      : "text-cargo/60 hover:bg-cargo/5 hover:text-cargo"
                  )}
                >
                  <entry.icon className="h-4 w-4 shrink-0" />
                  <span className="flex-1">{entry.label}</span>
                  <ChevronDown
                    className={cn("h-3.5 w-3.5 shrink-0 transition-transform", isOpen && "rotate-180")}
                  />
                </button>
                {isOpen && (
                  <div className="ml-3.5 flex flex-col gap-1 border-l border-cargo/10 pl-3.5 pt-1">
                    {entry.links.map((link) => {
                      const isActive = pathname === link.href;
                      return (
                        <Link
                          key={link.href}
                          href={link.href}
                          title={link.label}
                          className={cn(
                            "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                            isActive
                              ? "bg-cargo/10 text-cargo"
                              : "text-cargo/60 hover:bg-cargo/5 hover:text-cargo"
                          )}
                        >
                          <link.icon className="h-3.5 w-3.5 shrink-0" />
                          <span className="flex-1">{link.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="flex flex-col gap-1 border-t border-cargo/10 px-3 py-4">
          <button
            type="button"
            onClick={toggleCollapsed}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={cn(
              "hidden items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-cargo/60 hover:bg-cargo/5 hover:text-cargo md:flex",
              collapsed && "justify-center px-0"
            )}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4 shrink-0" />
            ) : (
              <PanelLeftClose className="h-4 w-4 shrink-0" />
            )}
            <span className={cn(collapsed && "hidden")}>Collapse sidebar</span>
          </button>
          <Link
            href="/"
            target="_blank"
            title="View site"
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-cargo/60 hover:bg-cargo/5 hover:text-cargo",
              collapsed && "md:justify-center md:px-0"
            )}
          >
            <ExternalLink className="h-4 w-4 shrink-0" />
            <span className={cn(collapsed && "md:hidden")}>View site</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            title="Sign out"
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-cargo/60 hover:bg-cargo/5 hover:text-cargo",
              collapsed && "md:justify-center md:px-0"
            )}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span className={cn(collapsed && "md:hidden")}>Sign out</span>
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-3 border-b border-ink/10 bg-white px-4 py-3 md:hidden">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            className="p-1 text-ink"
          >
            <Menu className="h-5 w-5 shrink-0" />
          </button>
          <span className="font-display text-base font-extrabold text-ink">{brandName}</span>
        </div>

        <div className="flex-1 overflow-x-hidden">
          <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 md:px-8 md:py-10">{children}</div>
        </div>
      </div>
    </div>
  );
}
