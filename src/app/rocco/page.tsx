import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import VideoPlayer from "@/components/VideoPlayer";
import { episodes, episodeVideo, series } from "@/content/rocco";
import { videoData } from "@/lib/seo";

const newest = episodes[episodes.length - 1];

export const metadata: Metadata = {
  title: `Rocco: ${series.title}`,
  description: "A raccoon trucker, 26 pallets of paper towels and a GPS with its own plans. Watch Rocco's short episodes.",
  openGraph: { images: [{ url: newest.cover, width: 720, height: 1280, alt: `Rocco, episode ${newest.number}` }] },
};

export default function RoccoPage() {
  return (
    <>
      <section className="page-head">
        <div className="container">
          <p className="eyebrow">Meet Rocco</p>
          <h1>{series.title}</h1>
          <p>Rocco hauls freight. He&apos;s a raccoon. He just wants to get home for Christmas. A short story in {series.total} episodes.</p>
        </div>
      </section>
      <div className="container page-body">
        {episodes.toReversed().map((e) => {
          const video = episodeVideo(e);
          if (!video) return null;
          const name = `Rocco, episode ${e.number}: ${e.title}`;
          return (
            <section key={e.number} className="episode" aria-labelledby={`episode-${e.number}`}>
              {video.uploaded && <JsonLd data={videoData({ id: video.id, uploaded: video.uploaded, title: name, description: e.story })} />}
              <VideoPlayer id={video.id} title={name} cover={e.cover} />
              <div>
                <p className="eyebrow">Episode {e.number} of {series.total}</p>
                <h2 id={`episode-${e.number}`}>{e.title}</h2>
                <p>{e.story}</p>
                {e === newest && e.number < series.total && (
                  <p>
                    <strong>Episode {e.number + 1} is on the way.</strong>{" "}
                    <a href="https://www.youtube.com/@TrucklingHQ" target="_blank" rel="noopener noreferrer">Follow along on YouTube ↗</a>
                  </p>
                )}
              </div>
            </section>
          );
        })}
        <div className="prose">
          <h2>Saw the name on his truck?</h2>
          <p>
            That&apos;s us. Truckling helps new truckers with the paperwork. <Link href="/start">Start a trucking company</Link>,{" "}
            <Link href="/tracker">see what you have due</Link> or <Link href="/guides">look through the guides</Link>.
          </p>
          <p className="fine-muted">Rocco&apos;s story is made up, and the videos are made with AI. Please don&apos;t take driving advice from a raccoon.</p>
        </div>
      </div>
    </>
  );
}
