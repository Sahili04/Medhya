import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Refreshes the session cookie and keeps signed-out visitors on the public pages.
export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const isPublic = ["/", "/login", "/register"].includes(path);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return isPublic ? NextResponse.next({ request }) : NextResponse.redirect(new URL("/login", request.url));
  }

  // Fast path: if no Supabase auth cookie exists, avoid a remote network round-trip.
  const hasAuthCookie = request.cookies.getAll().some((c) => c.name.startsWith("sb-"));
  if (!hasAuthCookie) {
    return isPublic ? NextResponse.next({ request }) : NextResponse.redirect(new URL("/login", request.url));
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (all) => {
        all.forEach((c) => request.cookies.set(c.name, c.value));
        response = NextResponse.next({ request });
        all.forEach((c) => response.cookies.set(c.name, c.value, c.options));
      },
    },
  });

  try {
    const { data } = await supabase.auth.getUser();
    if (!data.user && !isPublic)
      return NextResponse.redirect(new URL("/login", request.url));
    // Stop non-faculty before any faculty page starts rendering.
    if (data.user && path.startsWith("/faculty")) {
      const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).single();
      if (profile?.role !== "faculty") return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  } catch (err) {
    console.error("proxy auth check failed:", err);
    if (!isPublic) return NextResponse.redirect(new URL("/login", request.url));
  }
  return response;
}
export const config = { matcher: ["/((?!_next/|favicon|icon|manifest|art/|images/).*)"] };
