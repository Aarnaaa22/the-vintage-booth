import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { FILM_STYLES, FRAME_DESIGNS } from '../data/frames';
import PhotoStrip from './PhotoStrip';

/**
 * Miniature realistic frame preview using the user's actual captured photos.
 */
function FrameThumbnailPreview({ photos, frame, film }) {
  const previewPhotos = photos.slice(0, 2);

  return (
    <div
      style={{
        backgroundColor: frame.stripBg,
        borderColor: frame.stripBorder,
      }}
      className={`relative mx-auto w-20 border p-1.5 shadow-xs ${
        frame.hasDoubleRule
          ? 'ring-1 ring-inset ring-[#493C32]/60 ring-offset-1'
          : ''
      }`}
    >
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

      <div className={`grid grid-cols-1 gap-1 ${frame.hasSprockets ? 'px-1.5' : ''}`}>
        {previewPhotos.map((src, idx) => (
          <div
            key={idx}
            style={{ borderColor: `${frame.accentColor}50` }}
            className="relative aspect-[4/3] w-full overflow-hidden border"
          >
            <img
              src={src}
              alt=""
              style={{ filter: film.cssFilter }}
              className="h-full w-full object-cover"
            />
            {frame.hasCornerMounts && (
              <>
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-0 h-1.5 w-1.5 border-t border-l"
                  style={{ borderColor: frame.textColor }}
                />
                <span
                  aria-hidden="true"
                  className="absolute top-0 right-0 h-1.5 w-1.5 border-t border-r"
                  style={{ borderColor: frame.textColor }}
                />
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 left-0 h-1.5 w-1.5 border-b border-l"
                  style={{ borderColor: frame.textColor }}
                />
                <span
                  aria-hidden="true"
                  className="absolute right-0 bottom-0 h-1.5 w-1.5 border-r border-b"
                  style={{ borderColor: frame.textColor }}
                />
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function FilmAndFrameScreen({
  photos,
  selectedFilm,
  onSelectFilm,
  selectedFrame,
  onSelectFrame,
  onConfirm,
  onBack,
}) {
  const samplePhoto = photos[0];

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-8 sm:px-8 sm:py-12">
      <div className="w-full max-w-5xl">
        {/* Minimal Stage Header */}
        <div className="mb-8 flex items-center justify-between border-b border-[#D6C2A8]/80 pb-3">
          <span className="font-serif text-lg tracking-[0.14em] text-[#252321] uppercase sm:text-xl">
            The Vintage Booth
          </span>
          <span className="font-mono text-xs tracking-[0.18em] text-[#A58B70] uppercase">
            Film &amp; Frame Selection
          </span>
        </div>

        <div className="grid items-start gap-10 lg:grid-cols-12">
          {/* Left: Full Live Strip Preview with Captured Photos */}
          <div className="flex flex-col items-center justify-center rounded-sm border border-[#D6C2A8] bg-[#E9DFD0]/55 px-6 py-8 shadow-inner lg:col-span-5">
            <PhotoStrip
              photos={photos}
              frame={selectedFrame}
              film={selectedFilm}
            />
          </div>

          {/* Right: Film Stock & Photo-Strip Frame Selectors */}
          <div className="space-y-8 lg:col-span-7">
            <div>
              <h1 className="font-serif text-3xl font-medium text-[#252321] sm:text-4xl">
                Choose Your Film &amp; Frame
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#493C32]/85">
                Preview your four captured photographs across our analog film
                stocks and strip borders. Switch freely before developing your
                final print.
              </p>
            </div>

            {/* 1. Film Stock Selection with Real Photo Thumbnails */}
            <div>
              <h2 className="mb-3 font-mono text-[11px] font-medium tracking-[0.18em] text-[#493C32] uppercase">
                1. Film Style
              </h2>
              <div className="grid grid-cols-3 gap-3">
                {FILM_STYLES.map((film) => {
                  const active = selectedFilm.id === film.id;
                  return (
                    <button
                      key={film.id}
                      type="button"
                      onClick={() => onSelectFilm(film)}
                      aria-pressed={active}
                      className={`group relative cursor-pointer rounded-sm border p-2.5 text-left transition-all ${
                        active
                          ? 'border-[#252321] bg-[#FAF7F1] shadow-sm ring-1 ring-[#252321]/20'
                          : 'border-[#D6C2A8] bg-[#E9DFD0]/45 hover:border-[#A58B70] hover:bg-[#FAF7F1]'
                      }`}
                    >
                      <div className="relative mb-2.5 aspect-[4/3] w-full overflow-hidden border border-[#D6C2A8] bg-[#252321]">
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
                      <div className="font-serif text-base leading-tight font-medium text-[#252321] sm:text-lg">
                        {film.name}
                      </div>
                      <div className="mt-0.5 text-[11px] leading-snug text-[#A58B70]">
                        {film.subtitle}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Frame Selection with Realistic Miniature Strip Previews */}
            <div>
              <h2 className="mb-3 font-mono text-[11px] font-medium tracking-[0.18em] text-[#493C32] uppercase">
                2. Photo-Strip Frame
              </h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {FRAME_DESIGNS.map((frame) => {
                  const active = selectedFrame.id === frame.id;
                  return (
                    <button
                      key={frame.id}
                      type="button"
                      onClick={() => onSelectFrame(frame)}
                      aria-pressed={active}
                      className={`group relative cursor-pointer rounded-sm border p-3 text-left transition-all ${
                        active
                          ? 'border-[#252321] bg-[#FAF7F1] shadow-sm ring-1 ring-[#252321]/20'
                          : 'border-[#D6C2A8] bg-[#F4EFE5]/80 hover:border-[#A58B70] hover:bg-[#FAF7F1]'
                      }`}
                    >
                      {active && (
                        <span className="absolute top-2.5 right-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#252321] text-[#F4EFE5]">
                          <Check className="h-3 w-3" />
                        </span>
                      )}

                      <div className="mb-3 flex justify-center rounded-sm border border-[#D6C2A8]/60 bg-[#E9DFD0]/45 py-2.5">
                        <FrameThumbnailPreview
                          photos={photos}
                          frame={frame}
                          film={selectedFilm}
                        />
                      </div>

                      <div className="font-serif text-lg leading-tight font-medium text-[#252321]">
                        {frame.name}
                      </div>
                      <div className="mt-0.5 font-mono text-[10px] tracking-[0.12em] text-[#A58B70] uppercase">
                        {frame.subtitle}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Navigation Actions: Continue & Back (Preserving Captured Photos) */}
            <div className="flex flex-col gap-3 border-t border-[#D6C2A8] pt-6 sm:flex-row">
              <button
                type="button"
                onClick={onConfirm}
                className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[#252321] bg-[#252321] px-7 py-3.5 text-xs font-medium tracking-[0.16em] text-[#F4EFE5] uppercase shadow-sm transition-colors hover:bg-[#493C32] hover:border-[#493C32]"
              >
                <span>Continue to Final Strip</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onBack}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-[#D6C2A8] bg-[#E9DFD0]/55 px-6 py-3.5 text-xs font-medium tracking-[0.14em] text-[#493C32] uppercase transition-colors hover:border-[#A58B70] hover:bg-[#E9DFD0]"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
