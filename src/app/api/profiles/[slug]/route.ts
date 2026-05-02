import { NextResponse } from "next/server";

import { getProfileBySlug } from "@/lib/repositories";

type Context = {
  params: Promise<{ slug: string }>;
};

export async function GET(_request: Request, context: Context) {
  const params = await context.params;
  const profile = await getProfileBySlug(params.slug);

  if (!profile) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  return NextResponse.json(profile);
}

