import { FadeIn } from "@/components/motion/fade-in";
import { journeyVideo } from "../data/journey-video";

export function JourneyVideo() {
  return (
    <section aria-labelledby="journey-video-title" className="mx-auto w-full max-w-3xl">
      <FadeIn shouldWaitForViewport className="text-center">
        <p className="text-[0.7rem] uppercase tracking-[0.4em] text-gold lg:text-xs">Vídeo</p>
        <h2 id="journey-video-title" className="mt-3 font-serif text-3xl text-forest sm:text-4xl lg:text-5xl">
          {journeyVideo.title}
        </h2>
        <p className="mt-2 text-sm text-ink-soft sm:text-base">{journeyVideo.description}</p>
      </FadeIn>

      <FadeIn shouldWaitForViewport delay={0.12} className="mt-8 lg:mt-10">
        <div className="rounded-sm border border-gold-soft bg-paper p-1.5 shadow-[0_28px_50px_-30px_rgba(21,51,38,0.55)] sm:p-2">
          <div className="overflow-hidden rounded-[1px] bg-forest-deep/90">
            <video
              className="aspect-video w-full bg-forest-deep object-cover"
              controls
              playsInline
              preload="metadata"
              poster={journeyVideo.poster}
              aria-label={journeyVideo.ariaLabel}
            >
              <source src={journeyVideo.src} type="video/mp4" />
            </video>
          </div>
        </div>
      </FadeIn>
    </section>
  );
}
