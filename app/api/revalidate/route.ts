import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

function secretsMatch(provided: string, expected: string): boolean {
  const left = Buffer.from(provided);
  const right = Buffer.from(expected);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

/**
 * POST /api/revalidate?secret=...
 * Called by the backend after featured-product writes.
 * Next.js 16 requires a cache-life profile; `{ expire: 0 }` drops the tag immediately.
 */
export async function POST(request: NextRequest) {
  const secret = request.nextUrl.searchParams.get("secret") ?? "";
  const expected = process.env.REVALIDATE_SECRET ?? "";
  if (!expected || !secret || !secretsMatch(secret, expected)) {
    return NextResponse.json({ error: "Invalid secret" }, { status: 401 });
  }

  revalidateTag("featured", { expire: 0 });
  return NextResponse.json({ revalidated: true, tag: "featured" });
}
