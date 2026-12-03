import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { FILM_STYLES, FRAME_DESIGNS } from '../data/frames';
import PhotoStrip from './PhotoStrip';

/**
 * Miniature realistic frame preview using the user's actual captured photos.
 * All borders, sprockets, mounts, and rounded edges stay strictly outside photos.
 */
function FrameThumbnailPreview({ photos, frame, film }) {
  const previewPhotos = photos.slice(0, 2);

  return (
    <div
      style={{
        backgroundColor: frame.stripBg,
        borderColor: frame.stripBorder,
        borderRadius: `${Math.round(frame.outerRadius * 0.5)}px`,
      }}
      className="relative mx-auto w-20 border p-1.5 shadow-xs"
    >
      {frame.hasDashedStitch && (
        <div
          aria-hidden="true"
          style={{ borderColor: `${frame.accentColor}70` }}
          className="pointer-events-none absolute inset-0.5 border border-dashed"
        />
      )}

      {frame.hasDoubleRule && (
        <div
          aria-hidden="true"
          style={{
            borderColor: `${frame.stripBorder}85`,
            borderRadius: `${Math.max(Math.round(frame.outerRadius * 0.35), 0)}px`,
          }}
          className="pointer-events-none absolute inset-0.5 border"
        />
      )}

      {frame.hasSprockets && (
        <>
          <div
            aria-hidden="true"
            className="film-sprockets pointer-events-none absolute top-1 bottom-1 left-0.5 w-1 opacity-85"
          />
          <div
            aria-hidden="true"
            className="film-sprockets pointer-events-none absolute top-1 right-0.5 bottom-1 w-1 opacity-85"
          />
        </>
      )}

      <div className={`relative z-10 grid grid-cols-1 gap-1 ${frame.hasSprockets ? 'px-1.5' : ''}`}>
        {previewPhotos.map((src, idx) => (
          <div
            key={idx}
            style={{
              backgroundColor: frame.matBg || 'transparent',
              borderRadius: `${Math.round(frame.slotRadius * 0.5)}px`,
            }}
            className={`relative ${frame.hasCornerMounts ? 'p-1' : ''}`}
          >
            {frame.hasCornerMounts && (
              <>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 left-0 h-1.5 w-1.5 border-t border-l"
                  style={{ borderColor: frame.textColor }}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 right-0 h-1.5 w-1.5 border-t border-r"
                  style={{ borderColor: frame.textColor }}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0 left-0 h-1.5 w-1.5 border-b border-l"
                  style={{ borderColor: frame.textColor }}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-0 bottom-0 h-1.5 w-1.5 border-r border-b"
                  style={{ borderColor: frame.textColor }}
                />
              </>
            )}

            <div
              style={{
                borderColor: `${frame.accentColor}55`,
                borderRadius: `${Math.round(frame.slotRadius * 0.5)}px`,
              }}
              className="aspect-[4/3] w-full overflow-hidden border"
            >
              <img
                src={src}
                alt=""
                style={{ filter: film.cssFilter }}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function FilmAndFrameScreen({
  photos = [],
  selectedFilm,
  onSelectFilm,
  selectedFrame,
  onSelectFrame,
  onConfirm,
  onBack,
}) {
  const hasPhotos = Array.isArray(photos) && photos.length > 0;
  const samplePhoto = hasPhotos ? photos[0] : null;

  const handleContinue = () => {
    if (!hasPhotos) return;
    onConfirm();
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-8 sm:px-8 sm:py-10">
      <div className="w-full max-w-5xl">
        {/* Minimal Stage Header */}
        <div className="mb-7 flex items-center justify-between border-b border-[#D6C2A8]/80 pb-3">
          <span className="font-serif text-lg tracking-[0.14em] text-[#252321] uppercase sm:text-xl">
            The Vintage Booth
          </span>
          <span className="font-mono text-xs tracking-[0.18em] text-[#A58B70] uppercase">
            Film &amp; Frame Selection
          </span>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-12">
          {/* Left: Full Live Strip Preview with Captured Photos */}
          <div className="flex flex-col items-center justify-center rounded-sm border border-[#D6C2A8] bg-[#E9DFD0]/55 px-5 py-7 shadow-inner lg:col-span-5">
            <div
              key={`${selectedFrame.id}-${selectedFilm.id}`}
              className="animate-strip-settle flex w-full justify-center"
            >
              <PhotoStrip
                photos={photos}
                frame={selectedFrame}
                film={selectedFilm}
              />
            </div>
          </div>

          {/* Right: Compact Film & Frame Style Picker */}
          <div className="space-y-6 lg:col-span-7">
            <div>
              <h1 className="font-serif text-3xl font-medium text-[#252321] sm:text-4xl">
                Choose Your Film &amp; Frame
              </h1>
              <p className="mt-1.5 text-sm leading-relaxed text-[#493C32]/85">
                Preview your captured photographs across six analog strip
                styles and film tones before developing your final print.
              </p>
            </div>

            {/* 1. Film Stock Selection */}
            <div>
              <h2 className="mb-2.5 font-mono text-[11px] font-medium tracking-[0.18em] text-[#493C32] uppercase">
                1. Film Tone
              </h2>
              <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
                {FILM_STYLES.map((film) => {
                  const active = selectedFilm.id === film.id;
                  return (
                    <button
                      key={film.id}
                      type="button"
                      onClick={() => onSelectFilm(film)}
                      aria-pressed={active}
                      className={`relative cursor-pointer rounded-sm border p-1.5 text-left transition-all duration-200 ease-out active:scale-[0.985] sm:p-2 ${
                        active
                          ? 'border-[#252321] bg-[#FAF7F1] shadow-sm ring-1 ring-[#252321]/20'
                          : 'border-[#D6C2A8] bg-[#E9DFD0]/45 hover:-translate-y-0.5 hover:border-[#A58B70] hover:bg-[#FAF7F1]'
                      }`}
                    >
                      <div className="relative mb-2 aspect-[4/3] w-full overflow-hidden border border-[#D6C2A8] bg-[#252321]">
                        {samplePhoto && (
                          <img
                            src={samplePhoto}
                            alt={`${film.name} film preview`}
                            style={{ filter: film.cssFilter }}
                            className="h-full w-full object-cover"
                          />
                        )}
                        {active && (
                          <span className="absolute top-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#252321] text-[#F4EFE5] shadow-xs">
                            <Check className="h-3 w-3" />
                          </span>
                        )}
                      </div>
                      <div className="font-serif text-sm leading-tight font-medium text-[#252321] sm:text-base">
                        {film.name}
                      </div>
                      <div className="mt-0.5 text-[10px] leading-snug text-[#A58B70] sm:text-[11px]">
                        {film.subtitle}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Six Vintage Frame Styles */}
            <div>
              <h2 className="mb-2.5 font-mono text-[11px] font-medium tracking-[0.18em] text-[#493C32] uppercase">
                2. Photo-Strip Frame
              </h2>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {FRAME_DESIGNS.map((frame) => {
                  const active = selectedFrame.id === frame.id;
                  return (
                    <button
                      key={frame.id}
                      type="button"
                      onClick={() => onSelectFrame(frame)}
                      aria-pressed={active}
                      className={`relative cursor-pointer rounded-sm border p-2.5 text-left transition-all duration-200 ease-out active:scale-[0.985] ${
                        active
                          ? 'border-[#252321] bg-[#FAF7F1] shadow-sm ring-1 ring-[#252321]/20'
                          : 'border-[#D6C2A8] bg-[#F4EFE5]/80 hover:-translate-y-0.5 hover:border-[#A58B70] hover:bg-[#FAF7F1]'
                      }`}
                    >
                      {active && (
                        <span className="absolute top-2 right-2 z-20 flex h-5 w-5 items-center justify-center rounded-full bg-[#252321] text-[#F4EFE5]">
                          <Check className="h-3 w-3" />
                        </span>
                      )}

                      <div className="mb-2.5 flex justify-center rounded-sm border border-[#D6C2A8]/60 bg-[#E9DFD0]/45 py-2">
                        <FrameThumbnailPreview
                          photos={photos}
                          frame={frame}
                          film={selectedFilm}
                        />
                      </div>

                      <div className="font-serif text-base leading-tight font-medium text-[#252321] sm:text-lg">
                        {frame.name}
                      </div>
                      <div className="mt-0.5 font-mono text-[10px] tracking-[0.1em] text-[#A58B70] uppercase">
                        {frame.subtitle}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Navigation Actions */}
            <div className="border-t border-[#D6C2A8] pt-5">
              {!hasPhotos && (
                <p className="mb-3 font-mono text-[11px] tracking-[0.12em] text-[#A58B70] uppercase">
                  Capture your photos first before continuing to the final strip.
                </p>
              )}
              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  disabled={!hasPhotos}
                  onClick={handleContinue}
                  className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[#252321] bg-[#252321] px-7 py-3.5 text-xs font-medium tracking-[0.16em] text-[#F4EFE5] uppercase shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#493C32] hover:border-[#493C32] active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-y-0"
                >
                  <span>Continue to Final Strip</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={onBack}
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-[#D6C2A8] bg-[#E9DFD0]/55 px-6 py-3.5 text-xs font-medium tracking-[0.14em] text-[#493C32] uppercase transition-all duration-200 hover:-translate-y-0.5 hover:border-[#A58B70] hover:bg-[#E9DFD0] active:scale-[0.985]"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Back</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
