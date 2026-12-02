import { NextResponse, type NextRequest } from "next/server";
import { MEDIA_BUCKET } from "@/lib/attachments";
import { db } from "@/lib/db";
import { siteDir } from "@/lib/portfolio";
import { SITE_TYPES, isSafeSitePath, isUuid, siteExt } from "@/lib/portfolio-shared";

/**
 * Serves a student's uploaded website folder (portfolio "📁 Papka" with an index.html).
 * Students' own HTML/JS runs here, so every response is sandboxed (CSP `sandbox` without
 * allow-same-origin): the page gets an opaque origin and can't read the site's cookies or act as the viewer.
 */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string; path: string[] }> }) {
  const { id, path } = await params;
  const rel = path.map((p) => decodeURIComponent(p)).join("/");
  const type = SITE_TYPES[siteExt(rel)];
  if (!isUuid(id) || !isSafeSitePath(rel) || !type) return new NextResponse("Topilmadi", { status: 404 });
  const { data } = await db().storage.from(MEDIA_BUCKET).download(`${siteDir(id)}/${rel}`);
  if (!data) return new NextResponse("Topilmadi", { status: 404 });
  return new NextResponse(await data.arrayBuffer(), {
    headers: {
      "Content-Type": type,
      "Content-Security-Policy": "sandbox allow-scripts allow-forms allow-popups allow-modals allow-pointer-lock allow-downloads",
      "X-Content-Type-Options": "nosniff",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=300",
    },
  });
}
