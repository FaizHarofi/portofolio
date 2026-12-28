"use client";

import { useI18n } from "@/admin/I18nProvider";
import type { TranslationKey } from "@/admin/i18n";
import ModeToggle from "@/components/navigation/dock/mode-toggle";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@repo/design-system/components/ui/avatar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@repo/design-system/components/ui/breadcrumb";
import { Button } from "@repo/design-system/components/ui/button";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@repo/design-system/components/ui/command";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@repo/design-system/components/ui/dropdown-menu";
import { Separator } from "@repo/design-system/components/ui/separator";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from "@repo/design-system/components/ui/sidebar";
import {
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
  Search,
  Settings,
  Share2,
  User,
} from "lucide-react";
import Link from "next/link";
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

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AD";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function AdminSidebar({
  profile,
  initials,
  onLogout,
}: {
  profile: AdminUser;
  initials: string;
  onLogout: () => void;
}) {
  const pathname = usePathname() ?? "";
  const { t } = useI18n();
  const { isMobile, setOpenMobile } = useSidebar();

  const closeMobile = () => {
    if (isMobile) setOpenMobile(false);
  };

  const isActive = (item: NavItem) =>
    item.exact
      ? pathname === item.href
      : pathname === item.href || pathname.startsWith(`${item.href}/`);

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild tooltip="Portofolio Admin CMS">
              <Link href="/admin" onClick={closeMobile}>
                <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg">
                  <CommandIcon className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">Portofolio</span>
                  <span className="text-muted-foreground truncate text-xs">Admin CMS</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {NAV_GROUPS.map((group) => (
          <SidebarGroup key={group.title}>
            <SidebarGroupLabel>{t(group.title)}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const IconComp = item.icon;
                  const active = isActive(item);
                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        asChild
                        isActive={active}
                        tooltip={t(item.label)}
                      >
                        <Link href={item.href} onClick={closeMobile}>
                          <IconComp />
                          <span>{t(item.label)}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip={t("nav.viewSite")}>
              <Link href="/" onClick={closeMobile}>
                <ExternalLink />
                <span>{t("nav.viewSite")}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip={t("nav.logout")} onClick={onLogout}>
              <LogOut />
              <span>{t("nav.logout")}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild tooltip={profile.name}>
              <Link href="/admin/settings" onClick={closeMobile}>
                <Avatar className="size-8 rounded-lg">
                  {profile.avatar && <AvatarImage src={profile.avatar} alt={profile.name} />}
                  <AvatarFallback className="rounded-lg text-xs">{initials}</AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">{profile.name}</span>
                  <span className="text-muted-foreground truncate text-xs">
                    {profile.email}
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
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

  const [commandOpen, setCommandOpen] = useState(false);

  const profile: AdminUser = user ?? { name: "Admin", email: "admin@portfolio" };
  const initials = useMemo(() => initialsOf(profile.name), [profile.name]);

  useEffect(() => {
    try {
      document.documentElement.removeAttribute("data-theme");
      localStorage.removeItem("data-theme");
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
    await fetch("/api/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  };

  const commandItems = useMemo(
    () => [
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
    ],
    [router, t],
  );

  return (
    <SidebarProvider>
      <AdminSidebar profile={profile} initials={initials} onLogout={handleLogout} />

      <SidebarInset>
        <header className="bg-background/95 supports-[backdrop-filter]:bg-background/60 sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b px-4 backdrop-blur">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />

          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                {breadcrumb.section && breadcrumb.section.href !== "/admin" ? (
                  <BreadcrumbLink asChild>
                    <Link href="/admin">{t("nav.dashboard")}</Link>
                  </BreadcrumbLink>
                ) : (
                  <BreadcrumbPage>{t("nav.dashboard")}</BreadcrumbPage>
                )}
              </BreadcrumbItem>
              {breadcrumb.section && breadcrumb.section.href !== "/admin" && (
                <>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    {breadcrumb.sub ? (
                      <BreadcrumbLink asChild>
                        <Link href={breadcrumb.section.href}>{breadcrumb.section.label}</Link>
                      </BreadcrumbLink>
                    ) : (
                      <BreadcrumbPage>{breadcrumb.section.label}</BreadcrumbPage>
                    )}
                  </BreadcrumbItem>
                </>
              )}
              {breadcrumb.sub && (
                <>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage>{breadcrumb.sub}</BreadcrumbPage>
                  </BreadcrumbItem>
                </>
              )}
            </BreadcrumbList>
          </Breadcrumb>

          <div className="ml-auto flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="text-muted-foreground h-8 gap-2 rounded-md px-2.5 font-normal"
              onClick={() => setCommandOpen(true)}
            >
              <Search className="size-3.5" />
              <span className="hidden sm:inline">{t("common.search")}</span>
              <kbd className="bg-muted text-muted-foreground pointer-events-none hidden h-5 items-center gap-1 rounded border px-1.5 font-mono text-[10px] font-medium select-none sm:inline-flex">
                Ctrl K
              </kbd>
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="size-8 rounded-md p-0"
              aria-label="Toggle theme"
              asChild
            >
              <div
                role="button"
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    (event.currentTarget.firstElementChild as HTMLElement | null)?.click();
                  }
                }}
              >
                <ModeToggle />
              </div>
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8 rounded-full"
                  aria-label="Account menu"
                >
                  <Avatar className="size-8">
                    {profile.avatar && <AvatarImage src={profile.avatar} alt={profile.name} />}
                    <AvatarFallback className="text-xs">{initials}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col gap-0.5">
                    <p className="truncate text-sm font-medium">{profile.name}</p>
                    <p className="text-muted-foreground truncate text-xs">{profile.email}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem asChild>
                    <Link href="/admin/settings">
                      <Settings />
                      <span>{t("nav.settings")}</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/">
                      <ExternalLink />
                      <span>{t("nav.viewSite")}</span>
                    </Link>
                  </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onClick={handleLogout}
                >
                  <LogOut />
                  <span>{t("nav.logout")}</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 p-4 md:p-6">
          {children}
        </main>
      </SidebarInset>

      <CommandDialog
        open={commandOpen}
        onOpenChange={setCommandOpen}
        title={t("common.search")}
      >
        <CommandInput placeholder={t("table.searchPlaceholder")} />
        <CommandList>
          <CommandEmpty>{t("table.noResults")}</CommandEmpty>
          <CommandGroup heading={t("nav.sectionOverview")}>
            {commandItems.map((item) => {
              const IconComp = item.icon;
              return (
                <CommandItem
                  key={item.id}
                  onSelect={() => {
                    setCommandOpen(false);
                    item.run();
                  }}
                >
                  <IconComp />
                  <span>{item.label}</span>
                </CommandItem>
              );
            })}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </SidebarProvider>
  );
}
