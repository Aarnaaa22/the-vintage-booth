import { Download, RotateCcw, Star } from 'lucide-react';
import { useState } from 'react';
import { renderPhotoStripDataUrl } from '../utils/stripCanvas';
import PhotoStrip from './PhotoStrip';

export default function FinalStripScreen({
  photos,
  selectedFrame,
  selectedFilm,
  onRetake,
  onBackToFrames,
}) {
  const [isExporting, setIsExporting] = useState(false);

  const handleDownload = async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      const dataUrl = await renderPhotoStripDataUrl({
        photos,
        frame: selectedFrame,
        film: selectedFilm,
      });

      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `the-vintage-booth-${selectedFrame.id}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-10 sm:px-8">
      <div className="w-full max-w-2xl text-center">
        <span className="font-mono text-[10px] tracking-[0.26em] text-[#A58B70] uppercase">
          Developed &amp; Ready
        </span>
        <h1 className="mt-2 font-serif text-3xl font-medium text-[#252321] sm:text-4xl">
          Your Photo Strip
        </h1>
        <p className="mt-2 font-serif text-base italic text-[#493C32]">
          {selectedFrame.name} · {selectedFilm.name}
        </p>

        {/* Completed Strip */}
        <div className="mt-8 flex justify-center">
          <PhotoStrip
            photos={photos}
            frame={selectedFrame}
            film={selectedFilm}
          />
        </div>

        {/* Simple Download & Retake Controls */}
        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            type="button"
            disabled={isExporting}
            onClick={handleDownload}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[#252321] bg-[#252321] px-7 py-3.5 text-xs font-medium tracking-[0.16em] text-[#F4EFE5] uppercase shadow-sm transition-colors hover:bg-[#493C32] hover:border-[#493C32] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            <Download className="h-4 w-4" />
            <span>{isExporting ? 'Preparing Strip...' : 'Download Photo Strip'}</span>
          </button>

          <button
            type="button"
            onClick={onRetake}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#D6C2A8] bg-[#E9DFD0]/65 px-7 py-3.5 text-xs font-medium tracking-[0.14em] text-[#493C32] uppercase transition-colors hover:border-[#A58B70] hover:bg-[#E9DFD0] sm:w-auto"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Retake Pictures</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onBackToFrames}
          className="mt-5 cursor-pointer font-mono text-[11px] tracking-[0.16em] text-[#A58B70] uppercase underline underline-offset-4 transition-colors hover:text-[#493C32]"
        >
          Change Film or Frame
        </button>

        {/* Subtle creator credit */}
        <p className="mt-10 flex items-center justify-center gap-1.5 font-mono text-[10px] tracking-[0.18em] text-[#A58B70]/80">
          <Star className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
          <span>Aarna Chopdekar</span>
        </p>
      </div>
    </main>
  );
}

