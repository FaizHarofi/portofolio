"use client";

import { useI18n } from "@/admin/I18nProvider";
import type { TranslationKey } from "@/admin/i18n";
import { Avatar, Button, Dialog, Dropdown, Input, Separator } from "@/admin/ui";
import classNames from "classnames";
import {
  AlertTriangle,
  Check,
  ChevronRight,
  Command as CommandIcon,
  ExternalLink,
  FilePlus2,
  FileText,
  FolderKanban,
  FolderPlus,
  HardDrive,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  Monitor,
  Moon,
  PanelLeft,
  Search,
  Settings,
  Share2,
  Sun,
  User,
  X,
} from "lucide-react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { usePathname, useRouter } from "next/navigation";
import type React from "react";
import { useEffect, useMemo, useState } from "react";

interface NavItem {
  href: string;
  label: TranslationKey;
  icon: React.ComponentType<{ className?: string }>;
  exact?: boolean;
}

interface AdminUser {
  name: string;
  email: string;
  avatar?: string;
}

const NAV_GROUPS: Array<{ title: TranslationKey; items: NavItem[] }> = [
  {
    title: "nav.sectionOverview",
    items: [
      { href: "/admin", label: "nav.dashboard", icon: LayoutDashboard, exact: true },
      { href: "/admin/blog", label: "nav.blog", icon: FileText },
      { href: "/admin/project", label: "nav.projects", icon: FolderKanban },
    ],
  },
  {
    title: "nav.sectionManagement",
    items: [
      { href: "/admin/about", label: "nav.about", icon: User },
      { href: "/admin/gallery", label: "nav.gallery", icon: Images },
      { href: "/admin/social", label: "nav.social", icon: Share2 },
      { href: "/admin/media", label: "nav.media", icon: HardDrive },
    ],
  },
  {
    title: "nav.sectionSite",
    items: [{ href: "/admin/settings", label: "nav.settings", icon: Settings }],
  },
];

const ROUTE_LABELS: Array<{ prefix: string; label: TranslationKey; exact?: boolean }> = [
  { prefix: "/admin", label: "nav.dashboard", exact: true },
  { prefix: "/admin/blog", label: "nav.blog" },
  { prefix: "/admin/project", label: "nav.projects" },
  { prefix: "/admin/about", label: "nav.about" },
  { prefix: "/admin/gallery", label: "nav.gallery" },
  { prefix: "/admin/social", label: "nav.social" },
  { prefix: "/admin/media", label: "nav.media" },
  { prefix: "/admin/settings", label: "nav.settings" },
];

type ThemeMode = "light" | "dark" | "system";

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AD";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function applyTheme(mode: ThemeMode, setTheme?: (theme: string) => void) {
  try {
    setTheme?.(mode);
    localStorage.setItem("data-theme", mode);
    const resolved =
      mode === "system"
        ? window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light"
        : mode;
    document.documentElement.setAttribute("data-theme", resolved);
  } catch {
    // ignore storage failures
  }
}

