import Link from "next/link";
import { notFound } from "next/navigation";

import { getProfileBySlug } from "@/lib/repositories";

type Props = {
  params: Promise<{ slug: string }>;
};

export default async function ProfilePage({ params }: Props) {
  const { slug } = await params;
  const profile = await getProfileBySlug(slug);

  if (!profile) {
    notFound();
  }

  const gallery = [{ mediaType: profile.mediaType, mediaUrl: profile.primaryMediaUrl, position: 0 }, ...profile.media];

  return (
    <main className="mx-auto min-h-dvh w-full max-w-md bg-[#11121b] text-white">
      <div className="sticky top-0 z-10 flex items-center justify-between bg-black/55 px-4 py-3 backdrop-blur-sm">
        <Link href="/" className="rounded-full border border-white/35 px-3 py-1 text-sm">
          Back
        </Link>
        {/* <p className="text-sm text-white/80">Full Profile</p> */}
      </div>

      <section className="space-y-5 p-4">
        <div>
          <h1 className="text-3xl font-semibold">
            {profile.firstName} {profile.lastName}, {profile.age}
          </h1>
          <p className="mt-1 text-sm text-white/75">{profile.city}</p>
        </div>

        <p className="rounded-2xl bg-white/10 p-4 text-sm leading-6 text-white/90">{profile.bio}</p>

        <div className="space-y-3">
          {gallery.map((item, index) =>
            item.mediaType === "video" ? (
              <video
                key={`${item.mediaUrl}-${index}`}
                className="h-96 w-full rounded-2xl object-cover"
                src={item.mediaUrl}
                controls
                muted
                playsInline
              />
            ) : (
              <img
                key={`${item.mediaUrl}-${index}`}
                className="h-96 w-full rounded-2xl object-cover"
                src={item.mediaUrl}
                alt={`${profile.firstName} gallery ${index + 1}`}
              />
            ),
          )}
        </div>

        {profile.prompts.length > 0 && (
          <div className="space-y-3">
            {profile.prompts.map((prompt) => (
              <article key={prompt.position} className="rounded-2xl border border-white/15 bg-white/5 p-4">
                <h2 className="text-sm font-semibold text-white/75">{prompt.promptText}</h2>
                <p className="mt-2 text-base leading-6">{prompt.answerText}</p>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

