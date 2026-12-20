import { useRef, useState } from 'react';
import { Maximize, Pause, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { atContent } from '@/data/at-content';

export function AtReel() {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);
  async function toggle() {
    if (!video.current) return;
    if (video.current.paused) {
      try { await video.current.play(); } catch { setError(true); }
    } else video.current.pause();
  }
  return <div>
    <div className="group relative aspect-video overflow-hidden bg-at-surface">
      <video ref={video} className="h-full w-full object-cover" poster={atContent.hero} playsInline preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} onError={() => setError(true)} aria-label="at. sample showreel">
        <source src={atContent.reel.webm} type="video/webm" /><source src={atContent.reel.mp4} type="video/mp4" />
      </video>
      {!playing && <Button variant="ghost" onClick={toggle} aria-label="Play showreel" className="absolute left-1/2 top-1/2 h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-full border border-at-paper bg-at-scrim text-at-paper hover:bg-at-acid hover:text-at-ink"><Play className="size-6" fill="currentColor" /></Button>}
      <div className="absolute bottom-0 left-0 flex w-full items-center justify-between bg-at-scrim px-4 py-3">
        <Button variant="ghost" size="icon" aria-label={playing ? 'Pause showreel' : 'Resume showreel'} title={playing ? 'Pause' : 'Play'} onClick={toggle}>{playing ? <Pause /> : <Play />}</Button>
        <span className="at-label">at. / Moving images / 00:16</span>
        <Button variant="ghost" size="icon" aria-label="Fullscreen showreel" title="Fullscreen" onClick={() => { video.current?.requestFullscreen()?.catch(() => setError(true)); }}><Maximize /></Button>
      </div>
    </div>
    <div className="mt-4 flex flex-wrap justify-between gap-3"><span className="at-label text-at-muted">{atContent.reel.note}</span><span className="at-label">16 seconds / No audio</span></div>
    {error && <p role="status" className="mt-3 text-sm text-at-muted">Playback isn’t available here. Try opening the <a className="underline" href={atContent.reel.mp4} target="_blank" rel="noreferrer">sample reel</a> directly.</p>}
  </div>;
}