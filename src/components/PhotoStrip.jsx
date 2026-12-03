/**
 * Reusable vintage photo strip renderer displaying the user's captured photos
 * styled with the selected film filter and archival frame design.
 */
export default function PhotoStrip({ photos, frame, film }) {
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
      }}
      className={`relative mx-auto w-full max-w-[280px] border p-5 shadow-[0_24px_50px_-20px_rgba(37,35,33,0.38)] transition-colors duration-300 sm:max-w-[300px] sm:p-6 ${
        frame.hasDoubleRule
          ? 'ring-1 ring-inset ring-[#493C32]/65 ring-offset-4'
          : ''
      }`}
    >
      {/* 35mm Film Sprocket Rails */}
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
        className={`mb-4 flex items-center justify-between border-b pb-2 font-mono text-[9px] tracking-[0.18em] uppercase ${
          frame.hasSprockets ? 'mx-3.5' : ''
        }`}
        style={{
          borderColor: `${frame.accentColor}45`,
          color: frame.accentColor,
        }}
      >
        <span>{frame.hasSprockets ? '35MM · K-400' : 'THE VINTAGE BOOTH'}</span>
        <span>{film.name}</span>
      </div>

      {/* 4 Captured Photo Frames */}
      <div className={`grid grid-cols-1 gap-3 ${frame.hasSprockets ? 'px-3.5' : ''}`}>
        {photos.map((photoSrc, index) => (
          <div
            key={index}
            style={{
              backgroundColor: frame.slotBg,
              borderColor: `${frame.accentColor}55`,
            }}
            className="relative aspect-[4/3] w-full overflow-hidden border"
          >
            <img
              src={photoSrc}
              alt={`Photo strip frame ${index + 1}`}
              style={{ filter: film.cssFilter }}
              className="h-full w-full object-cover transition-[filter] duration-300"
            />

            {/* Scrapbook Corner Mounts */}
            {frame.hasCornerMounts && (
              <>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 left-0 h-3 w-3 border-t-2 border-l-2"
                  style={{ borderColor: frame.textColor }}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 right-0 h-3 w-3 border-t-2 border-r-2"
                  style={{ borderColor: frame.textColor }}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0 left-0 h-3 w-3 border-b-2 border-l-2"
                  style={{ borderColor: frame.textColor }}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-0 bottom-0 h-3 w-3 border-r-2 border-b-2"
                  style={{ borderColor: frame.textColor }}
                />
              </>
            )}

            {/* Film Roll Frame Number */}
            {frame.hasSprockets && (
              <span className="pointer-events-none absolute right-1.5 bottom-1 font-mono text-[9px] tracking-widest text-[#F4EFE5]/85 drop-shadow-xs">
                {index + 1}A
              </span>
            )}
          </div>
        ))}
      </div>

      {/* Bottom Studio & Date Stamp */}
      <div
        className={`mt-4 flex items-center justify-between border-t pt-2.5 ${
          frame.hasSprockets ? 'mx-3.5' : ''
        }`}
        style={{ borderColor: `${frame.accentColor}45` }}
      >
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
    </div>
  );
}
