import { SettingsEditor } from "@/admin/components/SettingsEditor";
import { SetupNotice } from "@/admin/components/SetupNotice";
import { getAdminSettingsForm } from "@/admin/site-content";

export default async function AdminSettingsPage() {
  try {
    const initial = await getAdminSettingsForm();
    return <SettingsEditor initial={initial} />;
  } catch (error) {
    console.error("[admin/settings]", error);
    return <SetupNotice />;
  }
}
