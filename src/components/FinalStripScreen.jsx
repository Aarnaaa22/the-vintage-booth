import { Check, Download, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { dataUrlToBlob, renderPhotoStripDataUrl } from '../utils/stripCanvas';
import PhotoStrip from './PhotoStrip';

const PRINT_DURATION_MS = 3400;

/**
 * Generates a subtle, quiet mechanical paper-feed whisper using Web Audio API
 * only when the user explicitly unmutes sound.
 */
function playPaperFeedWhisper(durationMs) {
  if (typeof window === 'undefined') return () => {};
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return () => {};

  let ctx;
  try {
    ctx = new AudioCtx();
    const bufferSize = Math.floor(ctx.sampleRate * (durationMs / 1000));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const channel = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i += 1) {
      // Soft filtered paper texture noise
      channel[i] = (Math.random() * 2 - 1) * 0.14;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 680;
    filter.Q.value = 1.4;

    const gain = ctx.createGain();
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.06, now + 0.15);
    gain.gain.setValueAtTime(0.055, now + durationMs / 1000 - 0.3);
    gain.gain.linearRampToValueAtTime(0.001, now + durationMs / 1000);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start(now);

    return () => {
      try {
        source.stop();
        ctx.close();
      } catch {
        // Ignore already-closed audio context
      }
    };
  } catch {
    return () => {};
  }
}

