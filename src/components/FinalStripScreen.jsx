import { Check, Download, RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { dataUrlToBlob, renderPhotoStripDataUrl } from '../utils/stripCanvas';
import PhotoStrip from './PhotoStrip';

export default function FinalStripScreen({
  photos,
  selectedFrame,
  selectedFilm,
  onRetake,
}) {
  const [generatedStripUrl, setGeneratedStripUrl] = useState(null);
  const [saveState, setSaveState] = useState('idle'); // 'idle' | 'saving' | 'saved' | 'error'
  const feedbackTimerRef = useRef(null);

  const isEight = photos.length > 4;

  // Generate the exact HTML Canvas photo strip for on-screen display and export
  useEffect(() => {
    let cancelled = false;
    setGeneratedStripUrl(null);
    setSaveState('idle');

    if (!Array.isArray(photos) || photos.length === 0) return undefined;

    renderPhotoStripDataUrl({
      photos,
      frame: selectedFrame,
      film: selectedFilm,
    })
      .then((dataUrl) => {
        if (!cancelled) {
          setGeneratedStripUrl(dataUrl);
        }
      })
      .catch(() => {
        // Keep PhotoStrip fallback visible if canvas generation is unavailable
      });

    return () => {
      cancelled = true;
    };
  }, [photos, selectedFrame, selectedFilm]);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) {
        clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  const handleSavePhoto = async () => {
    if (saveState === 'saving') return;

    if (feedbackTimerRef.current) {
      clearTimeout(feedbackTimerRef.current);
    }

    setSaveState('saving');

    try {
      const dataUrl =
        generatedStripUrl ||
        (await renderPhotoStripDataUrl({
          photos,
          frame: selectedFrame,
          film: selectedFilm,
        }));

      const blob = dataUrlToBlob(dataUrl);
      const objectUrl = URL.createObjectURL(blob);
      const filename = `the-vintage-booth-${selectedFrame.id}-photos.png`;

      const link = document.createElement('a');
      if (typeof link.download !== 'undefined') {
        link.href = objectUrl;
        link.download = filename;
        link.rel = 'noopener';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        window.open(objectUrl, '_blank', 'noopener,noreferrer');
      }

      setTimeout(() => {
        URL.revokeObjectURL(objectUrl);
      }, 1500);

      setSaveState('saved');
      feedbackTimerRef.current = setTimeout(() => {
        setSaveState('idle');
      }, 3200);
    } catch {
      setSaveState('error');
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-5 py-12 sm:px-8 sm:py-16">
      <div className="flex w-full max-w-xl flex-col items-center text-center">
        <span className="font-mono text-[10px] tracking-[0.26em] text-[#A58B70] uppercase">
          The Vintage Booth
        </span>

        <h1 className="mt-2 font-serif text-3xl font-medium text-[#252321] sm:text-4xl">
          Your Photo Strip
        </h1>

        <p className="mt-1.5 font-serif text-base italic text-[#493C32]/85">
          {selectedFrame.name} · {selectedFilm.name}
        </p>

        {/* Generous breathing space & subtle physical printed-paper reveal */}
        <div className="animate-strip-reveal my-10 flex w-full justify-center py-2 sm:my-12">
          {generatedStripUrl ? (
            <img
              id="printable-strip"
              src={generatedStripUrl}
              alt={`${selectedFrame.name} ${photos.length}-photo vintage strip`}
              className={`w-full rounded-[2px] shadow-[0_28px_60px_-20px_rgba(37,35,33,0.42),0_10px_22px_-12px_rgba(73,60,50,0.22)] transition-opacity duration-300 ${
                isEight
                  ? 'max-w-[264px] sm:max-w-[284px]'
                  : 'max-w-[292px] sm:max-w-[314px]'
              }`}
            />
          ) : (
            <PhotoStrip
              photos={photos}
              frame={selectedFrame}
              film={selectedFilm}
            />
          )}
        </div>

        {/* Essential Actions Only: Save Photo & Retake */}
        <div className="flex w-full max-w-xs flex-col items-center justify-center gap-3 sm:max-w-none sm:flex-row">
          <button
            type="button"
            disabled={saveState === 'saving'}
            onClick={handleSavePhoto}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[#252321] bg-[#252321] px-8 py-3.5 text-xs font-medium tracking-[0.16em] text-[#F4EFE5] uppercase shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#493C32] hover:border-[#493C32] active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 sm:w-auto"
          >
            {saveState === 'saved' ? (
              <Check className="h-4 w-4" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            <span>
              {saveState === 'saving'
                ? 'Saving...'
                : saveState === 'saved'
                  ? 'Saved'
                  : 'Save Photo'}
            </span>
          </button>

          <button
            type="button"
            onClick={onRetake}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#D6C2A8] bg-[#E9DFD0]/70 px-8 py-3.5 text-xs font-medium tracking-[0.16em] text-[#493C32] uppercase transition-all duration-200 hover:-translate-y-0.5 hover:border-[#A58B70] hover:bg-[#E9DFD0] active:scale-[0.985] sm:w-auto"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Retake</span>
          </button>
        </div>

        {/* Subtle Save Feedback / Error Notice */}
        <div aria-live="polite" className="mt-4 min-h-5">
          {saveState === 'saving' && (
            <p className="font-mono text-[11px] tracking-[0.12em] text-[#A58B70]">
              Preparing your photo strip...
            </p>
          )}
          {saveState === 'saved' && (
            <p className="font-mono text-[11px] tracking-[0.12em] text-[#493C32]">
              Photo strip downloaded as PNG.
            </p>
          )}
          {saveState === 'error' && (
            <p className="font-mono text-[11px] tracking-[0.12em] text-[#493C32]">
              Could not export your photo strip. Please try again.
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
