import { Aperture } from 'lucide-react';
import { useState } from 'react';

export default function CurtainEntrance({ onEntered }) {
  const [isOpening, setIsOpening] = useState(false);

  const handleEnter = () => {
    if (isOpening) return;
    setIsOpening(true);
    setTimeout(() => {
      onEntered();
    }, 900);
  };

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#F4EFE5]">
      {/* Warm booth interior glow revealed as the curtains part */}
      <div
        aria-hidden="true"
        className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-[#E9DFD0] via-[#F4EFE5] to-[#E9DFD0]"
      >
        <div className="h-64 w-64 rounded-full bg-[#D6C2A8]/35 blur-3xl" />
      </div>

      {/* Top Booth Curtain Rod / Valance */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 left-0 z-30 h-5 border-b border-[#A58B70]/45 bg-[#252321] shadow-md"
      />

      {/* Left Curtain */}
      <div
        aria-hidden="true"
        className={`curtain-fabric absolute inset-y-0 left-0 z-20 w-1/2 border-r border-[#252321]/70 transition-transform duration-[900ms] ease-[cubic-bezier(0.76,0,0.24,1)] ${
          isOpening ? '-translate-x-full' : 'translate-x-0'
        }`}
      >
        <div className="absolute inset-y-0 right-0 w-3 bg-gradient-to-l from-[#1A1511]/60 to-transparent" />
      </div>

      {/* Right Curtain */}
      <div
        aria-hidden="true"
        className={`curtain-fabric absolute inset-y-0 right-0 z-20 w-1/2 border-l border-[#252321]/70 transition-transform duration-[900ms] ease-[cubic-bezier(0.76,0,0.24,1)] ${
          isOpening ? 'translate-x-full' : 'translate-x-0'
        }`}
      >
        <div className="absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-[#1A1511]/60 to-transparent" />
      </div>

      {/* Center Entrance Invitation */}
      <div
        className={`relative z-30 mx-4 w-full max-w-md transition-all duration-500 ${
          isOpening
            ? 'pointer-events-none scale-95 opacity-0'
            : 'scale-100 opacity-100'
        }`}
      >
        <button
          type="button"
          onClick={handleEnter}
          className="group relative flex w-full cursor-pointer flex-col items-center rounded-sm border border-[#A58B70]/70 bg-[#F4EFE5]/95 px-8 py-12 text-center shadow-[0_28px_60px_-18px_rgba(18,14,11,0.75)] backdrop-blur-xs transition-transform duration-300 hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-[#D6C2A8]"
        >
          {/* Delicate corner marks */}
          <span
            aria-hidden="true"
            className="absolute top-3 left-3 h-4 w-4 border-t border-l border-[#A58B70]/60"
          />
          <span
            aria-hidden="true"
            className="absolute top-3 right-3 h-4 w-4 border-t border-r border-[#A58B70]/60"
          />
          <span
            aria-hidden="true"
            className="absolute bottom-3 left-3 h-4 w-4 border-b border-l border-[#A58B70]/60"
          />
          <span
            aria-hidden="true"
            className="absolute right-3 bottom-3 h-4 w-4 border-r border-b border-[#A58B70]/60"
          />

          <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#A58B70]/60 bg-[#E9DFD0] text-[#493C32] transition-transform duration-500 group-hover:rotate-45">
            <Aperture className="h-5 w-5 stroke-[1.5]" />
          </span>

          <span className="mt-5 font-mono text-[10px] tracking-[0.28em] text-[#A58B70] uppercase">
            Booth No. 01 · Analog Strip
          </span>

          <h1 className="mt-3 font-serif text-4xl font-medium tracking-[0.04em] text-[#252321] sm:text-5xl">
            The Vintage Booth
          </h1>

          <p className="mt-3 max-w-xs font-serif text-lg italic leading-snug text-[#493C32]">
            Step behind the curtain for four quiet moments.
          </p>

          <span className="mt-8 inline-flex items-center gap-2 rounded-full border border-[#252321] bg-[#252321] px-7 py-3 text-xs font-medium tracking-[0.18em] text-[#F4EFE5] uppercase transition-colors duration-200 group-hover:bg-[#493C32] group-hover:border-[#493C32]">
            Enter the Booth
          </span>
        </button>
      </div>
    </div>
  );
}

