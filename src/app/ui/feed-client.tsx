"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { UIEvent } from "react";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import { FaRegMessage } from "react-icons/fa6";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { FeedItem } from "@/lib/repositories";
import { DEMO_CURRENT_USER_ID } from "@/lib/config";

type Props = {
  initialItems: FeedItem[];
  initialNextCursor: number | null;
};

type FeedResponse = {
  items: FeedItem[];
  nextCursor: number | null;
};

export function FeedClient({ initialItems, initialNextCursor }: Props) {
  const FEED_STATE_KEY = "ditto:feed-state";
  function readPersistedFeedState() {
    if (typeof window === "undefined") {
      return null;
    }
    const raw = sessionStorage.getItem(FEED_STATE_KEY);
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as { activeIndex?: number; scrollTop?: number };
    } catch {
      return null;
    }
  }

  const containerRef = useRef<HTMLElement | null>(null);
  const [items, setItems] = useState<FeedItem[]>(initialItems);
  const [nextCursor, setNextCursor] = useState<number | null>(initialNextCursor);
  const [isLoading, setIsLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(() => {
    const persisted = readPersistedFeedState();
    return typeof persisted?.activeIndex === "number" && persisted.activeIndex >= 0
      ? persisted.activeIndex
      : 0;
  });
  const [activeLikeUserId, setActiveLikeUserId] = useState<number | null>(null);
  const [messageDraft, setMessageDraft] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const videoRefs = useRef(new Map<number, HTMLVideoElement>());

  const WINDOW_RADIUS = 2;
  const CARD_HEIGHT_PX = 900;
  const startIndex = Math.max(0, activeIndex - WINDOW_RADIUS);
  const endIndex = Math.min(items.length - 1, activeIndex + WINDOW_RADIUS);
  const windowItems = useMemo(
    () =>
      items
        .map((item, index) => ({ item, index }))
        .filter(({ index }) => index >= startIndex && index <= endIndex),
    [endIndex, items, startIndex],
  );
  const hasRestoredRef = useRef(false);

  const activeLikeItem = useMemo(
    () => items.find((item) => item.userId === activeLikeUserId) ?? null,
    [items, activeLikeUserId],
  );
  const likedUserIds = useMemo(
    () =>
      new Set(
        items
          .filter((item) => item.viewerLikeStatus !== null && item.viewerLikeStatus !== "withdrawn")
          .map((item) => item.userId),
      ),
    [items],
  );

  const loadMore = useCallback(async () => {
    if (nextCursor === null || isLoading) {
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`/api/feed?cursor=${nextCursor}`);
      if (!response.ok) {
        throw new Error("Could not load profiles.");
      }
      const data = (await response.json()) as FeedResponse;
      setItems((prev) => [...prev, ...data.items]);
      setNextCursor(data.nextCursor);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unexpected error.";
      setFeedback(message);
    } finally {
      setIsLoading(false);
    }
    console.log(items)
  }, [isLoading, nextCursor]);

  async function submitLike(likedUserId: number, introMessage?: string) {
    const response = await fetch("/api/likes", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        likedUserId,
        introMessage: introMessage?.trim() ? introMessage.trim() : undefined,
      }),
    });

    if (!response.ok) {
      const data = (await response.json()) as { error?: string };
      throw new Error(data.error ?? "Could not send like.");
    }

    setItems((prev) =>
      prev.map((item) =>
        item.userId === likedUserId
          ? { ...item, viewerLikeStatus: "pending" }
          : item,
      ),
    );
    setFeedback("Like sent.");
  }

  async function submitUnlike(likedUserId: number) {
    const response = await fetch("/api/likes", {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ likedUserId }),
    });

    if (!response.ok) {
      const data = (await response.json()) as { error?: string };
      throw new Error(data.error ?? "Could not unlike profile.");
    }

    setItems((prev) =>
      prev.map((item) =>
        item.userId === likedUserId
          ? { ...item, viewerLikeStatus: "withdrawn" }
          : item,
      ),
    );
    setFeedback("Like removed.");
  }

  async function toggleLike(likedUserId: number) {
    if (likedUserIds.has(likedUserId)) {
      await submitUnlike(likedUserId);
      return;
    }
    await submitLike(likedUserId);
  }

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.65) {
            const next = Number((entry.target as HTMLElement).dataset.index);
            if (!Number.isNaN(next)) {
              setActiveIndex(next);
            }
          }
        });
      },
      { root: container, threshold: [0.65] },
    );

    const targets = Array.from(container.querySelectorAll<HTMLElement>("[data-index]"));
    targets.forEach((target) => observer.observe(target));

    return () => observer.disconnect();
  }, [windowItems]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }

    if (hasRestoredRef.current) {
      return;
    }

    const raw = sessionStorage.getItem(FEED_STATE_KEY);
    if (!raw) {
      hasRestoredRef.current = true;
      return;
    }

    try {
      const parsed = JSON.parse(raw) as { activeIndex?: number; scrollTop?: number };
      requestAnimationFrame(() => {
        if (typeof parsed.scrollTop === "number" && parsed.scrollTop >= 0) {
          container.scrollTop = parsed.scrollTop;
        }
      });
    } catch {
      // Ignore invalid persisted state.
    }

    hasRestoredRef.current = true;
  }, [FEED_STATE_KEY]);

  useEffect(() => {
    const entries = Array.from(videoRefs.current.entries());

    entries.forEach(([index, video]) => {
      if (index === activeIndex) {
        void video.play().catch(() => {});
      } else {
        video.pause();
        try {
          video.currentTime = 0;
        } catch {
          // Ignore if media has not loaded enough to seek.
        }
      }
    });
  }, [activeIndex, windowItems]);

  function handleFeedScroll(event: UIEvent<HTMLElement>) {
    if (nextCursor === null || isLoading) {
      return;
    }

    const target = event.currentTarget;
    const nearBottom = target.scrollTop + target.clientHeight >= target.scrollHeight - target.clientHeight * 2;

    if (nearBottom) {
      void loadMore();
    }

    sessionStorage.setItem(
      FEED_STATE_KEY,
      JSON.stringify({
        activeIndex,
        scrollTop: target.scrollTop,
      }),
    );
  }
  
  return (
    <main className="mx-auto w-full max-w-md bg-[#0f0f16] text-white">
      <header className="fixed top-0 z-20 mx-auto flex w-full max-w-md items-center justify-between px-4 py-4">
        <h1 className="text-lg font-semibold tracking-tight">DateReel</h1>
      </header>

      <section
        ref={containerRef}
        className="snap-container h-dvh overflow-y-auto pt-14"
        onScroll={handleFeedScroll}
      >
        {startIndex > 0 && (
          <div aria-hidden style={{ height: `calc(${startIndex} * 100dvh)`, minHeight: startIndex * CARD_HEIGHT_PX }} />
        )}

        {windowItems.map(({ item, index }) => {
          const isActive = index === activeIndex;
            console.log(item.primaryMediaUrl, item.firstName)

          return (
            <article
              key={item.userId}
              className="snap-card relative h-dvh w-full"
              data-index={index}
              onDoubleClick={() => {
                if (!likedUserIds.has(item.userId)) {
                  void submitLike(item.userId);
                }
              }}
            >
              {item.mediaType === "video" ? (
                <video
                  ref={(node) => {
                    if (node) {
                      videoRefs.current.set(index, node);
                    } else {
                      videoRefs.current.delete(index);
                    }
                  }}
                  className="h-full w-full object-cover"
                  src={item.primaryMediaUrl}
                  autoPlay={isActive}
                  muted
                  loop
                  playsInline
                  preload="metadata"
                />
              ) : (
                <img
                  className="h-full w-full object-cover"
                  src={item.primaryMediaUrl}
                  alt={item.firstName}
                  loading={isActive ? "eager" : "lazy"}
                  decoding="async"
                />
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10" />
              
              <div className="absolute right-4 bottom-8 left-4 z-10 flex justify-between items-end">
                <div>
                    <div className="flex gap-4 items-center">
                        <h2 className="text-2xl font-semibold">
                            {item.firstName}, {item.age}
                        </h2>
                        <Link
                        href={`/profiles/${item.profileSlug}`}
                        className="inline-block rounded-full bg-white/20 px-3 py-1 text-sm"
                        onClick={() => {
                            const container = containerRef.current;
                            sessionStorage.setItem(
                            FEED_STATE_KEY,
                            JSON.stringify({
                                activeIndex: index,
                                scrollTop: container?.scrollTop ?? 0,
                            }),
                            );
                        }}
                        >
                        View
                        </Link>
                    </div>
                  <p className="text-sm text-white/85">{item.city}</p>
                  <p className="text-sm leading-6 text-white/90 mt-2">{item.caption || item.bio}</p>
                </div>

                <div className="z-10 flex flex-col gap-3 w-fit h-fit">
                    <button
                    className="rounded-full bg-white/90 p-3 text-sm font-semibold text-black cursor-pointer"
                    onClick={() => {
                        void toggleLike(item.userId);
                    }}
                    >
                    {
                        likedUserIds.has(item.userId) ? (
                            <FaHeart color={"#f22c5d"} size={28} />

                        ) : (
                            <FaRegHeart color={"#8b8b97"} size={28} />
                        )
                    }
                    </button>
                    <button
                    className="rounded-full bg-white/90 p-3 text-sm font-semibold text-black cursor-pointer flex justify-center items-center"
                    onClick={() => {
                        setActiveLikeUserId(item.userId);
                    }}
                    >
                    <FaRegMessage color="#11121b" size={24} />
                    </button>
                </div>
              </div>
            </article>
          );
        })}

        {endIndex < items.length - 1 && (
          <div
            aria-hidden
            style={{
              height: `calc(${items.length - endIndex - 1} * 100dvh)`,
              minHeight: (items.length - endIndex - 1) * CARD_HEIGHT_PX,
            }}
          />
        )}

        {nextCursor !== null && (
          <div className="flex min-h-24 items-center justify-center bg-[#0f0f16] py-6">
            <button
              className="rounded-full border border-white/60 px-4 py-2 text-sm"
              onClick={() => {
                void loadMore();
              }}
              disabled={isLoading}
            >
              {isLoading ? "Loading..." : "Load more"}
            </button>
          </div>
        )}
      </section>

      <Dialog
        open={Boolean(activeLikeItem)}
        onOpenChange={(open) => {
          if (!open) {
            setActiveLikeUserId(null);
            setMessageDraft("");
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Send intro message to {activeLikeItem?.firstName ?? "this user"}</DialogTitle>
          </DialogHeader>
          <textarea
            value={messageDraft}
            onChange={(event) => {
              setMessageDraft(event.target.value);
            }}
            maxLength={300}
            className="h-28 w-full rounded-xl border border-white/20 bg-[#0f0f16] p-3 text-sm outline-none"
            placeholder="Say hi..."
          />
          <DialogFooter>
            <DialogClose asChild>
              <button
                className="rounded-full px-4 py-2 text-sm text-white/70"
                onClick={() => {
                  setActiveLikeUserId(null);
                  setMessageDraft("");
                }}
              >
                Cancel
              </button>
            </DialogClose>
            <button
              className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-black"
              onClick={() => {
                if (!activeLikeItem) {
                  return;
                }
                void submitLike(activeLikeItem.userId, messageDraft);
                setActiveLikeUserId(null);
                setMessageDraft("");
              }}
            >
              Send Like
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {feedback && (
        <div className="fixed right-4 bottom-4 z-40 rounded-full bg-black/70 px-4 py-2 text-sm text-white">
          {feedback}
        </div>
      )}
    </main>
  );
}
