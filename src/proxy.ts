import { NextResponse, type NextRequest } from "next/server";
import { projects } from "@/lib/content";

const projectSlugs = new Set(projects.map((project) => project.slug));

/**
 * With Cache Components, pages that call notFound() at request time stream a
 * 200 with a noindex meta tag. Project slugs are a fixed list, so answer
 * unknown ones here with a real 404 status before rendering begins.
 */
export function proxy(request: NextRequest) {
  const match = request.nextUrl.pathname.match(/^\/projects\/([^/]+)\/?$/);
  if (match && !projectSlugs.has(decodeURIComponent(match[1]))) {
    const url = request.nextUrl.clone();
    url.pathname = "/not-found";
    return NextResponse.rewrite(url, { status: 404 });
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/projects/:path*"],
};
