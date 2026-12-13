import { GalleryEditor } from "@/admin/components/GalleryEditor";
import { SetupNotice } from "@/admin/components/SetupNotice";
import { getAdminGalleryForm } from "@/admin/site-content";

export default async function AdminGalleryPage() {
  try {
    const initial = await getAdminGalleryForm();
    return <GalleryEditor initial={initial} />;
  } catch (error) {
    console.error("[admin/gallery]", error);
    return <SetupNotice />;
  }
}
