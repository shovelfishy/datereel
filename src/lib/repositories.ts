import { pool } from "@/lib/db";

export type FeedItem = {
  userId: number;
  profileSlug: string;
  firstName: string;
  age: number;
  city: string;
  bio: string;
  caption: string;
  mediaType: "image" | "video";
  primaryMediaUrl: string;
  viewerLikeStatus: "pending" | "accepted" | "rejected" | "withdrawn" | null;
};

export type ProfilePrompt = {
  promptText: string;
  answerText: string;
  position: number;
};

export type ProfileMedia = {
  mediaType: "image" | "video";
  mediaUrl: string;
  position: number;
};

export type ProfileDetails = Omit<FeedItem, "viewerLikeStatus"> & {
  lastName: string;
  prompts: ProfilePrompt[];
  media: ProfileMedia[];
};

export async function getFeedPage(currentUserId: number, offset: number, limit: number) {
  const safeOffset = Number.isFinite(offset) && offset >= 0 ? offset : 0;
  const safeLimit = Number.isFinite(limit) ? Math.max(1, Math.min(limit, 25)) : 8;

  const { rows } = await pool.query(
    `
    SELECT
      u.id AS user_id,
      p.profile_slug,
      u.first_name,
      DATE_PART('year', AGE(u.birthdate))::int AS age,
      p.city,
      p.bio,
      p.display_caption,
      p.media_type,
      p.primary_media_url,
      l.status AS viewer_like_status
    FROM users u
    INNER JOIN profiles p ON p.user_id = u.id
    LEFT JOIN likes l ON l.liker_user_id = $1 AND l.liked_user_id = u.id
    WHERE
      u.id <> $1
      AND u.status = 'active'
    ORDER BY u.id
    OFFSET $2
    LIMIT $3
    `,
    [currentUserId, safeOffset, safeLimit],
  );

  return rows.map(
    (row): FeedItem => ({
      userId: Number(row.user_id),
      profileSlug: row.profile_slug,
      firstName: row.first_name,
      age: Number(row.age),
      city: row.city,
      bio: row.bio,
      caption: row.display_caption,
      mediaType: row.media_type,
      primaryMediaUrl: row.primary_media_url,
      viewerLikeStatus: row.viewer_like_status,
    }),
  );
}

export async function upsertLike(
  likerUserId: number,
  likedUserId: number,
  introMessage: string | null,
) {
  await pool.query(
    `
    INSERT INTO likes (liker_user_id, liked_user_id, status, intro_message, created_at, updated_at)
    VALUES ($1, $2, 'pending', $3, NOW(), NOW())
    ON CONFLICT (liker_user_id, liked_user_id)
    DO UPDATE
    SET status = 'pending',
        intro_message = EXCLUDED.intro_message,
        updated_at = NOW()
    `,
    [likerUserId, likedUserId, introMessage],
  );
}

export async function withdrawLike(likerUserId: number, likedUserId: number) {
  await pool.query(
    `
    UPDATE likes
    SET status = 'withdrawn', updated_at = NOW()
    WHERE liker_user_id = $1 AND liked_user_id = $2
    `,
    [likerUserId, likedUserId],
  );
}

export async function getProfileBySlug(slug: string): Promise<ProfileDetails | null> {
  const { rows } = await pool.query(
    `
    SELECT
      u.id AS user_id,
      u.first_name,
      u.last_name,
      DATE_PART('year', AGE(u.birthdate))::int AS age,
      p.profile_slug,
      p.city,
      p.bio,
      p.display_caption,
      p.media_type,
      p.primary_media_url
    FROM users u
    INNER JOIN profiles p ON p.user_id = u.id
    WHERE p.profile_slug = $1
    LIMIT 1
    `,
    [slug],
  );

  if (!rows[0]) {
    return null;
  }

  const baseRow = rows[0];
  const userId = Number(baseRow.user_id);

  const [promptResult, mediaResult] = await Promise.all([
    pool.query(
      `
      SELECT prompt_text, answer_text, position
      FROM profile_prompts
      WHERE user_id = $1
      ORDER BY position ASC
      `,
      [userId],
    ),
    pool.query(
      `
      SELECT media_type, media_url, position
      FROM profile_media
      WHERE user_id = $1
      ORDER BY position ASC
      `,
      [userId],
    ),
  ]);

  return {
    userId,
    profileSlug: baseRow.profile_slug,
    firstName: baseRow.first_name,
    lastName: baseRow.last_name,
    age: Number(baseRow.age),
    city: baseRow.city,
    bio: baseRow.bio,
    caption: baseRow.display_caption,
    mediaType: baseRow.media_type,
    primaryMediaUrl: baseRow.primary_media_url,
    prompts: promptResult.rows.map((row) => ({
      promptText: row.prompt_text,
      answerText: row.answer_text,
      position: Number(row.position),
    })),
    media: mediaResult.rows.map((row) => ({
      mediaType: row.media_type,
      mediaUrl: row.media_url,
      position: Number(row.position),
    })),
  };
}
