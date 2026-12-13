import "@/admin/shadcn-admin.scss";
import { I18nProvider } from "@/admin/I18nProvider";
import { getAdminLanguage } from "@/lib/data/settings";
import { GeistSans } from "geist/font/sans";
import type { Metadata } from "next";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminRootLayout({ children }: { children: React.ReactNode }) {
  const language = await getAdminLanguage();

  return (
    <I18nProvider initialLanguage={language}>
      <div className={`shadcn-admin ${GeistSans.variable}`}>{children}</div>
    </I18nProvider>
  );
}
