import { Aperture } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#F4EFE5] py-12">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 text-center sm:flex-row sm:px-8 sm:text-left">
        <div className="flex items-center gap-2.5 text-[#493C32]">
          <Aperture className="h-4 w-4 text-[#A58B70]" />
          <span className="font-serif text-base tracking-[0.12em] uppercase">
            The Vintage Booth
          </span>
        </div>

        <p className="font-serif text-lg italic text-[#493C32]">
          Made for the moments worth keeping.
        </p>

        <span className="font-mono text-[10px] tracking-[0.18em] text-[#A58B70] uppercase">
          Archival Digital Strip
        </span>
      </div>
    </footer>
  );
}

