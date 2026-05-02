import { NextRequest, NextResponse } from "next/server";

import { DEMO_CURRENT_USER_ID } from "@/lib/config";
import { getFeedPage } from "@/lib/repositories";

const DEFAULT_LIMIT = 6;

export async function GET(request: NextRequest) {
  const cursorValue = request.nextUrl.searchParams.get("cursor");
  const cursor = cursorValue ? Number.parseInt(cursorValue, 10) : 0;

  if (cursorValue && Number.isNaN(cursor)) {
    return NextResponse.json({ error: "cursor must be a number" }, { status: 400 });
  }

  const items = await getFeedPage(DEMO_CURRENT_USER_ID, cursor, DEFAULT_LIMIT);
  const safeItems = items.filter((item) => item.userId !== DEMO_CURRENT_USER_ID);
  const nextCursor = items.length < DEFAULT_LIMIT ? null : cursor + items.length;

  return NextResponse.json({
    items: safeItems,
    nextCursor,
  });
}
