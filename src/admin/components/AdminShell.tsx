"use client";

import { useI18n } from "@/admin/I18nProvider";
import type { TranslationKey } from "@/admin/i18n";
import { Column, Icon, Line, NavIcon, Row, Text, ToggleButton } from "@once-ui-system/core";
import { useRouter } from "next/navigation";
import type React from "react";
import { useState } from "react";

interface NavItem {
  href: string;
  label: TranslationKey;
  icon: string;
  exact?: boolean;
}

const mainNav: NavItem[] = [
  { href: "/admin", label: "nav.dashboard", icon: "home", exact: true },
  { href: "/admin/blog", label: "nav.blog", icon: "book" },
];

const projectNav: NavItem[] = [{ href: "/admin/project", label: "nav.projects", icon: "grid" }];

const managementNav: NavItem[] = [
  { href: "/admin/about", label: "nav.about", icon: "person" },
  { href: "/admin/gallery", label: "nav.gallery", icon: "gallery" },
  { href: "/admin/social", label: "nav.social", icon: "openLink" },
  { href: "/admin/media", label: "nav.media", icon: "document" },
];

const siteNav: NavItem[] = [{ href: "/admin/settings", label: "nav.settings", icon: "settings" }];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { t } = useI18n();
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  const handleLogout = async () => {
    await fetch("/api/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  };

  const renderNavList = (items: NavItem[], withIcons = true) =>
    items.map((item) => (
      <ToggleButton
        key={item.href}
        href={item.href}
        fillWidth
        horizontal="start"
        onClick={() => setIsMobileNavOpen(false)}
      >
        <Row padding="4" vertical="center" gap="12" textVariant="label-default-s">
          {withIcons ? (
            <Icon name={item.icon} onBackground="neutral-weak" size="xs" />
          ) : (
            <Line width="16" />
          )}
          {t(item.label)}
        </Row>
      </ToggleButton>
    ));

  return (
    <Column fill style={{ height: "100dvh", overflow: "hidden" }}>
      {/* Top Header referencing Header1 from dashboard reference */}
      <Row
        as="header"
        borderBottom="neutral-alpha-weak"
        fillWidth
        paddingX="m"
        minHeight="56"
        vertical="center"
        background="page"
        position="sticky"
        top="0"
        zIndex={10}
        style={{ backdropFilter: "blur(12px)" }}
      >
        <Row gap="8" vertical="center" maxWidth={12}>
          <NavIcon
            isActive={isMobileNavOpen}
            onClick={() => setIsMobileNavOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={isMobileNavOpen}
            hide
            s={{ hide: false }}
          />
          <Text variant="heading-strong-s">Portofolio</Text>
        </Row>

        {/* Mobile menu dropdown */}
        {isMobileNavOpen && (
          <Column
            top="56"
            left="0"
            position="absolute"
            padding="8"
            fillWidth
            background="page"
            borderBottom="neutral-alpha-weak"
            zIndex={10}
            style={{ maxHeight: "calc(100vh - var(--static-space-56))" }}
          >
            <Column padding="8" background="surface" border="surface" radius="l-4" gap="4">
              <Text variant="label-default-xs" onBackground="neutral-weak" paddingLeft="8">
                {t("nav.sectionOverview")}
              </Text>
              {renderNavList(mainNav)}

              <Line marginY="4" />
              <Text variant="label-default-xs" onBackground="neutral-weak" paddingLeft="8">
                {t("nav.projects")}
              </Text>
              {renderNavList(projectNav)}

              <Line marginY="4" />
              <Text variant="label-default-xs" onBackground="neutral-weak" paddingLeft="8">
                {t("nav.sectionManagement")}
              </Text>
              {renderNavList(managementNav)}

              <Line marginY="4" />
              <Text variant="label-default-xs" onBackground="neutral-weak" paddingLeft="8">
                {t("nav.sectionSite")}
              </Text>
              {renderNavList(siteNav)}

              <Line marginY="4" />
              <ToggleButton fillWidth horizontal="start" onClick={handleLogout}>
                <Row padding="4" vertical="center" gap="12" textVariant="label-default-s">
                  <Icon name="logout" onBackground="neutral-weak" size="xs" />
                  {t("nav.logout")}
                </Row>
              </ToggleButton>
            </Column>
          </Column>
        )}
      </Row>

      {/* Main Layout referencing Sidebar1 and Dashboard Layout from dashboard reference */}
      <Row fill style={{ flex: 1, height: "auto", minHeight: 0 }}>
        {/* Desktop Sidebar (Sidebar1) */}
        <Row s={{ hide: true }} maxWidth={16} width={16} padding="8">
          <Column
            maxWidth={16}
            fillHeight
            paddingX="16"
            paddingY="24"
            gap="m"
            background="surface"
            radius="l"
          >
            <Column fill gap="m" overflowY="auto" style={{ minHeight: 0 }}>
              <Column fillWidth gap="4">
                <Text
                  variant="body-default-xs"
                  onBackground="neutral-weak"
                  marginBottom="8"
                  marginLeft="16"
                >
                  {t("nav.sectionOverview")}
                </Text>
                {renderNavList(mainNav, false)}
              </Column>

              <Line />

              <Column fillWidth gap="4">
                <Text
                  variant="body-default-xs"
                  onBackground="neutral-weak"
                  marginY="8"
                  marginLeft="16"
                >
                  {t("nav.projects")}
                </Text>
                {renderNavList(projectNav, false)}
              </Column>

              <Line />

              <Column fillWidth gap="4">
                <Text
                  variant="body-default-xs"
                  onBackground="neutral-weak"
                  marginY="8"
                  marginLeft="16"
                >
                  {t("nav.sectionManagement")}
                </Text>
                {renderNavList(managementNav, false)}
              </Column>

              <Line />

              <Column fillWidth gap="4">
                <Text
                  variant="body-default-xs"
                  onBackground="neutral-weak"
                  marginY="8"
                  marginLeft="16"
                >
                  {t("nav.sectionSite")}
                </Text>
                {renderNavList(siteNav, false)}
              </Column>

              <Column fillWidth gap="4">
                <Line marginBottom="8" />
                <ToggleButton href="/" fillWidth horizontal="start">
                  <Row padding="4" vertical="center" gap="12" textVariant="label-default-s">
                    <Icon name="eye" onBackground="neutral-weak" size="xs" />
                    {t("nav.viewSite")}
                  </Row>
                </ToggleButton>
                <ToggleButton fillWidth horizontal="start" onClick={handleLogout}>
                  <Row padding="4" vertical="center" gap="12" textVariant="label-default-s">
                    <Icon name="logout" onBackground="neutral-weak" size="xs" />
                    {t("nav.logout")}
                  </Row>
                </ToggleButton>
              </Column>
            </Column>
          </Column>
        </Row>

        {/* Content Area */}
        <Row fill padding="8" style={{ minHeight: 0 }}>
          <Row fill radius="l" overflow="hidden" background="surface" style={{ minHeight: 0 }}>
            <Row
              fill
              overflowY="auto"
              horizontal="center"
              paddingX="l"
              paddingBottom="l"
              paddingTop="m"
              style={{ minHeight: 0 }}
            >
              <Column fitHeight gap="m" maxWidth="xl" fillWidth>
                {children}
              </Column>
            </Row>
          </Row>
        </Row>
      </Row>
    </Column>
  );
}
