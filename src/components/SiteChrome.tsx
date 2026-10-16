"use client";

import { usePathname } from "next/navigation";
import { Flex } from "@once-ui-system/core";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { RouteGuard } from "./RouteGuard";

export function SiteChrome({ slot }: { slot: "header" | "footer" }) {
  const pathname = usePathname() ?? "";

  if (pathname.startsWith("/admin")) {
    return null;
  }

  return slot === "header" ? <Header /> : <Footer />;
}

export function SiteContentWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? "";

  if (pathname.startsWith("/admin")) {
    return <RouteGuard>{children}</RouteGuard>;
  }

  return (
    <>
      <Flex fillWidth minHeight="16" s={{ hide: true }} />
      <SiteChrome slot="header" />
      <Flex zIndex={0} fillWidth padding="l" horizontal="center" flex={1}>
        <Flex horizontal="center" fillWidth minHeight="0">
          <RouteGuard>{children}</RouteGuard>
        </Flex>
      </Flex>
      <SiteChrome slot="footer" />
    </>
  );
}
