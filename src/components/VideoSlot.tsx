import { videosFor, type Placement } from "@/content/videos";
import VideoPlayer from "./VideoPlayer";

/** A reserved spot for short videos. Visitors see nothing until a video is added in src/content/videos.ts. */
export default function VideoSlot({ placement }: { placement: Placement }) {
  const list = videosFor(placement);
  if (list.length === 0) {
    if (process.env.NODE_ENV === "production") return null;
    return <div className="video-placeholder">Video spot ({placement}). Only visible in preview until a video is added.</div>;
  }
  return (
    <section className="videos" aria-label="Videos">
      <h2>Watch the short version</h2>
      <div className="video-row">{list.map((v) => <VideoPlayer key={v.id} {...v} />)}</div>
    </section>
  );
}
