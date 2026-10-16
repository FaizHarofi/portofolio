import { I18nProvider } from "@/admin/I18nProvider";
import { getAdminLanguage } from "@/lib/data/settings";
import { DialogProvider } from "@once-ui-system/core";

export default async function AdminRootLayout({ children }: { children: React.ReactNode }) {
  const language = await getAdminLanguage();

  return (
    <I18nProvider initialLanguage={language}>
      <DialogProvider>{children}</DialogProvider>
    </I18nProvider>
  );
}
