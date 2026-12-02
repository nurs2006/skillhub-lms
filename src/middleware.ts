import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, ruleFor } from "@/lib/roles";

/**
 * Первый рубеж (US-03, НФТ-06): без cookie сессии закрытые страницы
 * перенаправляют на вход, закрытые API отвечают 401.
 * Проверка роли и срока сессии выполняется на сервере (layout / route handler) по БД.
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const rule = ruleFor(pathname);
  if (!rule) return NextResponse.next();

  if (request.cookies.get(SESSION_COOKIE)?.value) return NextResponse.next();

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const url = request.nextUrl.clone();
  url.pathname = "/login";
  url.search = `?next=${encodeURIComponent(pathname)}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/admin/:path*", "/mentor/:path*", "/dashboard/:path*", "/faq/:path*", "/faq", "/api/:path*"],
};
