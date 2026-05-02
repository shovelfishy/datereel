import { DEMO_CURRENT_USER_ID } from "@/lib/config";
import { getFeedPage } from "@/lib/repositories";

import { FeedClient } from "./ui/feed-client";

const PAGE_SIZE = 6;

export default async function Home() {
  const initialItems = await getFeedPage(DEMO_CURRENT_USER_ID, 0, PAGE_SIZE);
  const initialNextCursor = initialItems.length < PAGE_SIZE ? null : initialItems.length;

  return <FeedClient initialItems={initialItems} initialNextCursor={initialNextCursor} />;
}

