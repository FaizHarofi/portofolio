import { SetupNotice } from "@/admin/components/SetupNotice";
import { SocialEditor } from "@/admin/components/SocialEditor";
import { getAdminSocialForm } from "@/admin/site-content";

export default async function AdminSocialPage() {
  try {
    const initial = await getAdminSocialForm();
    return <SocialEditor initial={initial} />;
  } catch (error) {
    console.error("[admin/social]", error);
    return <SetupNotice />;
  }
}
