import { Camera, Film, Sparkles } from 'lucide-react';

export default function Hero({ onStartBooth }) {
  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-[#D6C2A8]/70 bg-[#F4EFE5]"
    >
      {/* Subtle vintage corner registration marks */}
      <div className="pointer-events-none mx-auto max-w-6xl px-5 sm:px-8">
        <div className="relative py-16 sm:py-24 lg:py-28">
          <span
            aria-hidden="true"
            className="absolute top-6 left-0 h-5 w-5 border-t border-l border-[#A58B70]/55"
          />
          <span
            aria-hidden="true"
            className="absolute top-6 right-0 h-5 w-5 border-t border-r border-[#A58B70]/55"
          />
          <span
            aria-hidden="true"
            className="absolute bottom-6 left-0 h-5 w-5 border-b border-l border-[#A58B70]/55"
          />
          <span
            aria-hidden="true"
            className="absolute right-0 bottom-6 h-5 w-5 border-r border-b border-[#A58B70]/55"
          />

          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
            {/* Editorial Copy Column */}
            <div className="text-center lg:col-span-7 lg:text-left">
              <div className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-[#D6C2A8] bg-[#E9DFD0]/70 px-3.5 py-1.5 text-[11px] font-medium tracking-[0.18em] text-[#493C32] uppercase">
                <Film className="h-3.5 w-3.5 text-[#A58B70]" />
                <span>35mm Digital Portrait Booth</span>
              </div>

              <h1 className="font-serif text-4xl leading-[1.08] font-medium tracking-[-0.01em] text-[#252321] sm:text-6xl lg:text-[4.25rem]">
                A little moment,{' '}
                <span className="italic font-normal text-[#493C32]">
                  captured forever.
                </span>
              </h1>

              <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-[#493C32]/90 sm:text-lg lg:mx-0">
                Step in, strike a pose, and keep the memories. Designed with the
                quiet charm of a classic wooden portrait booth—warm tones, unhurried
                countdowns, and keepsake photo strips.
              </p>

              <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row lg:justify-start">
                <button
                  type="button"
                  onClick={onStartBooth}
                  className="group inline-flex cursor-pointer items-center gap-3 rounded-full border border-[#252321] bg-[#252321] px-7 py-3.5 text-sm font-medium tracking-[0.1em] text-[#F4EFE5] uppercase shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#493C32] hover:border-[#493C32] hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#A58B70] focus:ring-offset-2 focus:ring-offset-[#F4EFE5]"
                >
                  <Camera className="h-4 w-4 transition-transform duration-300 group-hover:scale-110" />
                  <span>Start Photo Booth</span>
                </button>

                <a
                  href="#frames"
                  className="inline-flex items-center gap-2 rounded-full border border-[#D6C2A8] bg-[#E9DFD0]/55 px-6 py-3.5 text-xs font-medium tracking-[0.14em] text-[#493C32] uppercase transition-colors hover:border-[#A58B70] hover:bg-[#E9DFD0]"
                >
                  <span>Explore 6 Frame Styles</span>
                </a>
              </div>

              {/* Small vintage photography-inspired metadata strip */}
              <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 border-t border-[#D6C2A8]/70 pt-6 font-mono text-[11px] tracking-[0.16em] text-[#A58B70] uppercase lg:justify-start">
                <span>4 or 8 Exposures</span>
                <span aria-hidden="true" className="text-[#D6C2A8]">•</span>
                <span>Color &amp; Monochrome</span>
                <span aria-hidden="true" className="text-[#D6C2A8]">•</span>
                <span>6 Archival Frames</span>
              </div>
            </div>

            {/* Vintage Booth Specimen Visual (no stock photos) */}
            <div className="flex justify-center lg:col-span-5 lg:justify-end">
              <div className="relative w-full max-w-xs sm:max-w-sm">
                {/* Decorative backing card */}
                <div
                  aria-hidden="true"
                  className="absolute -top-3 -right-3 h-full w-full rounded-sm border border-[#D6C2A8] bg-[#E9DFD0]/70"
                />

                <div className="relative rounded-sm border border-[#A58B70]/55 bg-[#FAF7F1] p-5 shadow-[0_18px_40px_-20px_rgba(37,35,33,0.28)]">
                  <div className="mb-4 flex items-center justify-between border-b border-[#E9DFD0] pb-3 font-mono text-[10px] tracking-[0.2em] text-[#A58B70] uppercase">
                    <span>BOOTH NO. 01</span>
                    <span>ISO 400</span>
                  </div>

                  {/* 3 miniature unexposed archival frame plates */}
                  <div className="space-y-3">
                    {[
                      { num: '01', caption: 'POSE ONE · READY' },
                      { num: '02', caption: 'POSE TWO · READY' },
                      { num: '03', caption: 'POSE THREE · READY' },
                    ].map((plate) => (
                      <div
                        key={plate.num}
                        className="relative flex aspect-[16/10] items-center justify-center overflow-hidden border border-[#D6C2A8]/80 bg-gradient-to-br from-[#E9DFD0] via-[#EFE7DA] to-[#DFD0B8]"
                      >
                        <div className="pointer-events-none absolute inset-2 border border-dashed border-[#A58B70]/35" />
                        <div className="flex flex-col items-center gap-1 text-center">
                          <span className="font-serif text-2xl italic text-[#493C32]/75">
                            {plate.num}
                          </span>
                          <span className="font-mono text-[9px] tracking-[0.2em] text-[#A58B70] uppercase">
                            {plate.caption}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#E9DFD0] pt-3">
                    <span className="font-serif text-sm italic text-[#493C32]">
                      The Vintage Booth
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] tracking-[0.14em] text-[#A58B70] uppercase">
                      <Sparkles className="h-3 w-3" />
                      3s Timer
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