export function AdminShell({
  user,
  children,
}: {
  user?: AdminUser;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname() ?? "";
  const { t } = useI18n();
  const { theme: nextTheme, setTheme: setNextTheme } = useTheme();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [commandQuery, setCommandQuery] = useState("");
  const [themeOpen, setThemeOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [themeMode, setThemeMode] = useState<ThemeMode>("system");

  const profile: AdminUser = user ?? { name: "Admin", email: "admin@portfolio" };
  const initials = useMemo(() => initialsOf(profile.name), [profile.name]);

  useEffect(() => {
    try {
      const savedSidebar = localStorage.getItem("sa-sidebar-collapsed");
      if (savedSidebar === "true") setCollapsed(true);

      if (nextTheme === "light" || nextTheme === "dark" || nextTheme === "system") {
        setThemeMode(nextTheme);
      } else {
        const savedTheme = localStorage.getItem("data-theme");
        if (savedTheme === "light" || savedTheme === "dark" || savedTheme === "system") {
          setThemeMode(savedTheme);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const toggleSidebar = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("sa-sidebar-collapsed", String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const selectTheme = (next: ThemeMode) => {
    setThemeMode(next);
    applyTheme(next, setNextTheme);
    setThemeOpen(false);
  };

  const isActive = (item: NavItem) =>
    item.exact
      ? pathname === item.href
      : pathname === item.href || pathname.startsWith(`${item.href}/`);

  const breadcrumb = useMemo(() => {
    const matched = ROUTE_LABELS.find((route) =>
      route.exact
        ? pathname === route.prefix
        : pathname === route.prefix || pathname.startsWith(`${route.prefix}/`),
    );
    const section = matched ? { href: matched.prefix, label: t(matched.label) } : null;
    const isSubNew = pathname.endsWith("/new");
    const isSubEdit =
      matched && !matched.exact && pathname !== matched.prefix && !isSubNew;
    return {
      section,
      sub: isSubNew ? t("common.create") : isSubEdit ? t("common.edit") : null,
    };
  }, [pathname, t]);

  const handleLogout = async () => {
    setProfileOpen(false);
    setMobileOpen(false);
    await fetch("/api/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  };

  const commandItems = useMemo(() => {
    const items = [
      ...NAV_GROUPS.flatMap((group) =>
        group.items.map((item) => ({
          id: item.href,
          label: t(item.label),
          icon: item.icon,
          run: () => router.push(item.href),
        })),
      ),
      {
        id: "new-blog",
        label: t("dashboard.newPost"),
        icon: FilePlus2,
        run: () => router.push("/admin/blog/new"),
      },
      {
        id: "new-project",
        label: t("dashboard.newProject"),
        icon: FolderPlus,
        run: () => router.push("/admin/project/new"),
      },
      {
        id: "view-site",
        label: t("nav.viewSite"),
        icon: ExternalLink,
        run: () => router.push("/"),
      },
    ];

    const q = commandQuery.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => item.label.toLowerCase().includes(q));
  }, [commandQuery, router, t]);

  const renderSidebarInner = (isCollapsed: boolean, onNavigate?: () => void) => (
    <>
      <Link href="/admin" className="sa-sidebar-brand" onClick={onNavigate}>
        <span className="sa-brand-mark">
          <CommandIcon size={16} />
        </span>
        {!isCollapsed && (
          <span className="sa-brand-text">
            <span className="sa-brand-name">Portofolio</span>
            <span className="sa-brand-sub">Admin CMS</span>
          </span>
        )}
      </Link>

      <div className="sa-sidebar-content">
        {NAV_GROUPS.map((group) => (
          <div key={group.title} className="sa-nav-group">
            {!isCollapsed && <span className="sa-nav-group-label">{t(group.title)}</span>}
            {group.items.map((item) => {
              const IconComp = item.icon;
              const active = isActive(item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={isCollapsed ? t(item.label) : undefined}
                  className={classNames("sa-nav-item", active && "sa-nav-item--active")}
                  onClick={onNavigate}
                >
                  <IconComp />
                  {!isCollapsed && <span>{t(item.label)}</span>}
                </Link>
              );
            })}
          </div>
        ))}
      </div>

      <div className="sa-sidebar-footer">
        <Link
          href="/"
          title={isCollapsed ? t("nav.viewSite") : undefined}
          className="sa-nav-item"
          onClick={onNavigate}
        >
          <ExternalLink />
          {!isCollapsed && <span>{t("nav.viewSite")}</span>}
        </Link>
        <button
          type="button"
          title={isCollapsed ? t("nav.logout") : undefined}
          className="sa-nav-item"
          onClick={handleLogout}
        >
          <LogOut />
          {!isCollapsed && <span>{t("nav.logout")}</span>}
        </button>

        {!isCollapsed && (
          <div className="sa-user-tile" style={{ marginTop: 4 }}>
            <Avatar src={profile.avatar} alt={profile.name} fallback={initials} size="sm" />
            <div className="sa-brand-text">
              <span className="sa-brand-name" style={{ fontSize: 13 }}>
                {profile.name}
              </span>
              <span className="sa-brand-sub">{profile.email}</span>
            </div>
          </div>
        )}
      </div>
    </>
  );

  return (
    <div className="sa-shell">
      <aside className={classNames("sa-sidebar", collapsed && "sa-sidebar--collapsed")}>
        {renderSidebarInner(collapsed)}
      </aside>

      {mobileOpen && (
        <div
          className="sa-sheet-backdrop"
          onClick={(event) => {
            if (event.target === event.currentTarget) setMobileOpen(false);
          }}
        >
          <div className="sa-sheet">
            <div className="sa-row-between" style={{ marginBottom: 6 }}>
              <span className="sa-text-xs sa-muted" style={{ paddingLeft: 8, fontWeight: 600 }}>
                Menu
              </span>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Close navigation"
                onClick={() => setMobileOpen(false)}
              >
                <X />
              </Button>
            </div>
            {renderSidebarInner(false, () => setMobileOpen(false))}
          </div>
        </div>
      )}

      <div className="sa-inset">
        <header className="sa-header">
          <Button
            variant="outline"
            size="icon"
            className="sa-desktop-only"
            aria-label="Toggle sidebar"
            onClick={toggleSidebar}
          >
            <PanelLeft />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="sa-mobile-only"
            aria-label="Open navigation menu"
            onClick={() => setMobileOpen(true)}
          >
            <Menu />
          </Button>

          <Separator orientation="vertical" />

          <nav className="sa-breadcrumb" aria-label="Breadcrumb">
            <Link href="/admin" className="sa-breadcrumb-link">
              {t("nav.dashboard")}
            </Link>
            {breadcrumb.section && breadcrumb.section.href !== "/admin" && (
              <>
                <ChevronRight size={14} className="sa-muted" style={{ flexShrink: 0 }} />
                {breadcrumb.sub ? (
                  <Link href={breadcrumb.section.href} className="sa-breadcrumb-link">
                    {breadcrumb.section.label}
                  </Link>
                ) : (
                  <span className="sa-breadcrumb-current">{breadcrumb.section.label}</span>
                )}
              </>
            )}
            {breadcrumb.sub && (
              <>
                <ChevronRight size={14} className="sa-muted" style={{ flexShrink: 0 }} />
                <span className="sa-breadcrumb-current">{breadcrumb.sub}</span>
              </>
            )}
          </nav>

          <div className="sa-header-actions">
            <button
              type="button"
              className="sa-search-trigger"
              onClick={() => {
                setCommandQuery("");
                setCommandOpen(true);
              }}
            >
              <span className="sa-row" style={{ gap: 7 }}>
                <Search size={14} />
                <span className="sa-desktop-only">{t("common.search")}</span>
              </span>
              <kbd className="sa-kbd sa-desktop-only">Ctrl K</kbd>
            </button>

            <Dropdown
              open={themeOpen}
              onOpenChange={setThemeOpen}
              trigger={
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Toggle theme"
                  onClick={() => setThemeOpen((prev) => !prev)}
                >
                  {themeMode === "light" ? (
                    <Sun />
                  ) : themeMode === "dark" ? (
                    <Moon />
                  ) : (
                    <Monitor />
                  )}
                </Button>
              }
            >
              <button
                type="button"
                className="sa-dropdown-item"
                onClick={() => selectTheme("light")}
              >
                <Sun />
                <span style={{ flex: 1 }}>Light</span>
                {themeMode === "light" && <Check size={14} />}
              </button>
              <button
                type="button"
                className="sa-dropdown-item"
                onClick={() => selectTheme("dark")}
              >
                <Moon />
                <span style={{ flex: 1 }}>Dark</span>
                {themeMode === "dark" && <Check size={14} />}
              </button>
              <button
                type="button"
                className="sa-dropdown-item"
                onClick={() => selectTheme("system")}
              >
                <Monitor />
                <span style={{ flex: 1 }}>System</span>
                {themeMode === "system" && <Check size={14} />}
              </button>
            </Dropdown>

            <Dropdown
              open={profileOpen}
              onOpenChange={setProfileOpen}
              trigger={
                <button
                  type="button"
                  aria-label="Account menu"
                  style={{ border: "none", background: "transparent", padding: 0 }}
                  onClick={() => setProfileOpen((prev) => !prev)}
                >
                  <Avatar src={profile.avatar} alt={profile.name} fallback={initials} size="sm" />
                </button>
              }
            >
              <div className="sa-dropdown-label">
                <div className="sa-truncate">{profile.name}</div>
                <div className="sa-text-xs sa-muted sa-truncate" style={{ fontWeight: 400 }}>
                  {profile.email}
                </div>
              </div>
              <Separator />
              <Link
                href="/admin/settings"
                className="sa-dropdown-item"
                onClick={() => setProfileOpen(false)}
              >
                <Settings />
                <span>{t("nav.settings")}</span>
              </Link>
              <Link
                href="/"
                className="sa-dropdown-item"
                onClick={() => setProfileOpen(false)}
              >
                <ExternalLink />
                <span>{t("nav.viewSite")}</span>
              </Link>
              <Separator />
              <button
                type="button"
                className="sa-dropdown-item sa-dropdown-item--danger"
                onClick={handleLogout}
              >
                <LogOut />
                <span>{t("nav.logout")}</span>
              </button>
            </Dropdown>
          </div>
        </header>

        <main className="sa-main">{children}</main>
      </div>

      <Dialog
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        title={t("common.search")}
      >
        <div className="sa-stack-sm">
          <Input
            autoFocus
            placeholder={t("table.searchPlaceholder")}
            prefixIcon={<Search />}
            value={commandQuery}
            onChange={(event) => setCommandQuery(event.target.value)}
          />
          <div className="sa-stack-xs" style={{ marginTop: 4 }}>
            {commandItems.length === 0 ? (
              <div className="sa-text-sm sa-muted" style={{ padding: "18px 8px", textAlign: "center" }}>
                <AlertTriangle size={16} style={{ verticalAlign: "middle", marginRight: 6 }} />
                {t("table.noResults")}
              </div>
            ) : (
              commandItems.map((item) => {
                const IconComp = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className="sa-cmd-item"
                    onClick={() => {
                      setCommandOpen(false);
                      item.run();
                    }}
                  >
                    <IconComp />
                    <span>{item.label}</span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </Dialog>
    </div>
  );
}
