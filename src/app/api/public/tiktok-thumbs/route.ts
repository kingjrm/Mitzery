import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const ALLOWED_VIDEO_IDS = [
  "7667895959052897557",
  "7678651224224238868",
  "7699671574445706517",
  "7722715708739702036",
  "7721697906503322900",
  "7719846838509145365",
];

interface CachedThumb {
  id: string;
  thumbnailUrl: string | null;
  title: string | null;
}

const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

const globalCache = globalThis as unknown as {
  __mitzukiTiktokThumbCache?: { data: CachedThumb[]; expiresAt: number };
};

export async function GET() {
  const now = Date.now();
  const cached = globalCache.__mitzukiTiktokThumbCache;
  if (cached && cached.expiresAt > now) {
    return NextResponse.json(
      { thumbs: cached.data },
      {
        headers: {
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=7200",
        },
      }
    );
  }

  const results = await Promise.all(
    ALLOWED_VIDEO_IDS.map(async (id): Promise<CachedThumb> => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3500);
      try {
        const videoUrl = `https://www.tiktok.com/@mitzuki.exe/video/${id}`;
        const res = await fetch(
          `https://www.tiktok.com/oembed?url=${encodeURIComponent(videoUrl)}`,
          { signal: controller.signal, cache: "no-store" }
        );
        if (!res.ok) return { id, thumbnailUrl: null, title: null };
        const json = (await res.json()) as {
          thumbnail_url?: unknown;
          title?: unknown;
        };
        const rawThumb =
          typeof json.thumbnail_url === "string" ? json.thumbnail_url : null;
        const safeThumb =
          rawThumb && /^https:\/\//i.test(rawThumb) ? rawThumb : null;
        const safeTitle =
          typeof json.title === "string" ? json.title.slice(0, 140) : null;
        return { id, thumbnailUrl: safeThumb, title: safeTitle };
      } catch {
        return { id, thumbnailUrl: null, title: null };
      } finally {
        clearTimeout(timeout);
      }
    })
  );

  globalCache.__mitzukiTiktokThumbCache = {
    data: results,
    expiresAt: now + CACHE_TTL_MS,
  };

  return NextResponse.json(
    { thumbs: results },
    {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=7200",
      },
    }
  );
}
