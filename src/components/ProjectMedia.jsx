import { useState } from 'react';

// Shows a picture. The video is only downloaded once someone presses play.
export default function ProjectMedia({ project }) {
  const [playing, setPlaying] = useState(false);
  const file = `/media/${project.id}`;
  const picture = <img src={`${file}.jpg`} alt={project.picture} width="1120" height="630" loading="lazy" />;

  if (!project.video) return <div className="media">{picture}</div>;

  if (playing) {
    return (
      <div className="media">
        <video
          src={`${file}.mp4`}
          poster={`${file}.jpg`}
          aria-label={`${project.title} video, no sound`}
          ref={(video) => video?.focus({ preventScroll: true })}
          autoPlay
          controls
          muted
          playsInline
        />
      </div>
    );
  }

  return (
    <button type="button" className="media" aria-label={`Play the ${project.title} video`} onClick={() => setPlaying(true)}>
      {picture}
      <span className="play" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="22" height="22"><path d="M8 5v14l11-7z" fill="currentColor" /></svg>
      </span>
    </button>
  );
}
