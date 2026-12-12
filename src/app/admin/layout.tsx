import "@/admin/shadcn-admin.scss";
import { I18nProvider } from "@/admin/I18nProvider";
import { getAdminLanguage } from "@/lib/data/settings";

export default async function AdminRootLayout({ children }: { children: React.ReactNode }) {
  const language = await getAdminLanguage();

  return (
    <I18nProvider initialLanguage={language}>
      <div className="shadcn-admin">{children}</div>
    </I18nProvider>
  );
}
