import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PUBLIC_ROUTES = ["/", "/login", "/signup"];
const PROTECTED_ROUTES_PREFIX = [
  "/dashboard",
  "/roster",
  "/prep",
  "/game-mode",
  "/notes",
  "/settings",
  "/onboarding",
];

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });
  const pathname = request.nextUrl.pathname;

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // PUBLIC ROUTES: allow always
  if (PUBLIC_ROUTES.includes(pathname)) {
    // If authenticated user visits /login or /signup, redirect to /dashboard
    if (user && (pathname === "/login" || pathname === "/signup")) {
      const url = request.nextUrl.clone();
      url.pathname = "/dashboard";
      return NextResponse.redirect(url);
    }
    return supabaseResponse;
  }

  // PROTECTED ROUTES: require auth
  const isProtected = PROTECTED_ROUTES_PREFIX.some(
    (prefix) => pathname === prefix || pathname.startsWith(prefix + "/")
  );

  if (isProtected && !user) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  if (isProtected && user) {
    // Check onboarding status: does user have a team selected?
    const { data: profile } = await supabase
      .from("announcer_profiles")
      .select("favorite_teams")
      .eq("user_id", user.id)
      .maybeSingle();

    const favoriteTeams = (profile as { favorite_teams?: string[] } | null)?.favorite_teams;
    const hasTeam = Array.isArray(favoriteTeams) && favoriteTeams.length > 0;

    // If on /onboarding and already has a team, redirect to /dashboard
    // UNLESS they have ?change=true (user explicitly wants to switch teams)
    if (pathname === "/onboarding" && hasTeam && !request.nextUrl.searchParams.has("change")) {
      const url = request.nextUrl.clone();
      url.pathname = "/dashboard";
      return NextResponse.redirect(url);
    }

    // If on any protected route except /onboarding and has NO team, redirect to /onboarding
    if (pathname !== "/onboarding" && !hasTeam) {
      const url = request.nextUrl.clone();
      url.pathname = "/onboarding";
      return NextResponse.redirect(url);
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
