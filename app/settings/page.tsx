import { redirect } from "next/navigation";

import { ProfileForm } from "@/components/profile-form";
import { createClient } from "@/lib/supabase/server";

export default async function SettingsPage() {
  const supabase = await createClient();

  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) {
    redirect("/auth/login?next=/settings");
  }

  // RLS가 본인 행만 돌려준다.
  const { data: profile } = await supabase
    .from("profiles")
    .select("email, display_name")
    .eq("id", data.claims.sub)
    .single();

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 px-4 py-6 sm:px-6">
      <h1 className="font-heading text-2xl font-semibold tracking-tight">
        설정
      </h1>
      <ProfileForm
        email={profile?.email ?? String(data.claims.email ?? "")}
        displayName={profile?.display_name ?? ""}
      />
    </main>
  );
}
