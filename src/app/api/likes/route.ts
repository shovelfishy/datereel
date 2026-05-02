import { NextRequest, NextResponse } from "next/server";

import { DEMO_CURRENT_USER_ID } from "@/lib/config";
import { upsertLike, withdrawLike } from "@/lib/repositories";

type LikePayload = {
  likedUserId?: number;
  introMessage?: string;
};

export async function POST(request: NextRequest) {
  const body = (await request.json()) as LikePayload;
  const likedUserId = body.likedUserId;
  const introMessage = body.introMessage?.trim() || null;

  if (!likedUserId || !Number.isInteger(likedUserId)) {
    return NextResponse.json({ error: "likedUserId must be an integer" }, { status: 400 });
  }

  if (likedUserId === DEMO_CURRENT_USER_ID) {
    return NextResponse.json({ error: "Cannot like your own profile" }, { status: 400 });
  }

  if (introMessage && introMessage.length > 300) {
    return NextResponse.json(
      { error: "introMessage must be 300 characters or less" },
      { status: 400 },
    );
  }

  await upsertLike(DEMO_CURRENT_USER_ID, likedUserId, introMessage);

  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest) {
  const body = (await request.json()) as LikePayload;
  const likedUserId = body.likedUserId;

  if (!likedUserId || !Number.isInteger(likedUserId)) {
    return NextResponse.json({ error: "likedUserId must be an integer" }, { status: 400 });
  }

  if (likedUserId === DEMO_CURRENT_USER_ID) {
    return NextResponse.json({ error: "Cannot unlike your own profile" }, { status: 400 });
  }

  await withdrawLike(DEMO_CURRENT_USER_ID, likedUserId);
  return NextResponse.json({ ok: true });
}
