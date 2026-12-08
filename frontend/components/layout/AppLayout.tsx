"use client";

import { useStudyPrefs } from "@/lib/prefs";
import { clearSessionPrefs, setAuthHint } from "@/lib/auth/session";
import { Avatar } from "@/components/ui/Avatar";
import { useState, useEffect, useSyncExternalStore, ViewTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Bookmark,
  BookOpen,
  Building,
  CalendarCheck,
  CodeXml,
  Database,
  Dumbbell,
  FileText,
  FlaskConical,
  LayoutDashboard,
  Library,
  LifeBuoy,
  ListChecks,
  Loader2,
  PanelLeftClose,
  PanelLeftOpen,
  Route,
  Settings,
  ShieldCheck,
  MessagesSquare,
  UserRound,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { clsx } from "clsx";
import { guardViewTransitions } from "@/lib/viewTransitionGuard";
import { ProfileDropdown } from "@/components/layout/ProfileDropdown";
import { Assistant } from "@/components/layout/Assistant";
import { NotificationDropdown } from "@/components/layout/NotificationDropdown";
import { notificationService, AppNotification } from "@/lib/services/notificationService";
import { authApi } from "@/lib/api/auth";
import { useAuth } from "@/components/providers/AuthProvider";
import { useProfile } from "@/components/providers/ProfileProvider";
import { StudyHubLogo } from "@/components/ui/StudyHubLogo";
import { SearchLauncher } from "@/components/learn/SearchLauncher";
import { applyTheme } from "@/lib/theme";
import { AskDialog } from "@/components/ui/AskDialog";
import { WorkspaceGuideButton } from "@/components/ui/PageGuide";
import { isAdmin } from "@/lib/admin";

type NavItem = readonly [href: string, label: string, icon: LucideIcon];

const groups: { title: string; items: NavItem[] }[] = [
  {
    title: "Today",
    items: [
      ["/dashboard", "Dashboard", LayoutDashboard],
      ["/learn/daily", "Daily", CalendarCheck],
      ["/community", "Community", MessagesSquare],
    ],
  },
  {
    title: "Learn",
    items: [
      ["/learn", "Learn", BookOpen],
      ["/roadmaps", "Roadmaps", Route],
      ["/learn/saved", "Saved", Bookmark],
    ],
  },
  {
    title: "Practice",
    items: [
      ["/practice", "Practice", Dumbbell],
      ["/practice/problems", "Problems", ListChecks],
      ["/practice/sql", "SQL", Database],
      ["/practice/code", "Code", CodeXml],
    ],
  },
  {
    title: "Career",
    items: [
      ["/companies", "Companies", Building],
      ["/resources", "Resources", Library],
      ["/templates", "Templates", FileText],
      ["/tools", "Tools", Wrench],
      ["/labs", "Labs", FlaskConical],
    ],
  },
];
const utility: NavItem[] = [
  ["/help", "Help", LifeBuoy],
  ["/settings", "Settings", Settings],
];
const tabs: NavItem[] = [
  ["/dashboard", "Home", LayoutDashboard],
  ["/learn", "Learn", BookOpen],
  ["/practice", "Practice", Dumbbell],
  ["/tools", "Tools", Wrench],
  ["/profile", "Me", UserRound],
];

const matches = (path: string, href: string) => path === href || path.startsWith(href + "/");
/** The single most specific item for this path, so /learn/daily lights "Daily" and not also "Learn". */
const activeHref = (path: string, items: NavItem[]) =>
  items.filter(([h]) => matches(path, h)).sort((a, b) => b[0].length - a[0].length)[0]?.[0];
const adminItem: NavItem = ["/admin", "Admin", ShieldCheck]; // shown only to admins

const SIDEBAR_KEY = "sh-sidebar-collapsed";
const readCollapsed = () => {
  try {
    return localStorage.getItem(SIDEBAR_KEY) === "1";
  } catch {
    return false;
  }
};
const noop = () => () => {};
// Tablets and small laptops (768–1023px) get the icon rail so pages keep their width.
const NARROW = "(max-width: 1023px)";
const subscribeNarrow = (cb: () => void) => {
  const mq = window.matchMedia(NARROW);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
// The first page to appear is the app opening, not a navigation, so it doesn't slide in.
let started = false;

guardViewTransitions(); // no page transitions while the tab is hidden (see lib/viewTransitionGuard.ts)

export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? "";
  const router = useRouter();
  const { user } = useAuth();
  const { draftProfile: profile, isLoading } = useProfile();
  // false only while hydrating the server HTML. Each section's layout.tsx renders its own AppLayout, so moving
  // between sections remounts it; on those client mounts this is already true and the spinner doesn't flash.
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  // read on first render: nothing reads it until `mounted`, so the server/client difference never reaches the DOM
  const [collapsed, setCollapsed] = useState(readCollapsed);
  const narrow = useSyncExternalStore(subscribeNarrow, () => window.matchMedia(NARROW).matches, () => false);
  const rail = collapsed || narrow; // what the sidebar shows; `collapsed` is the saved choice for wide screens
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileProfileOpen, setMobileProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [isLoadingNotifications, setIsLoadingNotifications] = useState(true);

  useEffect(() => {
    started = true;
  }, []);

  // --sb drives the sidebar width and the content's left edge
  useEffect(() => {
    document.documentElement.style.setProperty("--sb", rail ? "72px" : "240px");
    try {
      localStorage.setItem(SIDEBAR_KEY, collapsed ? "1" : "0");
    } catch {}
  }, [rail, collapsed]);

  // Ctrl/Cmd + B toggles the sidebar; the "System" theme follows the OS live
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        setCollapsed((c) => !c);
      }
    };
    const mq = matchMedia("(prefers-color-scheme: dark)");
    window.addEventListener("keydown", onKey);
    mq.addEventListener("change", applyTheme);
    return () => {
      window.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", applyTheme);
    };
  }, []);

  useEffect(() => {
    if (!mounted || !user?.id) return;
    (async () => {
      try {
        setNotifications(await notificationService.getNotifications());
      } catch (err) {
        console.error("Failed to load notifications", err);
      } finally {
        setIsLoadingNotifications(false);
      }
    })();
    return notificationService.subscribeToNotifications(user.id, (n) => {
      setNotifications((prev) => (prev.some((p) => p.id === n.id) ? prev : [n, ...prev]));
    });
  }, [mounted, user?.id]);

  // Types muted in Settings > Learning are hidden from the bell; system notices always show.
  const [studyPrefs] = useStudyPrefs();
  const muted = new Set(studyPrefs.mutedNotifications);
  const isMuted = (n: AppNotification) => n.type !== "SYSTEM" && muted.has(n.type);
  const shownNotifications = muted.size ? notifications.filter((n) => !isMuted(n)) : notifications;
  // counted from the list (latest 50) so the badge can't drift from what the menu shows
  const shownUnread = shownNotifications.filter((n) => !n.read).length;

  // Optimistic: the menu updates at once, the server catches up (the service logs failures).
  const handleMarkAsRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    notificationService.markAsRead(id);
  };

  const handleMarkAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    notificationService.markAllAsRead();
  };

  const handleDelete = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    notificationService.deleteNotification(id);
  };

  const handleClearAll = () => {
    setNotifications([]);
    notificationService.clearAll();
  };

  const handleSignOut = async () => {
    try {
      // ends this device's session on the server (its refresh token stops working) and clears it locally
      await authApi.logout();
    } catch (e) {
      console.warn("Supabase signOut error:", e);
    }
    setAuthHint(null);
    clearSessionPrefs();
    document.cookie = "onboarding-complete=; path=/; max-age=0; SameSite=Lax";
    localStorage.clear();
    sessionStorage.clear();
    window.location.replace("/login");
  };

  if (!mounted || isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="size-8 animate-spin text-accent" />
      </div>
    );
  }

  const displayName = profile.identity?.fullName || (user?.email ? user.email.split("@")[0] : "Learner");
  const displayRole = profile.identity?.targetRole || profile.careerTracks?.[0] || "Software Development Engineer";
  const displayAvatar = profile.identity?.avatarUrl;

  // Lessons and editors fill the screen and scroll inside themselves
  // /learn/<subject>/<lesson>, but not the subject's own pages (test, review, …), which scroll normally
  const isLesson = /^\/learn\/[^/]+\/[^/]+$/.test(pathname) && !/\/(test|review|revise|reading-order|formulas)$/.test(pathname);
  const isWorkspace =
    isLesson ||
    pathname === "/learn/daily" ||
    pathname === "/practice/code" ||
    pathname === "/practice/sql" ||
    (pathname.startsWith("/practice/problems/") && pathname !== "/practice/problems");

  const utilityItems = isAdmin(user) ? [adminItem, ...utility] : utility;
  const active = activeHref(pathname, [...groups.flatMap((g) => g.items), ...utilityItems]);
  const activeTab = activeHref(pathname, tabs);

  const navLink = ([href, label, Icon]: NavItem) => {
    const on = active === href;
    return (
      <Link
        key={href}
        href={href}
        title={rail ? label : undefined}
        aria-label={rail ? label : undefined}
        aria-current={on ? "page" : undefined}
        className={clsx(
          "label-cond flex h-10 items-center gap-3 rounded-xl text-[16px] transition-colors",
          rail ? "justify-center" : "px-3",
          on ? "bg-ink text-paper" : "text-ink/70 hover:bg-ink/[0.06] hover:text-ink"
        )}
      >
        <Icon className={clsx("size-[18px] shrink-0", on ? "text-paper" : "text-accent")} />
        {!rail && <span className="truncate">{label}</span>}
      </Link>
    );
  };

  const bell = (open: boolean, toggle: () => void) => (
    <button
      type="button"
      onClick={toggle}
      data-notif-bell
      aria-label={shownUnread ? `Notifications, ${shownUnread} unread` : "Notifications"}
      aria-expanded={open}
      className={clsx(
        "tap relative grid size-9 shrink-0 place-items-center rounded-xl transition-colors",
        open ? "bg-ink/[0.08] text-ink" : "text-ink/70 hover:bg-ink/[0.06] hover:text-ink"
      )}
    >
      <Bell className="size-[18px]" />
      {shownUnread > 0 && (
        <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-accent px-1 font-mono text-[10px] font-bold text-paper">
          {shownUnread > 99 ? "99+" : shownUnread}
        </span>
      )}
    </button>
  );

  const notificationsMenu = (placement: string) => (
    <NotificationDropdown
      isOpen={notificationsOpen}
      onClose={() => setNotificationsOpen(false)}
      notifications={shownNotifications}
      isLoading={isLoadingNotifications}
      onMarkAsRead={handleMarkAsRead}
      onMarkAllAsRead={handleMarkAllAsRead}
      onDelete={handleDelete}
      onClearAll={handleClearAll}
      onNavigate={(link) => router.push(link)}
      placement={placement}
    />
  );

  return (
    <div className={clsx("relative text-ink", isWorkspace ? "h-dvh overflow-hidden" : "min-h-dvh")}>
      {/* first Tab stop: jump past the sidebar */}
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-xl focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
      >
        Skip to content
      </a>
      {/* ── Desktop sidebar ── */}
      <aside
        className="fixed inset-y-0 left-0 z-40 hidden w-[var(--sb)] flex-col border-r-[2.4px] border-line bg-paper transition-[width] duration-200 [view-transition-name:sidebar] md:flex"
        aria-label="Main navigation"
      >
        <div className={clsx("flex shrink-0 items-center gap-2", rail ? "flex-col justify-center px-2 pb-2 pt-4" : "h-16 justify-between pl-4 pr-3")}>
          <StudyHubLogo href="/dashboard" size="sm" iconOnly={rail} />
          {/* Toggle stays at the top in both states (the bottom corner is covered by overlays) */}
          {!narrow && (
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-label={collapsed ? "Expand sidebar (Ctrl+B)" : "Collapse sidebar (Ctrl+B)"}
              aria-expanded={!collapsed}
              title={collapsed ? "Expand sidebar (Ctrl+B)" : "Collapse sidebar (Ctrl+B)"}
              className="tap grid size-8 place-items-center rounded-lg text-ink/60 hover:bg-ink/[0.06] hover:text-ink"
            >
              {collapsed ? <PanelLeftOpen className="size-[18px]" /> : <PanelLeftClose className="size-[18px]" />}
            </button>
          )}
        </div>

        <div className={clsx("relative flex shrink-0 items-center gap-1 pb-3", rail ? "flex-col px-2" : "px-3")}>
          <SearchLauncher />
          {bell(notificationsOpen, () => setNotificationsOpen((o) => !o))}
          {notificationsMenu("left-3 top-full mt-2")}
        </div>

        <nav className={clsx("no-scrollbar flex-1 overflow-y-auto pb-4", rail ? "px-2" : "px-3")}>
          {groups.map((g) => (
            <div key={g.title} className="mb-4">
              {rail ? (
                <div className="mx-auto mb-2 h-px w-6 bg-hair" />
              ) : (
                <p className="eyebrow mb-1.5 px-3 !text-[11px] !text-mute">{g.title}</p>
              )}
              <div className="flex flex-col gap-0.5">{g.items.map(navLink)}</div>
            </div>
          ))}
          <div className="flex flex-col gap-0.5 border-t-[1.5px] border-hair pt-3">{utilityItems.map(navLink)}</div>
        </nav>

        <div className={clsx("relative shrink-0 border-t-[2.4px] border-line p-3", rail && "flex flex-col items-center gap-2")}>
          <button
            type="button"
            onClick={() => setProfileOpen((o) => !o)}
            aria-expanded={profileOpen}
            aria-haspopup="true"
            title="Account & preferences"
            className={clsx(
              "flex w-full items-center gap-2.5 rounded-xl text-left transition-colors hover:bg-ink/[0.06]",
              rail ? "justify-center p-1" : "p-1.5"
            )}
          >
            <Avatar src={displayAvatar} name={displayName} className="size-9 text-[13px]" />
            {!rail && (
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14px] font-semibold leading-tight">{displayName}</span>
                <span className="block truncate font-mono text-[11px] text-mute">{displayRole}</span>
              </span>
            )}
          </button>
          <ProfileDropdown
            isOpen={profileOpen}
            onClose={() => setProfileOpen(false)}
            profile={profile}
            onSignOut={handleSignOut}
            isLoading={isLoading}
            placement="left-3 bottom-full mb-2"
          />
        </div>
      </aside>

      {/* ── Phone top bar ── */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-2 border-b-[2.4px] border-line bg-paper px-4 pt-[env(safe-area-inset-top)] md:hidden">
        <StudyHubLogo href="/dashboard" size="sm" />
        <div className="relative flex items-center gap-1">
          <SearchLauncher />
          {bell(notificationsOpen, () => setNotificationsOpen((o) => !o))}
          {notificationsMenu("right-0 top-full mt-2")}
          <button
            type="button"
            onClick={() => setMobileProfileOpen((o) => !o)}
            aria-expanded={mobileProfileOpen}
            aria-label="Account & preferences"
            className="tap ml-1 shrink-0 rounded-full"
          >
            <Avatar src={displayAvatar} name={displayName} className="size-8 text-[12px]" />
          </button>
          <ProfileDropdown
            isOpen={mobileProfileOpen}
            onClose={() => setMobileProfileOpen(false)}
            profile={profile}
            onSignOut={handleSignOut}
            isLoading={isLoading}
          />
        </div>
      </header>

      {/* ── Page ── */}
      <div className={clsx("md:pl-[var(--sb)] md:transition-[padding] md:duration-200", isWorkspace && "h-[calc(100dvh-3.5rem)] md:h-dvh")}>
        <main
          id="main"
          tabIndex={-1}
          className={clsx(
            "min-w-0 outline-none",
            isWorkspace ? "h-full overflow-hidden" : "mx-auto max-w-[1200px] px-4 pb-28 pt-6 md:px-8 md:pb-16 md:pt-8"
          )}
        >
          <ViewTransition key={pathname} enter={started ? "page-in" : "none"} exit="page-out" default="none">
            <div className={clsx(isWorkspace && "h-full")}>{children}</div>
          </ViewTransition>
        </main>
        {!isWorkspace && (
          <footer className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 border-t-[1.5px] border-hair px-4 py-6 pb-28 font-mono text-[11px] uppercase tracking-wider text-mute md:px-8 md:pb-6">
            <span>StudyHub · placement prep, mapped</span>
            <span className="flex gap-4">
              <Link href="/help" className="hover:text-ink">
                Help
              </Link>
              <Link href="/privacy" className="hover:text-ink">
                Privacy
              </Link>
              <Link href="/terms" className="hover:text-ink">
                Terms
              </Link>
            </span>
          </footer>
        )}
      </div>

      <AskDialog />
      {/* not in the code editors, where it would cover Run and Submit */}
      {(!isWorkspace || isLesson) && <Assistant />}
      {isWorkspace && !isLesson && <WorkspaceGuideButton />}

      {/* ── Phone tab bar (hidden in full-screen workspaces) ── */}
      {!isWorkspace && (
        <nav
          aria-label="Main navigation"
          className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t-[2.4px] border-line bg-paper pb-[env(safe-area-inset-bottom)] [view-transition-name:tabbar] md:hidden"
        >
          {tabs.map(([href, label, Icon]) => {
            const on = activeTab === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={on ? "page" : undefined}
                className={clsx("label-cond flex h-16 flex-col items-center justify-center gap-1 text-[12px]", on ? "text-ink" : "text-ink/55")}
              >
                <span className={clsx("grid h-7 w-12 place-items-center rounded-full transition-colors", on && "bg-ink text-paper")}>
                  <Icon className="size-[18px]" />
                </span>
                {label}
              </Link>
            );
          })}
        </nav>
      )}
    </div>
  );
}
