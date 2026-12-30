import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

function addSecurityHeaders(response: NextResponse) {
  response.headers.set("Strict-Transport-Security", "max-age=31536000");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Permitted-Cross-Domain-Policies", "none");
  response.headers.set("Content-Security-Policy", "frame-ancestors 'none'; object-src 'none'; base-uri 'self'");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "camera=(self), microphone=(self), geolocation=(), payment=()");
  return response;
}

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return addSecurityHeaders(response);

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet: { name: string; value: string; options?: Parameters<typeof response.cookies.set>[2] }[]) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const { data: { user } } = await supabase.auth.getUser();

  // Legacy accounts must explicitly accept the same 13+ self-attestation as new signups.
  const ageGatePath = request.nextUrl.pathname;
  const ageGateExempt = ageGatePath === "/confirmer-age"
    || ageGatePath === "/connexion"
    || ageGatePath === "/maintenance"
    || ageGatePath === "/fonction-desactivee"
    || ageGatePath === "/confidentialite"
    || ageGatePath === "/conditions"
    || ageGatePath === "/standards"
    || ageGatePath === "/manifest.webmanifest"
    || ageGatePath.startsWith("/auth/")
    || ageGatePath.startsWith("/.well-known/")
    || ageGatePath.startsWith("/_next/");
  if (user && user.user_metadata?.age_confirmed !== true && !ageGateExempt) {
    const ageUrl = request.nextUrl.clone();
    ageUrl.pathname = "/confirmer-age";
    ageUrl.search = "";
    ageUrl.searchParams.set("next", ageGatePath + request.nextUrl.search);
    const ageResponse = NextResponse.redirect(ageUrl);
    response.cookies.getAll().forEach(cookie => ageResponse.cookies.set(cookie));
    return addSecurityHeaders(ageResponse);
  }
  if (user && !request.nextUrl.pathname.startsWith("/connexion") && !request.nextUrl.pathname.startsWith("/auth/")) {
    const { data: assurance } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (assurance?.nextLevel === "aal2" && assurance.currentLevel !== "aal2") {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/connexion";
      loginUrl.searchParams.set("next", request.nextUrl.pathname + request.nextUrl.search);
      const redirectResponse = NextResponse.redirect(loginUrl);
      response.cookies.getAll().forEach(cookie => redirectResponse.cookies.set(cookie));
      return addSecurityHeaders(redirectResponse);
    }
  }

  const path = request.nextUrl.pathname;
  const exempt = path === "/maintenance" || path === "/connexion" || path.startsWith("/admin") || path.startsWith("/auth/") || path.startsWith("/_next/");
  if (!exempt) {
    const { data: controls } = await supabase.rpc("get_runtime_controls");
    if (controls?.maintenance_mode) {
      const { data: isAdmin } = user ? await supabase.rpc("is_sanko_admin") : { data: false };
      if (!isAdmin) {
        const maintenanceUrl = request.nextUrl.clone();
        maintenanceUrl.pathname = "/maintenance";
        maintenanceUrl.search = "";
        const redirectResponse = NextResponse.redirect(maintenanceUrl);
        response.cookies.getAll().forEach(cookie => redirectResponse.cookies.set(cookie));
        return addSecurityHeaders(redirectResponse);
      }
    }
    const featureKey = path.startsWith("/videos") ? "videos_enabled"
      : path.startsWith("/marche") ? "market_enabled"
      : path.startsWith("/messages") ? "messages_enabled"
      : path.startsWith("/communautes") ? "communities_enabled"
      : path.startsWith("/publier") ? "publishing_enabled"
      : null;
    if (featureKey && controls?.[featureKey] === false) {
      const disabledUrl = request.nextUrl.clone();
      disabledUrl.pathname = "/fonction-desactivee";
      disabledUrl.search = "";
      const redirectResponse = NextResponse.redirect(disabledUrl);
      response.cookies.getAll().forEach(cookie => redirectResponse.cookies.set(cookie));
      return addSecurityHeaders(redirectResponse);
    }
  }
  return addSecurityHeaders(response);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
