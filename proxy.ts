import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Refreshes the session cookie and keeps signed-out visitors on the public pages.
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (all) => {
        all.forEach((c) => request.cookies.set(c.name, c.value));
        response = NextResponse.next({ request });
        all.forEach((c) => response.cookies.set(c.name, c.value, c.options));
      },
    },
  });
  const { data } = await supabase.auth.getUser();
  const path = request.nextUrl.pathname;
  if (!data.user && !["/", "/login", "/register"].includes(path))
    return NextResponse.redirect(new URL("/login", request.url));
  // Stop non-faculty before any faculty page starts rendering.
  if (data.user && path.startsWith("/faculty")) {
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).single();
    if (profile?.role !== "faculty") return NextResponse.redirect(new URL("/dashboard", request.url));
  }
  return response;
}
export const config = { matcher: ["/((?!_next/|favicon|icon|manifest|art/|images/).*)"] };
