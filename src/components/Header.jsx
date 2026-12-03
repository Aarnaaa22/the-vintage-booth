import { Aperture } from 'lucide-react';

export default function Header({ onStartBooth }) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#D6C2A8]/80 bg-[#F4EFE5]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
        <a
          href="#top"
          className="group flex items-center gap-3 text-[#252321] transition-opacity hover:opacity-80"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#A58B70]/60 bg-[#E9DFD0] text-[#493C32] shadow-xs transition-transform duration-300 group-hover:rotate-45">
            <Aperture className="h-4 w-4 stroke-[1.6]" />
          </span>
          <div className="flex flex-col">
            <span className="font-serif text-lg font-semibold tracking-[0.14em] text-[#252321] sm:text-xl">
              THE VINTAGE BOOTH
            </span>
            <span className="font-mono text-[10px] tracking-[0.22em] text-[#A58B70] uppercase">
              Portrait Studio · Est. 2026
            </span>
          </div>
        </a>

        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-8 text-xs font-medium tracking-[0.14em] text-[#493C32] uppercase md:flex"
        >
          <a
            href="#booth"
            className="transition-colors hover:text-[#252321]"
          >
            The Booth
          </a>
          <a
            href="#frames"
            className="transition-colors hover:text-[#252321]"
          >
            Frames
          </a>
          <a
            href="#preview"
            className="transition-colors hover:text-[#252321]"
          >
            Final Strip
          </a>
        </nav>

        <button
          type="button"
          onClick={onStartBooth}
          className="cursor-pointer rounded-full border border-[#493C32] bg-[#493C32] px-4 py-2 text-xs font-medium tracking-[0.12em] text-[#F4EFE5] uppercase transition-all duration-200 hover:bg-[#252321] hover:border-[#252321] focus:outline-none focus:ring-2 focus:ring-[#A58B70] focus:ring-offset-2 focus:ring-offset-[#F4EFE5]"
        >
          Step Inside
        </button>
      </div>
    </header>
  );
}

