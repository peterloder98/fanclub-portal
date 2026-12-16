import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function requireClubDocumentsAdmin(): Promise<
  { ok: true } | { ok: false; response: NextResponse }
> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Bitte neu anmelden und den Beleg erneut hochladen." },
        { status: 401 },
      ),
    };
  }

  const { data: me } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();
  if (me?.role !== "admin") {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Keine Berechtigung für den Beleg-Upload." },
        { status: 403 },
      ),
    };
  }
  return { ok: true };
}
