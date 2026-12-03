import {
  Camera,
  Check,
  Clock,
  Layers,
  Palette,
  RotateCcw,
  Video,
} from 'lucide-react';
import { COLOR_MODES, FRAME_DESIGNS, PHOTO_COUNTS } from '../data/frames';

export default function PhotoBooth({
  photoCount,
  onChangePhotoCount,
  colorMode,
  onChangeColorMode,
  selectedFrame,
  onSelectFrame,
  sessionState,
  countdown,
  capturedFrames,
  flashKey,
  onStartSession,
  onResetSession,
  onJumpToPreview,
}) {
  const isCapturing = sessionState === 'capturing';
  const isComplete = sessionState === 'complete';
  const isBW = colorMode === 'bw';

  return (
    <section
      id="booth"
      className="border-b border-[#D6C2A8]/70 bg-[#F4EFE5] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Section Heading */}
        <div className="mb-10 flex flex-col justify-between gap-4 border-b border-[#D6C2A8]/80 pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[11px] tracking-[0.22em] text-[#A58B70] uppercase">
              Section 01 · The Booth Console
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium text-[#252321] sm:text-4xl">
              Step Inside the Curtain
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#493C32]/85">
            Choose your exposure count, film tone, and frame style before
            pressing start. Countdown &amp; progress indicators preview the full
            booth cadence.
          </p>
        </div>

        {/* Main Booth Console Housing */}
        <div className="rounded-sm border border-[#A58B70]/60 bg-[#E9DFD0]/70 p-4 shadow-[0_22px_50px_-28px_rgba(37,35,33,0.3)] sm:p-7">
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Left / Main: Camera Preview Area + Progress Indicator */}
            <div className="lg:col-span-7 xl:col-span-8">
              {/* Viewfinder Bezel */}
              <div className="rounded-sm border border-[#493C32]/40 bg-[#252321] p-3 shadow-inner sm:p-4">
                {/* Top Telemetry Bar */}
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1 font-mono text-[10px] tracking-[0.18em] text-[#D6C2A8] uppercase">
                  <div className="flex items-center gap-2">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isCapturing
                          ? 'animate-pulse bg-[#D6C2A8]'
                          : isComplete
                            ? 'bg-[#A58B70]'
                            : 'bg-[#A58B70]/60'
                      }`}
                    />
                    <span>
                      {isCapturing
                        ? 'EXPOSURE IN PROGRESS'
                        : isComplete
                          ? 'SESSION COMPLETE'
                          : 'VIEWFINDER STANDBY'}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-[#A58B70]">
                    <span>{photoCount} PHOTOS</span>
                    <span aria-hidden="true">·</span>
                    <span>{isBW ? 'B&W FILM' : 'COLOR FILM'}</span>
                  </div>
                </div>

                {/* Large Camera Preview Viewport */}
                <div
                  className={`relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden border border-[#493C32]/70 transition-all duration-500 ${
                    isBW
                      ? 'bg-gradient-to-b from-[#2A2826] via-[#1F1D1B] to-[#171614]'
                      : 'bg-gradient-to-b from-[#3A3129] via-[#2A241F] to-[#1E1A16]'
                  }`}
                >
                  {/* Soft ambient optical radial light */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
                      isBW
                        ? 'bg-[radial-gradient(circle_at_center,rgba(233,223,208,0.12)_0%,rgba(23,22,20,0.65)_75%)]'
                        : 'bg-[radial-gradient(circle_at_center,rgba(214,194,168,0.18)_0%,rgba(30,26,22,0.72)_75%)]'
                    }`}
                  />

                  {/* Viewfinder Corner Focus Brackets */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-5 left-5 h-7 w-7 border-t border-l border-[#D6C2A8]/55"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-5 right-5 h-7 w-7 border-t border-r border-[#D6C2A8]/55"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-5 left-5 h-7 w-7 border-b border-l border-[#D6C2A8]/55"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-5 bottom-5 h-7 w-7 border-r border-b border-[#D6C2A8]/55"
                  />

                  {/* Subtle center crosshair */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-20"
                  >
                    <div className="h-8 w-px bg-[#D6C2A8]" />
                    <div className="absolute h-px w-8 bg-[#D6C2A8]" />
                  </div>

                  {/* Shutter Flash Overlay */}
                  {flashKey > 0 && (
                    <div
                      key={flashKey}
                      aria-hidden="true"
                      className="animate-shutter-flash pointer-events-none absolute inset-0 z-20 bg-[#F4EFE5]"
                    />
                  )}

                  {/* Center Viewfinder Content */}
                  {isCapturing ? (
                    <div className="relative z-10 flex flex-col items-center px-6 text-center">
                      <span className="font-mono text-[11px] tracking-[0.25em] text-[#D6C2A8] uppercase">
                        Pose {Math.min(capturedFrames + 1, photoCount)} of{' '}
                        {photoCount}
                      </span>
                      <div className="mt-3 flex h-24 w-24 items-center justify-center rounded-full border border-[#D6C2A8]/60 bg-[#252321]/70 shadow-lg backdrop-blur-xs sm:h-28 sm:w-28">
                        <span className="font-serif text-5xl font-medium text-[#F4EFE5] sm:text-6xl">
                          {countdown > 0 ? countdown : '•'}
                        </span>
                      </div>
                      <p className="mt-4 font-serif text-lg italic text-[#E9DFD0]">
                        {countdown > 0
                          ? 'Hold still, look into the lens...'
                          : 'Click.'}
                      </p>
                    </div>
                  ) : isComplete ? (
                    <div className="relative z-10 flex max-w-md flex-col items-center px-6 text-center">
                      <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#D6C2A8]/60 bg-[#493C32]/60 text-[#F4EFE5]">
                        <Check className="h-6 w-6" />
                      </div>
                      <h3 className="mt-4 font-serif text-2xl text-[#F4EFE5] sm:text-3xl">
                        All {photoCount} exposures captured
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-[#D6C2A8] sm:text-sm">
                        Your {selectedFrame.name} strip preview is ready below
                        in {isBW ? 'Black & White' : 'Color'}.
                      </p>
                      <button
                        type="button"
                        onClick={onJumpToPreview}
                        className="mt-5 cursor-pointer rounded-full border border-[#D6C2A8] bg-[#F4EFE5] px-5 py-2 text-xs font-medium tracking-[0.14em] text-[#252321] uppercase transition-colors hover:bg-[#E9DFD0]"
                      >
                        View Final Strip
                      </button>
                    </div>
                  ) : (
                    <div className="relative z-10 flex max-w-md flex-col items-center px-6 text-center">
                      <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#A58B70]/60 bg-[#252321]/80 text-[#D6C2A8] shadow-md">
                        <Video className="h-6 w-6 stroke-[1.5]" />
                      </div>
                      <h3 className="mt-4 font-serif text-2xl font-medium text-[#F4EFE5] sm:text-3xl">
                        Camera Preview Ready
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-[#D6C2A8]/90 sm:text-sm">
                        Live webcam feed will connect here in the next stage.
                        Press <span className="text-[#F4EFE5]">Start</span> now
                        to preview the {photoCount}-shot countdown and strip
                        layout.
                      </p>
                      <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#A58B70]/40 bg-[#252321]/80 px-3 py-1 font-mono text-[10px] tracking-[0.16em] text-[#D6C2A8] uppercase">
                        <Clock className="h-3 w-3 text-[#A58B70]" />
                        <span>3-Second Shutter Interval</span>
                      </div>
                    </div>
                  )}

                  {/* Bottom Frame Tag inside Viewfinder */}
                  <div className="pointer-events-none absolute right-5 bottom-4 left-5 flex items-center justify-between font-mono text-[9px] tracking-[0.18em] text-[#A58B70] uppercase">
                    <span>FRAME: {selectedFrame.name}</span>
                    <span>
                      {capturedFrames}/{photoCount} EXPOSED
                    </span>
                  </div>
                </div>
              </div>

              {/* Photo Progress Indicator */}
              <div className="mt-4 rounded-sm border border-[#D6C2A8] bg-[#F4EFE5] p-3.5 sm:p-4">
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="font-mono text-[10px] font-medium tracking-[0.18em] text-[#493C32] uppercase">
                    Photo Progress Indicator
                  </span>
                  <span className="font-mono text-[11px] text-[#A58B70]">
                    {capturedFrames} of {photoCount} exposures
                  </span>
                </div>

                <div
                  className={`grid gap-2 ${
                    photoCount === 8 ? 'grid-cols-4 sm:grid-cols-8' : 'grid-cols-4'
                  }`}
                >
                  {Array.from({ length: photoCount }, (_, idx) => {
                    const num = idx + 1;
                    const done = idx < capturedFrames;
                    const active = isCapturing && idx === capturedFrames;

                    return (
                      <div
                        key={num}
                        className={`flex flex-col items-center justify-center rounded-sm border py-2 transition-all duration-300 ${
                          done
                            ? 'border-[#493C32] bg-[#493C32] text-[#F4EFE5]'
                            : active
                              ? 'border-[#252321] bg-[#D6C2A8]/70 text-[#252321]'
                              : 'border-[#D6C2A8] bg-[#E9DFD0]/50 text-[#A58B70]'
                        }`}
                      >
                        <span className="font-mono text-[11px] font-medium">
                          {String(num).padStart(2, '0')}
                        </span>
                        <span className="mt-0.5 text-[9px] tracking-wider uppercase">
                          {done ? 'Done' : active ? `${countdown}s` : 'Wait'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Column: Booth Controls */}
            <div className="flex flex-col justify-between gap-6 lg:col-span-5 xl:col-span-4">
              <div className="space-y-6 rounded-sm border border-[#D6C2A8] bg-[#F4EFE5] p-5 sm:p-6">
                <div className="border-b border-[#E9DFD0] pb-4">
                  <span className="font-mono text-[10px] tracking-[0.2em] text-[#A58B70] uppercase">
                    Booth Settings
                  </span>
                  <h3 className="mt-1 font-serif text-2xl text-[#252321]">
                    Configure Your Strip
                  </h3>
                </div>

                {/* 4 Photos / 8 Photos Selection */}
                <div>
                  <label className="mb-2.5 flex items-center gap-2 font-mono text-[11px] font-medium tracking-[0.16em] text-[#493C32] uppercase">
                    <Layers className="h-3.5 w-3.5 text-[#A58B70]" />
                    <span>Exposure Count</span>
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {PHOTO_COUNTS.map((count) => {
                      const active = photoCount === count;
                      return (
                        <button
                          key={count}
                          type="button"
                          disabled={isCapturing}
                          onClick={() => onChangePhotoCount(count)}
                          className={`cursor-pointer rounded-sm border px-3 py-2.5 text-left transition-all disabled:cursor-not-allowed disabled:opacity-60 ${
                            active
                              ? 'border-[#493C32] bg-[#493C32] text-[#F4EFE5] shadow-xs'
                              : 'border-[#D6C2A8] bg-[#E9DFD0]/50 text-[#493C32] hover:border-[#A58B70] hover:bg-[#E9DFD0]'
                          }`}
                        >
                          <div className="font-serif text-lg leading-tight font-medium">
                            {count} Photos
                          </div>
                          <div
                            className={`mt-0.5 font-mono text-[10px] tracking-wider uppercase ${
                              active ? 'text-[#D6C2A8]' : 'text-[#A58B70]'
                            }`}
                          >
                            {count === 4 ? 'Classic Strip' : 'Double Sheet'}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Color / Black & White Selection */}
                <div>
                  <label className="mb-2.5 flex items-center gap-2 font-mono text-[11px] font-medium tracking-[0.16em] text-[#493C32] uppercase">
                    <Palette className="h-3.5 w-3.5 text-[#A58B70]" />
                    <span>Film Tone</span>
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {COLOR_MODES.map((mode) => {
                      const active = colorMode === mode.id;
                      return (
                        <button
                          key={mode.id}
                          type="button"
                          disabled={isCapturing}
                          onClick={() => onChangeColorMode(mode.id)}
                          className={`cursor-pointer rounded-sm border px-3 py-2.5 text-left transition-all disabled:cursor-not-allowed disabled:opacity-60 ${
                            active
                              ? 'border-[#493C32] bg-[#493C32] text-[#F4EFE5] shadow-xs'
                              : 'border-[#D6C2A8] bg-[#E9DFD0]/50 text-[#493C32] hover:border-[#A58B70] hover:bg-[#E9DFD0]'
                          }`}
                        >
                          <div className="font-serif text-lg leading-tight font-medium">
                            {mode.label}
                          </div>
                          <div
                            className={`mt-0.5 text-[11px] leading-snug ${
                              active ? 'text-[#D6C2A8]' : 'text-[#A58B70]'
                            }`}
                          >
                            {mode.id === 'color' ? 'Warm grain' : 'Silver mono'}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Compact Frame Selection Gallery inside Console */}
                <div>
                  <div className="mb-2.5 flex items-center justify-between">
                    <span className="font-mono text-[11px] font-medium tracking-[0.16em] text-[#493C32] uppercase">
                      Quick Frame
                    </span>
                    <a
                      href="#frames"
                      className="font-mono text-[10px] tracking-[0.14em] text-[#A58B70] underline underline-offset-4 hover:text-[#493C32]"
                    >
                      View Gallery
                    </a>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {FRAME_DESIGNS.map((frame) => {
                      const active = selectedFrame.id === frame.id;
                      return (
                        <button
                          key={frame.id}
                          type="button"
                          onClick={() => onSelectFrame(frame)}
                          className={`flex cursor-pointer items-center gap-2 rounded-sm border px-2.5 py-2 text-left text-xs transition-all ${
                            active
                              ? 'border-[#252321] bg-[#E9DFD0] font-medium text-[#252321]'
                              : 'border-[#D6C2A8]/80 bg-transparent text-[#493C32] hover:border-[#A58B70] hover:bg-[#E9DFD0]/40'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className="h-3.5 w-3.5 shrink-0 rounded-full border"
                            style={{
                              backgroundColor: frame.stripBg,
                              borderColor: frame.stripBorder,
                            }}
                          />
                          <span className="truncate">{frame.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Primary Start / Retake Action */}
                <div className="border-t border-[#E9DFD0] pt-4">
                  <div className="flex gap-2.5">
                    <button
                      type="button"
                      disabled={isCapturing}
                      onClick={onStartSession}
                      className="flex flex-1 cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[#252321] bg-[#252321] px-5 py-3.5 text-xs font-medium tracking-[0.16em] text-[#F4EFE5] uppercase shadow-sm transition-all hover:bg-[#493C32] hover:border-[#493C32] disabled:cursor-not-allowed disabled:opacity-65"
                    >
                      <Camera className="h-4 w-4" />
                      <span>
                        {isCapturing
                          ? `Capturing (${countdown}s)...`
                          : isComplete
                            ? 'Capture Again'
                            : 'Start'}
                      </span>
                    </button>

                    {(capturedFrames > 0 || isCapturing) && (
                      <button
                        type="button"
                        onClick={onResetSession}
                        title="Reset booth session"
                        className="flex cursor-pointer items-center justify-center rounded-full border border-[#D6C2A8] bg-[#E9DFD0]/70 px-4 py-3.5 text-[#493C32] transition-colors hover:border-[#A58B70] hover:bg-[#E9DFD0]"
                      >
                        <RotateCcw className="h-4 w-4" />
                        <span className="sr-only">Reset</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Quiet Physical Booth Instruction Plaque */}
              <div className="rounded-sm border border-dashed border-[#A58B70]/60 bg-[#F4EFE5]/70 px-4 py-3 font-mono text-[10px] leading-relaxed tracking-[0.12em] text-[#493C32]/85 uppercase">
                Stage 1 Foundation · Timed shutter sequence &amp; layout active.
                Webcam hardware integration follows in Stage 2.
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

