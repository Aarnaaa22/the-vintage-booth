import { Aperture } from 'lucide-react';

/**
 * Reusable vintage photo strip renderer.
 * Displays either a 4-frame classic vertical strip or an 8-frame twin-column sheet,
 * styled to match the selected Frame Design and Color / B&W tone.
 */
export default function PhotoStrip({
  frame,
  photoCount,
  colorMode,
  capturedFrames,
  compact = false,
}) {
  const isBW = colorMode === 'bw';
  const isEight = photoCount === 8;

  const framesList = Array.from({ length: photoCount }, (_, idx) => ({
    index: idx + 1,
    captured: idx < capturedFrames,
  }));

  return (
    <div
      id={!compact ? 'printable-strip' : undefined}
      style={{
        backgroundColor: frame.stripBg,
        borderColor: frame.stripBorder,
        color: frame.textColor,
      }}
      className={`relative mx-auto border transition-all duration-300 ${
        frame.hasDoubleRule ? 'ring-1 ring-inset ring-[#493C32]/60 ring-offset-4' : ''
      } ${
        compact
          ? 'w-full max-w-[168px] p-2.5 shadow-sm'
          : isEight
            ? 'w-full max-w-[420px] p-5 shadow-[0_24px_48px_-22px_rgba(37,35,33,0.35)] sm:p-6'
            : 'w-full max-w-[270px] p-5 shadow-[0_24px_48px_-22px_rgba(37,35,33,0.35)] sm:p-6'
      }`}
    >
      {/* Optional 35mm Film Sprocket Rails */}
      {frame.hasSprockets && (
        <>
          <div
            aria-hidden="true"
            className="film-sprockets pointer-events-none absolute top-3 bottom-3 left-1 w-2.5 opacity-85"
          />
          <div
            aria-hidden="true"
            className="film-sprockets pointer-events-none absolute top-3 right-1 bottom-3 w-2.5 opacity-85"
          />
        </>
      )}

      {/* Strip Top Studio Header */}
      <div
        className={`flex items-center justify-between border-b pb-2 ${
          frame.hasSprockets ? 'mx-3' : ''
        } ${compact ? 'mb-2 text-[8px]' : 'mb-4 text-[10px]'}`}
        style={{ borderColor: `${frame.accentColor}40` }}
      >
        <span className="font-mono tracking-[0.2em] uppercase" style={{ color: frame.accentColor }}>
          {frame.hasSprockets ? '35MM · K-400' : 'THE VINTAGE BOOTH'}
        </span>
        <span className="font-mono tracking-[0.15em] uppercase" style={{ color: frame.accentColor }}>
          {isBW ? 'B&W' : 'CLR'} · {photoCount}P
        </span>
      </div>

      {/* Frames Grid: 1 column for 4 photos, 2 columns for 8 photos */}
      <div
        className={`grid ${
          isEight ? 'grid-cols-2 gap-2.5' : 'grid-cols-1 gap-3'
        } ${frame.hasSprockets ? 'px-3' : ''} ${compact ? 'gap-1.5' : ''}`}
      >
        {framesList.map((slot) => {
          const slotTone = isBW
            ? slot.captured
              ? 'bg-gradient-to-br from-[#4A4744] via-[#2E2C2A] to-[#1D1B1A]'
              : 'bg-gradient-to-br from-[#D8D5D0] to-[#C2BEB8]'
            : slot.captured
              ? 'bg-gradient-to-br from-[#D6C2A8] via-[#B99C7C] to-[#7D634B]'
              : '';

          return (
            <div
              key={slot.index}
              style={{
                backgroundColor: slot.captured ? undefined : frame.slotBg,
                borderColor: `${frame.accentColor}45`,
              }}
              className={`relative flex aspect-[4/3] items-center justify-center overflow-hidden border transition-all duration-300 ${slotTone}`}
            >
              {/* Scrapbook corner mounts */}
              {frame.hasCornerMounts && (
                <>
                  <span
                    aria-hidden="true"
                    className="absolute top-0 left-0 h-2.5 w-2.5 border-t-2 border-l-2 border-[#493C32]/75"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute top-0 right-0 h-2.5 w-2.5 border-t-2 border-r-2 border-[#493C32]/75"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 h-2.5 w-2.5 border-b-2 border-l-2 border-[#493C32]/75"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute right-0 bottom-0 h-2.5 w-2.5 border-r-2 border-b-2 border-[#493C32]/75"
                  />
                </>
              )}

              {slot.captured ? (
                <div className="flex flex-col items-center justify-center gap-1 px-2 text-center">
                  <Aperture
                    className={`${compact ? 'h-3 w-3' : 'h-4 w-4'} opacity-80`}
                    style={{ color: '#F4EFE5' }}
                  />
                  {!compact && (
                    <span className="font-mono text-[9px] tracking-[0.18em] text-[#F4EFE5]/90 uppercase">
                      Frame 0{slot.index} · Exposed
                    </span>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center gap-0.5 text-center">
                  <span
                    className={`font-serif italic ${
                      compact ? 'text-xs' : 'text-lg'
                    }`}
                    style={{ color: frame.accentColor }}
                  >
                    0{slot.index}
                  </span>
                  {!compact && (
                    <span
                      className="font-mono text-[8px] tracking-[0.2em] uppercase opacity-75"
                      style={{ color: frame.textColor }}
                    >
                      Awaiting Shot
                    </span>
                  )}
                </div>
              )}

              {/* Film Roll edge number */}
              {frame.hasSprockets && !compact && (
                <span
                  className="absolute right-1.5 bottom-1 font-mono text-[8px] tracking-widest opacity-60"
                  style={{ color: slot.captured ? '#F4EFE5' : frame.textColor }}
                >
                  {slot.index}A
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Strip Footer Stamp */}
      <div
        className={`flex items-center justify-between border-t pt-2.5 ${
          frame.hasSprockets ? 'mx-3' : ''
        } ${compact ? 'mt-2 pt-1.5' : 'mt-4'}`}
        style={{ borderColor: `${frame.accentColor}40` }}
      >
        <span
          className={`font-serif italic ${compact ? 'text-[10px]' : 'text-sm'}`}
          style={{ color: frame.textColor }}
        >
          {frame.name}
        </span>
        <span
          className={`font-mono tracking-[0.14em] uppercase ${
            compact ? 'text-[7px]' : 'text-[9px]'
          }`}
          style={{ color: frame.accentColor }}
        >
          No. 001
        </span>
      </div>
    </div>
  );
}

