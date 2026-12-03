import { Star } from 'lucide-react';

/**
 * Reusable vintage photo strip renderer displaying the user's captured photos
 * vertically in capture order, styled with the selected film filter and frame.
 * Supports both 4-photo and 8-photo vertical strips with consistent proportions
 * and zero decorative overlap on the photographs.
 */
export default function PhotoStrip({ photos, frame, film }) {
  const isEight = photos.length > 4;
  const dateLabel = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });

  return (
    <div
      id="printable-strip"
      style={{
        backgroundColor: frame.stripBg,
        borderColor: frame.stripBorder,
        color: frame.textColor,
        borderRadius: `${frame.outerRadius}px`,
      }}
      className={`relative mx-auto w-full overflow-hidden border p-5 shadow-[0_24px_50px_-20px_rgba(37,35,33,0.38)] transition-all duration-300 sm:p-6 ${
        isEight ? 'max-w-[262px] sm:max-w-[280px]' : 'max-w-[288px] sm:max-w-[308px]'
      }`}
    >
      {/* Subtle paper-like grain across the strip card */}
      <div
        aria-hidden="true"
        className="strip-paper-grain pointer-events-none absolute inset-0"
      />
      {/* Scrapbook stitched border or Retro Strip inner rule (kept in outer margin) */}
      {frame.hasDashedStitch && (
        <div
          aria-hidden="true"
          style={{
            borderColor: `${frame.accentColor}70`,
            borderRadius: `${Math.max(frame.outerRadius - 2, 0)}px`,
          }}
          className="pointer-events-none absolute inset-2 border border-dashed"
        />
      )}

      {frame.hasDoubleRule && (
        <div
          aria-hidden="true"
          style={{
            borderColor: `${frame.stripBorder}85`,
            borderRadius: `${Math.max(frame.outerRadius - 6, 0)}px`,
          }}
          className="pointer-events-none absolute inset-2 border"
        />
      )}

      {frame.hasAgedBorder && (
        <div
          aria-hidden="true"
          style={{
            borderColor: `${frame.accentColor}45`,
          }}
          className="pointer-events-none absolute inset-2.5 border"
        />
      )}

      {/* 35mm Film Sprocket Rails along outer edges */}
      {frame.hasSprockets && (
        <>
          <div
            aria-hidden="true"
            className="film-sprockets pointer-events-none absolute top-4 bottom-4 left-1.5 w-2.5 opacity-90"
          />
          <div
            aria-hidden="true"
            className="film-sprockets pointer-events-none absolute top-4 right-1.5 bottom-4 w-2.5 opacity-90"
          />
        </>
      )}

      {/* Top Studio Header */}
      <div
        className={`relative z-10 mb-4 flex items-center justify-between border-b pb-2 font-mono text-[9px] tracking-[0.18em] uppercase ${
          frame.hasSprockets ? 'mx-3.5' : ''
        }`}
        style={{
          borderColor: `${frame.accentColor}45`,
          color: frame.accentColor,
        }}
      >
        <span>{frame.hasSprockets ? '35MM · ISO 400' : 'THE VINTAGE BOOTH'}</span>
        <span>{film.name}</span>
      </div>

      {/* Captured Photo Slots arranged vertically in exact capture order */}
      <div
        className={`relative z-10 grid grid-cols-1 gap-3 ${
          frame.hasSprockets ? 'px-3.5' : ''
        }`}
      >
        {photos.map((photoSrc, index) => (
          <div key={index} className="flex flex-col">
            {/* Outer Paper Mat / Mount Wrapper (keeps corners & borders outside the photo) */}
            <div
              style={{
                backgroundColor: frame.matBg || 'transparent',
                borderColor: frame.matBg ? `${frame.accentColor}45` : 'transparent',
                borderRadius: `${frame.slotRadius}px`,
              }}
              className={`relative ${
                frame.hasCornerMounts ? 'border p-1.5' : frame.matBg ? 'border p-1' : ''
              }`}
            >
              {/* Scrapbook Corner Mounts positioned strictly on the outer paper mat */}
              {frame.hasCornerMounts && (
                <>
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0.5 left-0.5 h-2.5 w-2.5 border-t-2 border-l-2"
                    style={{ borderColor: frame.textColor }}
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0.5 right-0.5 h-2.5 w-2.5 border-t-2 border-r-2"
                    style={{ borderColor: frame.textColor }}
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-0.5 left-0.5 h-2.5 w-2.5 border-b-2 border-l-2"
                    style={{ borderColor: frame.textColor }}
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-0.5 bottom-0.5 h-2.5 w-2.5 border-r-2 border-b-2"
                    style={{ borderColor: frame.textColor }}
                  />
                </>
              )}

              {/* Photo Aperture (4:3 consistent proportion, zero overlays) */}
              <div
                style={{
                  backgroundColor: frame.slotBg,
                  borderColor: `${frame.accentColor}60`,
                  borderRadius: `${frame.slotRadius}px`,
                }}
                className="aspect-[4/3] w-full overflow-hidden border"
              >
                <img
                  src={photoSrc}
                  alt={`Photo strip frame ${index + 1}`}
                  style={{ filter: film.cssFilter }}
                  className="h-full w-full object-cover transition-[filter] duration-300"
                />
              </div>
            </div>

            {/* 35mm Film Exposure Mark placed cleanly in the film margin below the photo */}
            {frame.hasSprockets && (
              <div className="mt-1 flex items-center justify-between px-0.5 font-mono text-[8px] tracking-[0.18em] text-[#B59B7E]">
                <span>EXP {String(index + 1).padStart(2, '0')}A</span>
                <span>▷</span>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Bottom Studio & Date Stamp */}
      <div
        className={`relative z-10 mt-4 border-t pt-2.5 ${
          frame.hasSprockets ? 'mx-3.5' : ''
        }`}
        style={{ borderColor: `${frame.accentColor}45` }}
      >
        <div className="flex items-center justify-between">
          <span
            className="font-serif text-base italic"
            style={{ color: frame.textColor }}
          >
            The Vintage Booth
          </span>
          <span
            className="font-mono text-[9px] tracking-[0.14em] uppercase"
            style={{ color: frame.accentColor }}
          >
            {dateLabel}
          </span>
        </div>

        {/* Subtle creator credit */}
        <p
          className="mt-3 flex items-center justify-center gap-2 font-serif text-xs tracking-[0.04em] opacity-90"
          style={{ color: frame.accentColor }}
        >
          <Star className="h-3 w-3 fill-current" aria-hidden="true" />
          <span className="font-bold">Aarna Chopdekar</span>
        </p>
      </div>
    </div>
  );
}