export default function FinalStripScreen({
  photos,
  selectedFrame,
  selectedFilm,
  printRunId = 1,
  onRetake,
}) {
  const [generatedStripUrl, setGeneratedStripUrl] = useState(null);
  const [stripReady, setStripReady] = useState(false);
  const [printPhase, setPrintPhase] = useState('preparing'); // 'preparing' | 'printing' | 'complete'
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [saveState, setSaveState] = useState('idle'); // 'idle' | 'saving' | 'saved' | 'error'

  const feedbackTimerRef = useRef(null);
  const printTimerRef = useRef(null);
  const printedRunRef = useRef(null);
  const stopSoundRef = useRef(null);

  const isEight = photos.length > 4;

  // Generate the exact HTML Canvas photo strip for on-screen display and export
  useEffect(() => {
    let cancelled = false;
    setGeneratedStripUrl(null);
    setStripReady(false);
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
          setStripReady(true);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setStripReady(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [photos, selectedFrame, selectedFilm]);

  // Run the physical 3.4s printing animation once per entry to FinalStripScreen
  useEffect(() => {
    if (!stripReady) return undefined;

    if (printedRunRef.current === printRunId) {
      setPrintPhase('complete');
      return undefined;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    printedRunRef.current = printRunId;

    if (prefersReducedMotion) {
      setPrintPhase('complete');
      return undefined;
    }

    setPrintPhase('printing');

    if (soundEnabled) {
      stopSoundRef.current = playPaperFeedWhisper(PRINT_DURATION_MS);
    }

    printTimerRef.current = setTimeout(() => {
      setPrintPhase('complete');
      if (stopSoundRef.current) {
        stopSoundRef.current();
        stopSoundRef.current = null;
      }
    }, PRINT_DURATION_MS);

    return () => {
      if (printTimerRef.current) {
        clearTimeout(printTimerRef.current);
      }
      if (stopSoundRef.current) {
        stopSoundRef.current();
        stopSoundRef.current = null;
      }
    };
  }, [stripReady, printRunId]);

  // If user toggles sound mid-print, play or mute cleanly
  useEffect(() => {
    if (printPhase !== 'printing') return;
    if (soundEnabled && !stopSoundRef.current) {
      stopSoundRef.current = playPaperFeedWhisper(PRINT_DURATION_MS * 0.7);
    } else if (!soundEnabled && stopSoundRef.current) {
      stopSoundRef.current();
      stopSoundRef.current = null;
    }
  }, [soundEnabled, printPhase]);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) {
        clearTimeout(feedbackTimerRef.current);
      }
      if (printTimerRef.current) {
        clearTimeout(printTimerRef.current);
      }
      if (stopSoundRef.current) {
        stopSoundRef.current();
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

  const isPrinting = printPhase !== 'complete';

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-5 py-10 sm:px-8 sm:py-14">
      <div className="flex w-full max-w-xl flex-col items-center text-center">
        <span className="font-mono text-[10px] tracking-[0.26em] text-[#A58B70] uppercase">
          The Vintage Booth
        </span>

        <h1 className="mt-2 font-serif text-3xl font-medium text-[#252321] sm:text-4xl">
          {isPrinting ? 'Developing Your Strip' : 'Your Photo Strip'}
        </h1>

        <p className="mt-1.5 font-serif text-base italic text-[#493C32]/85">
          {selectedFrame.name} · {selectedFilm.name}
        </p>

        {/* Vintage Photo Booth Printer Dispenser + Emerging Strip */}
        <div className="my-8 flex w-full flex-col items-center sm:my-10">
          {/* Minimal Vintage Printer Slot Housing */}
          <div
            className={`relative z-20 w-full rounded-t-sm border border-[#A58B70]/65 bg-gradient-to-b from-[#EFE7DA] to-[#E2D4C0] px-4 pt-3 pb-3.5 shadow-[0_8px_18px_-8px_rgba(37,35,33,0.28)] ${
              isEight
                ? 'max-w-[304px] sm:max-w-[324px]'
                : 'max-w-[332px] sm:max-w-[356px]'
            }`}
          >
            {/* Printer Status Bar & Quiet Mute Toggle */}
            <div className="mb-2.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className={`h-2 w-2 rounded-full transition-colors duration-300 ${
                    printPhase === 'printing'
                      ? 'animate-pulse bg-[#493C32]'
                      : printPhase === 'complete'
                        ? 'bg-[#A58B70]'
                        : 'bg-[#D6C2A8]'
                  }`}
                />
                <span className="font-mono text-[10px] tracking-[0.18em] text-[#493C32] uppercase">
                  {printPhase === 'preparing'
                    ? 'Warming Printer...'
                    : printPhase === 'printing'
                      ? 'Printing Strip...'
                      : 'Print Ready'}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setSoundEnabled((prev) => !prev)}
                aria-label={
                  soundEnabled
                    ? 'Mute printer feed sound'
                    : 'Enable subtle printer feed sound'
                }
                title={
                  soundEnabled
                    ? 'Printer sound on (click to mute)'
                    : 'Printer sound muted (click to enable)'
                }
                className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-[#A58B70]/45 bg-[#F4EFE5]/70 text-[#493C32] transition-colors hover:bg-[#F4EFE5]"
              >
                {soundEnabled ? (
                  <Volume2 className="h-3 w-3" />
                ) : (
                  <VolumeX className="h-3 w-3 opacity-75" />
                )}
              </button>
            </div>

            {/* Dark Recessed Paper Output Slot */}
            <div className="relative h-3.5 w-full rounded-full border border-[#493C32]/75 bg-[#252321] shadow-[inset_0_4px_8px_rgba(0,0,0,0.65)]">
              <div
                aria-hidden="true"
                className="absolute right-3 bottom-0.5 left-3 h-px bg-[#A58B70]/25"
              />
            </div>
          </div>

          {/* Paper Chute: clips the strip cleanly above the slot while sliding downward */}
          <div className="relative flex w-full justify-center overflow-hidden pt-0 pb-8">
            {/* Subtle shadow cast directly below the printer output lip */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute top-0 z-10 h-5 bg-gradient-to-b from-[#252321]/25 to-transparent ${
                isEight
                  ? 'w-[264px] sm:w-[284px]'
                  : 'w-[292px] sm:w-[314px]'
              }`}
            />

            <div
              className={`flex w-full justify-center ${
                printPhase === 'preparing'
                  ? '-translate-y-full opacity-0'
                  : printPhase === 'printing'
                    ? 'animate-strip-print'
                    : 'translate-y-0 opacity-100'
              }`}
            >
              {generatedStripUrl ? (
                <img
                  id="printable-strip"
                  src={generatedStripUrl}
                  alt={`${selectedFrame.name} ${photos.length}-photo vintage strip`}
                  className={`w-full rounded-[2px] shadow-[0_28px_60px_-20px_rgba(37,35,33,0.42),0_10px_22px_-12px_rgba(73,60,50,0.22)] ${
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
          </div>
        </div>

        {/* Essential Actions Only: Save Photo & Retake (revealed smoothly after printing) */}
        <div
          className={`flex w-full max-w-xs flex-col items-center justify-center gap-3 transition-all duration-500 ease-out sm:max-w-none sm:flex-row ${
            isPrinting
              ? 'pointer-events-none translate-y-2 opacity-0'
              : 'translate-y-0 opacity-100'
          }`}
        >
          <button
            type="button"
            disabled={isPrinting || saveState === 'saving'}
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
            disabled={isPrinting}
            onClick={onRetake}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#D6C2A8] bg-[#E9DFD0]/70 px-8 py-3.5 text-xs font-medium tracking-[0.16em] text-[#493C32] uppercase transition-all duration-200 hover:-translate-y-0.5 hover:border-[#A58B70] hover:bg-[#E9DFD0] active:scale-[0.985] disabled:cursor-not-allowed sm:w-auto"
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
