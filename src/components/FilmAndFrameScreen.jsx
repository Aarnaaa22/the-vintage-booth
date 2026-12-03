import { ArrowRight, Check, RotateCcw } from 'lucide-react';
import { FILM_STYLES, FRAME_DESIGNS } from '../data/frames';
import PhotoStrip from './PhotoStrip';

export default function FilmAndFrameScreen({
  photos,
  selectedFilm,
  onSelectFilm,
  selectedFrame,
  onSelectFrame,
  onConfirm,
  onRetake,
}) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-8 sm:px-8 sm:py-12">
      <div className="w-full max-w-5xl">
        {/* Minimal Stage Header */}
        <div className="mb-8 flex items-center justify-between border-b border-[#D6C2A8]/80 pb-3">
          <span className="font-serif text-lg tracking-[0.14em] text-[#252321] uppercase sm:text-xl">
            The Vintage Booth
          </span>
          <span className="font-mono text-xs tracking-[0.18em] text-[#A58B70] uppercase">
            Select Film &amp; Frame
          </span>
        </div>

        <div className="grid items-center gap-10 lg:grid-cols-12">
          {/* Left: Live Preview of Captured Photos inside Chosen Strip */}
          <div className="flex flex-col items-center justify-center rounded-sm border border-[#D6C2A8] bg-[#E9DFD0]/55 px-6 py-8 shadow-inner lg:col-span-5">
            <PhotoStrip
              photos={photos}
              frame={selectedFrame}
              film={selectedFilm}
            />
          </div>

          {/* Right: Film & Frame Style Picker */}
          <div className="space-y-8 lg:col-span-7">
            <div>
              <h1 className="font-serif text-3xl font-medium text-[#252321] sm:text-4xl">
                Choose Your Strip Style
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#493C32]/85">
                Preview your four captured poses with a vintage film tone and
                photo-strip frame before developing your final print.
              </p>
            </div>

            {/* Film Tone Selection */}
            <div>
              <h2 className="mb-3 font-mono text-[11px] font-medium tracking-[0.18em] text-[#493C32] uppercase">
                1. Film Stock
              </h2>
              <div className="grid gap-2.5 sm:grid-cols-3">
                {FILM_STYLES.map((film) => {
                  const active = selectedFilm.id === film.id;
                  return (
                    <button
                      key={film.id}
                      type="button"
                      onClick={() => onSelectFilm(film)}
                      aria-pressed={active}
                      className={`cursor-pointer rounded-sm border px-3.5 py-3 text-left transition-all ${
                        active
                          ? 'border-[#252321] bg-[#252321] text-[#F4EFE5] shadow-xs'
                          : 'border-[#D6C2A8] bg-[#E9DFD0]/55 text-[#252321] hover:border-[#A58B70] hover:bg-[#E9DFD0]'
                      }`}
                    >
                      <div className="font-serif text-lg leading-tight font-medium">
                        {film.name}
                      </div>
                      <div
                        className={`mt-0.5 text-[11px] ${
                          active ? 'text-[#D6C2A8]' : 'text-[#A58B70]'
                        }`}
                      >
                        {film.subtitle}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Frame Style Selection */}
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
                      className={`group relative cursor-pointer rounded-sm border p-3.5 text-left transition-all ${
                        active
                          ? 'border-[#252321] bg-[#FAF7F1] shadow-sm ring-1 ring-[#252321]/15'
                          : 'border-[#D6C2A8] bg-[#F4EFE5]/80 hover:border-[#A58B70] hover:bg-[#FAF7F1]'
                      }`}
                    >
                      <div className="mb-2.5 flex items-center justify-between">
                        <span
                          aria-hidden="true"
                          className="h-5 w-5 rounded-full border shadow-2xs"
                          style={{
                            backgroundColor: frame.stripBg,
                            borderColor: frame.stripBorder,
                          }}
                        />
                        {active && (
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#252321] text-[#F4EFE5]">
                            <Check className="h-3 w-3" />
                          </span>
                        )}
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

            {/* Actions */}
            <div className="flex flex-col gap-3 border-t border-[#D6C2A8] pt-6 sm:flex-row">
              <button
                type="button"
                onClick={onConfirm}
                className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[#252321] bg-[#252321] px-7 py-3.5 text-xs font-medium tracking-[0.16em] text-[#F4EFE5] uppercase shadow-sm transition-colors hover:bg-[#493C32] hover:border-[#493C32]"
              >
                <span>View Final Strip</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onRetake}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-[#D6C2A8] bg-[#E9DFD0]/55 px-6 py-3.5 text-xs font-medium tracking-[0.14em] text-[#493C32] uppercase transition-colors hover:border-[#A58B70] hover:bg-[#E9DFD0]"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Retake</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

