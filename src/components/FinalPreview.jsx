import { Film, Info, Printer, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import PhotoStrip from './PhotoStrip';

export default function FinalPreview({
  selectedFrame,
  photoCount,
  colorMode,
  capturedFrames,
  onRetake,
}) {
  const [actionNotice, setActionNotice] = useState(null);

  const handlePrint = () => {
    setActionNotice(
      'Opening print layout for your photo strip. High-DPI photo sheet export will be finalized in Stage 2.',
    );
    window.print();
  };

  const handleSaveVideo = () => {
    setActionNotice(
      'Save Video is prepared for Stage 2: once live camera frames are recorded, this button will compile and download your animated booth reel.',
    );
  };

  const handleRetake = () => {
    setActionNotice(null);
    onRetake();
  };

  return (
    <section
      id="preview"
      className="border-b border-[#D6C2A8]/70 bg-[#F4EFE5] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Section Heading */}
        <div className="mb-12 flex flex-col justify-between gap-4 border-b border-[#D6C2A8]/80 pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[11px] tracking-[0.22em] text-[#A58B70] uppercase">
              Section 03 · Final Photo Preview
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium text-[#252321] sm:text-4xl">
              Your Keepsake Photo Strip
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#493C32]/85">
            Inspect your generated strip below. Switch frame designs or film
            tones anytime, print a proof sheet, or step back in to retake.
          </p>
        </div>

        {/* Dedicated Strip Viewing Table */}
        <div className="grid items-center gap-10 rounded-sm border border-[#A58B70]/55 bg-[#E9DFD0]/55 p-6 shadow-xs sm:p-10 lg:grid-cols-12">
          {/* Left: Generated Photo Strip Showcase */}
          <div className="flex flex-col items-center justify-center rounded-sm border border-[#D6C2A8] bg-[#F4EFE5] px-6 py-10 shadow-inner lg:col-span-6">
            <PhotoStrip
              frame={selectedFrame}
              photoCount={photoCount}
              colorMode={colorMode}
              capturedFrames={capturedFrames}
            />
          </div>

          {/* Right: Strip Details & Action Controls */}
          <div className="flex flex-col justify-between space-y-6 lg:col-span-6">
            <div>
              <span className="font-mono text-[10px] tracking-[0.22em] text-[#A58B70] uppercase">
                Studio Proof Sheet
              </span>
              <h3 className="mt-2 font-serif text-3xl font-medium text-[#252321]">
                {selectedFrame.name} Edition
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#493C32]/90">
                {capturedFrames === photoCount
                  ? `All ${photoCount} exposures are seated in your ${selectedFrame.name} strip.`
                  : capturedFrames > 0
                    ? `${capturedFrames} of ${photoCount} exposures captured so far.`
                    : `Previewing an unexposed ${photoCount}-photo ${selectedFrame.name} strip. Start a booth session above to fill the frames.`}
              </p>
            </div>

            {/* Metadata Ledger */}
            <dl className="grid grid-cols-2 gap-4 border-y border-[#D6C2A8] py-5 text-sm">
              <div>
                <dt className="font-mono text-[10px] tracking-[0.18em] text-[#A58B70] uppercase">
                  Frame Style
                </dt>
                <dd className="mt-1 font-serif text-lg text-[#252321]">
                  {selectedFrame.name}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] tracking-[0.18em] text-[#A58B70] uppercase">
                  Exposures
                </dt>
                <dd className="mt-1 font-serif text-lg text-[#252321]">
                  {photoCount} Photos
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] tracking-[0.18em] text-[#A58B70] uppercase">
                  Film Tone
                </dt>
                <dd className="mt-1 font-serif text-lg text-[#252321]">
                  {colorMode === 'bw' ? 'Black & White' : 'Color'}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] tracking-[0.18em] text-[#A58B70] uppercase">
                  Status
                </dt>
                <dd className="mt-1 font-serif text-lg text-[#252321]">
                  {capturedFrames === photoCount
                    ? 'Ready to Keep'
                    : 'Proof Preview'}
                </dd>
              </div>
            </dl>

            {/* Primary Output Actions: Print Photo / Save Video / Retake */}
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[#252321] bg-[#252321] px-5 py-3 text-xs font-medium tracking-[0.14em] text-[#F4EFE5] uppercase transition-colors hover:bg-[#493C32] hover:border-[#493C32]"
              >
                <Printer className="h-4 w-4" />
                <span>Print Photo</span>
              </button>

              <button
                type="button"
                onClick={handleSaveVideo}
                className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[#493C32] bg-[#F4EFE5] px-5 py-3 text-xs font-medium tracking-[0.14em] text-[#493C32] uppercase transition-colors hover:bg-[#E9DFD0]"
              >
                <Film className="h-4 w-4" />
                <span>Save Video</span>
              </button>

              <button
                type="button"
                onClick={handleRetake}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-[#D6C2A8] bg-transparent px-5 py-3 text-xs font-medium tracking-[0.14em] text-[#493C32] uppercase transition-colors hover:border-[#A58B70] hover:bg-[#F4EFE5]"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Retake</span>
              </button>
            </div>

            {actionNotice && (
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-sm border border-[#A58B70]/60 bg-[#F4EFE5] p-3.5 text-xs leading-relaxed text-[#493C32]"
              >
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#A58B70]" />
                <span>{actionNotice}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

