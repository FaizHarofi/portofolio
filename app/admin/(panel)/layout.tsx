import { AdminShell } from "@/admin/components/AdminShell";
import { SupabaseNotice } from "@/admin/components/SupabaseNotice";
import { AUTH_COOKIE, verifyAuthToken } from "@/lib/auth";
import { resolveAvatarUrl } from "@/lib/avatar";
import { getPerson, getSocial } from "@/lib/data/content";
import { getSupabaseStatus } from "@/lib/supabase/status";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();

  if (!verifyAuthToken(cookieStore.get(AUTH_COOKIE)?.value)) {
    redirect("/admin/login");
  }

  const [status, person, socials] = await Promise.all([
    getSupabaseStatus(),
    getPerson(),
    getSocial(),
  ]);

  return (
    <AdminShell
      user={{
        name: person.name,
        email: person.email,
        avatar: resolveAvatarUrl(person.avatar, socials) || undefined,
      }}
    >
      <SupabaseNotice enabled={status.enabled} reason={status.reason} />
      {children}
    </AdminShell>
  );
}
