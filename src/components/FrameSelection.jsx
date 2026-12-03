import { Check } from 'lucide-react';
import { FRAME_DESIGNS } from '../data/frames';
import PhotoStrip from './PhotoStrip';

export default function FrameSelection({
  selectedFrame,
  onSelectFrame,
  colorMode,
}) {
  return (
    <section
      id="frames"
      className="border-b border-[#D6C2A8]/70 bg-[#E9DFD0]/45 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Section Header */}
        <div className="mb-12 flex flex-col justify-between gap-4 border-b border-[#D6C2A8] pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[11px] tracking-[0.22em] text-[#A58B70] uppercase">
              Section 02 · Frame Gallery
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium text-[#252321] sm:text-4xl">
              Six Timeless Strip Designs
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#493C32]/85">
            Select a paper stock and border architecture for your photo strip.
            Full high-resolution overlay rendering will be finalized in Stage 2.
          </p>
        </div>

        {/* 6 Frame Cards Grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FRAME_DESIGNS.map((frame, index) => {
            const isSelected = selectedFrame.id === frame.id;

            return (
              <button
                key={frame.id}
                type="button"
                onClick={() => onSelectFrame(frame)}
                aria-pressed={isSelected}
                className={`group flex cursor-pointer flex-col justify-between rounded-sm border p-5 text-left transition-all duration-300 ${
                  isSelected
                    ? 'border-[#252321] bg-[#F4EFE5] shadow-[0_16px_34px_-18px_rgba(37,35,33,0.32)] ring-1 ring-[#252321]/15'
                    : 'border-[#D6C2A8] bg-[#F4EFE5]/75 hover:-translate-y-0.5 hover:border-[#A58B70] hover:bg-[#F4EFE5] hover:shadow-sm'
                }`}
              >
                <div>
                  {/* Card Top Bar */}
                  <div className="mb-4 flex items-center justify-between">
                    <span className="font-mono text-[10px] tracking-[0.2em] text-[#A58B70] uppercase">
                      Design 0{index + 1}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10px] tracking-[0.14em] uppercase transition-colors ${
                        isSelected
                          ? 'bg-[#252321] text-[#F4EFE5]'
                          : 'border border-[#D6C2A8] text-[#A58B70] group-hover:border-[#A58B70] group-hover:text-[#493C32]'
                      }`}
                    >
                      {isSelected && <Check className="h-3 w-3" />}
                      {isSelected ? 'Selected' : 'Select'}
                    </span>
                  </div>

                  {/* Miniature Strip Specimen Preview */}
                  <div className="mb-5 flex justify-center rounded-sm border border-[#D6C2A8]/70 bg-[#E9DFD0]/55 py-5">
                    <PhotoStrip
                      frame={frame}
                      photoCount={4}
                      colorMode={colorMode}
                      capturedFrames={4}
                      compact
                    />
                  </div>

                  <h3 className="font-serif text-2xl font-medium text-[#252321]">
                    {frame.name}
                  </h3>
                  <p className="mt-0.5 font-mono text-[10px] tracking-[0.16em] text-[#A58B70] uppercase">
                    {frame.subtitle}
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#493C32]/90">
                    {frame.description}
                  </p>
                </div>

                <div className="mt-5 border-t border-[#E9DFD0] pt-3 font-mono text-[10px] tracking-[0.12em] text-[#A58B70]">
                  {frame.stageNote}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

