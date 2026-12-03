import { Aperture, Star } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export default function CurtainEntrance({ onEntered }) {
  const [isOpening, setIsOpening] = useState(false);
  const enterTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (enterTimerRef.current) {
        clearTimeout(enterTimerRef.current);
      }
    };
  }, []);

  const handleEnter = () => {
    if (isOpening) return;
    setIsOpening(true);
    enterTimerRef.current = setTimeout(() => {
      onEntered();
    }, 900);
  };

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#F4EFE5]">
      {/* Warm booth interior revealed gradually as the curtains part */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-[#E9DFD0] via-[#F4EFE5] to-[#E9DFD0] transition-all duration-[900ms] ease-out ${
          isOpening ? 'scale-100 opacity-100' : 'scale-95 opacity-60'
        }`}
      >
        <div className="h-72 w-72 rounded-full bg-[#D6C2A8]/40 blur-3xl" />
        <div className="absolute flex h-24 w-24 items-center justify-center rounded-full border border-[#A58B70]/25 text-[#A58B70]/40">
          <Aperture className="h-8 w-8 stroke-[1.2]" />
        </div>
      </div>

      {/* Top Booth Curtain Rod / Valance */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 left-0 z-30 h-5 border-b border-[#A58B70]/45 bg-[#252321] shadow-md"
      />

      {/* Left Curtain */}
      <div
        aria-hidden="true"
        className={`curtain-fabric curtain-panel absolute inset-y-0 left-0 z-20 w-1/2 border-r border-[#252321]/70 shadow-[12px_0_32px_rgba(18,14,11,0.45)] transition-transform duration-[900ms] ease-[cubic-bezier(0.76,0,0.24,1)] ${
          isOpening ? '-translate-x-full' : 'translate-x-0'
        }`}
      >
        <div className="absolute inset-y-0 right-0 w-4 bg-gradient-to-l from-[#1A1511]/65 to-transparent" />
      </div>

      {/* Right Curtain */}
      <div
        aria-hidden="true"
        className={`curtain-fabric curtain-panel absolute inset-y-0 right-0 z-20 w-1/2 border-l border-[#252321]/70 shadow-[-12px_0_32px_rgba(18,14,11,0.45)] transition-transform duration-[900ms] ease-[cubic-bezier(0.76,0,0.24,1)] ${
          isOpening ? 'translate-x-full' : 'translate-x-0'
        }`}
      >
        <div className="absolute inset-y-0 left-0 w-4 bg-gradient-to-r from-[#1A1511]/65 to-transparent" />
      </div>

      {/* Center Entrance Invitation */}
      <div
        className={`relative z-30 mx-4 w-full max-w-md transition-all duration-500 ease-out ${
          isOpening
            ? 'pointer-events-none scale-95 opacity-0'
            : 'scale-100 opacity-100'
        }`}
      >
        <button
          type="button"
          onClick={handleEnter}
          className="group relative flex w-full cursor-pointer flex-col items-center rounded-sm border border-[#A58B70]/75 bg-[#F4EFE5]/96 px-7 py-11 text-center shadow-[0_30px_64px_-18px_rgba(18,14,11,0.78)] backdrop-blur-xs transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-[#D6C2A8] sm:px-9 sm:py-12"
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
            Step behind the curtain for a moment worth keeping.
          </p>

          <span className="mt-8 inline-flex items-center gap-2 rounded-full border border-[#252321] bg-[#252321] px-8 py-3.5 text-xs font-medium tracking-[0.18em] text-[#F4EFE5] uppercase shadow-xs transition-all duration-200 group-hover:bg-[#493C32] group-hover:border-[#493C32] group-active:scale-[0.985]">
            Enter the Booth
          </span>
        </button>
      </div>

      {/* Subtle creator credit near bottom of landing screen */}
      <p
        className={`pointer-events-none absolute bottom-5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap font-serif text-[13px] tracking-[0.04em] text-[#E9DFD0]/95 drop-shadow-xs transition-opacity duration-300 ${
          isOpening ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <Star className="h-3 w-3 fill-current" aria-hidden="true" />
        <span className="font-bold">Aarna Chopdekar</span>
      </p>
    </div>
  );
}
