
import { createServerClient } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";

import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

const handleI18nRouting = createMiddleware(routing);

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },

        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });

          supabaseResponse = NextResponse.next({
            request,
          });

          cookiesToSet.forEach(({ name, value, options }) => {
            supabaseResponse.cookies.set(name, value, options);
          });

          if (headers) {
            Object.entries(headers).forEach(([name, value]) => {
              supabaseResponse.headers.set(name, value);
            });
          }
        },
      },
    }
  );

  // Refresh Supabase Auth session
  await supabase.auth.getClaims();

  // Handle language routing
  const intlResponse = handleI18nRouting(request);

  // Preserve Supabase cookies
  supabaseResponse.cookies.getAll().forEach((cookie) => {
    intlResponse.cookies.set(cookie);
  });

  // Preserve Supabase cache headers
  ["cache-control", "expires", "pragma"].forEach((name) => {
    const value = supabaseResponse.headers.get(name);

    if (value) {
      intlResponse.headers.set(name, value);
    }
  });

  return intlResponse;
}

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
