import { AboutEditor } from "@/admin/components/AboutEditor";
import { SetupNotice } from "@/admin/components/SetupNotice";
import { getAdminAboutForm } from "@/admin/site-content";

export default async function AdminAboutPage() {
  try {
    const initial = await getAdminAboutForm();
    return <AboutEditor initial={initial} />;
  } catch (error) {
    console.error("[admin/about]", error);
    return <SetupNotice />;
  }
}
