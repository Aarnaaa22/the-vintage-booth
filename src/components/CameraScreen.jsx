import { ArrowRight, Camera, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { SUPPORTED_PHOTO_COUNTS, TOTAL_SHOTS } from '../data/frames';

function hasLiveVideoTrack(stream) {
  if (!stream || !stream.active) return false;
  const tracks = stream.getVideoTracks();
  return tracks.length > 0 && tracks.some((t) => t.readyState === 'live');
}

export default function CameraScreen({
  photoCount = TOTAL_SHOTS,
  onChangePhotoCount,
  initialPhotos = [],
  onCaptureComplete,
}) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const requestIdRef = useRef(0);
  const captureCanvasRef = useRef(null);
  const snappedIndexRef = useRef(-1);

  const [cameraStatus, setCameraStatus] = useState('requesting'); // 'requesting' | 'ready' | 'error'
  const [cameraError, setCameraError] = useState('');
  const [isCapturing, setIsCapturing] = useState(false);
  const [countdown, setCountdown] = useState(null);
  const [flashKey, setFlashKey] = useState(0);
  const [capturedPhotos, setCapturedPhotos] = useState(initialPhotos);

  const stopCamera = useCallback(() => {
    requestIdRef.current += 1;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const startCamera = useCallback(async () => {
    // Reuse an already live camera stream rather than opening a duplicate stream
    if (hasLiveVideoTrack(streamRef.current)) {
      if (videoRef.current && videoRef.current.srcObject !== streamRef.current) {
        videoRef.current.srcObject = streamRef.current;
      }
      setCameraStatus('ready');
      setCameraError('');
      return;
    }

    stopCamera();
    const currentRequestId = ++requestIdRef.current;
    setCameraStatus('requesting');
    setCameraError('');

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraStatus('error');
      setCameraError(
        'Your browser does not support webcam capture. Please try a modern browser over HTTPS or localhost.',
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 1280 },
          height: { ideal: 960 },
        },
        audio: false,
      });

      // Discard stale stream if component unmounted or a newer request superseded it
      if (currentRequestId !== requestIdRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraStatus('ready');
    } catch (err) {
      if (currentRequestId !== requestIdRef.current) return;
      setCameraStatus('error');
      if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
        setCameraError(
          'Camera permission was denied. Please allow camera access in your browser and try again.',
        );
      } else if (err?.name === 'NotFoundError' || err?.name === 'DevicesNotFoundError') {
        setCameraError('No camera was detected on this device.');
      } else {
        setCameraError('Unable to access the camera. Please check your device settings.');
      }
    }
  }, [stopCamera]);

  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, [startCamera, stopCamera]);

  // Attach stream if videoRef mounts after stream resolves
  useEffect(() => {
    if (cameraStatus === 'ready' && videoRef.current && streamRef.current) {
      if (videoRef.current.srcObject !== streamRef.current) {
        videoRef.current.srcObject = streamRef.current;
      }
    }
  }, [cameraStatus]);

  const snapPhoto = useCallback(() => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) return null;

    if (!captureCanvasRef.current) {
      captureCanvasRef.current = document.createElement('canvas');
    }

    const canvas = captureCanvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext('2d');
    ctx.save();
    // Mirror horizontally to match the live selfie preview
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    ctx.restore();

    return canvas.toDataURL('image/jpeg', 0.92);
  }, []);

  // Countdown and sequential capture for 4-photo or 8-photo sessions
  useEffect(() => {
    if (!isCapturing) return undefined;

    if (capturedPhotos.length >= photoCount) {
      const doneTimer = setTimeout(() => {
        stopCamera();
        onCaptureComplete(capturedPhotos.slice(0, photoCount));
      }, 700);
      return () => clearTimeout(doneTimer);
    }

    if (countdown === null) {
      setCountdown(3);
      return undefined;
    }

    if (countdown > 0) {
      const tickTimer = setTimeout(() => {
        setCountdown((c) => c - 1);
      }, 900);
      return () => clearTimeout(tickTimer);
    }

    // countdown === 0: fire shutter once per pose index
    const currentIndex = capturedPhotos.length;
    if (snappedIndexRef.current !== currentIndex) {
      snappedIndexRef.current = currentIndex;
      setFlashKey((k) => k + 1);
      const shot = snapPhoto();

      const settleTimer = setTimeout(() => {
        if (shot) {
          setCapturedPhotos((prev) =>
            prev.length === currentIndex ? [...prev, shot] : prev,
          );
        }
        setCountdown(currentIndex + 1 < photoCount ? 3 : null);
      }, 450);

      return () => clearTimeout(settleTimer);
    }

    return undefined;
  }, [
    isCapturing,
    countdown,
    capturedPhotos,
    photoCount,
    snapPhoto,
    stopCamera,
    onCaptureComplete,
  ]);

  const handleStartSequence = () => {
    if (cameraStatus !== 'ready' || isCapturing) return;
    snappedIndexRef.current = -1;
    setCapturedPhotos([]);
    setCountdown(3);
    setIsCapturing(true);
  };

  const handlePhotoCountChange = (count) => {
    if (isCapturing || count === photoCount) return;
    snappedIndexRef.current = -1;
    setCapturedPhotos([]);
    onChangePhotoCount?.(count);
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-6 sm:px-8 sm:py-10">
      <div className="w-full max-w-5xl">
        {/* Quiet Booth Header */}
        <div className="mb-5 flex items-center justify-between border-b border-[#D6C2A8]/80 pb-3">
          <span className="font-serif text-lg tracking-[0.14em] text-[#252321] uppercase sm:text-xl">
            The Vintage Booth
          </span>
          <span className="font-mono text-xs tracking-[0.18em] text-[#A58B70] uppercase">
            Pose {Math.min(capturedPhotos.length, photoCount)} / {photoCount}
          </span>
        </div>

        {/* Main Booth Viewfinder + Progress Slots */}
        <div className="grid items-start gap-6 lg:grid-cols-12">
          {/* Left / Center: Live Webcam Preview */}
          <div className="lg:col-span-9">
            <div className="rounded-sm border border-[#A58B70]/60 bg-[#E9DFD0]/70 p-3 shadow-[0_22px_50px_-26px_rgba(37,35,33,0.35)] sm:p-4">
              <div className="relative aspect-[4/3] w-full overflow-hidden border border-[#493C32]/60 bg-[#252321]">
                {/* Live Mirrored Webcam Video */}
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className={`h-full w-full scale-x-[-1] object-cover transition-opacity duration-300 ${
                    cameraStatus === 'ready' ? 'opacity-100' : 'opacity-0'
                  }`}
                />

                {/* Viewfinder Corner Focus Marks */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-4 left-4 h-6 w-6 border-t border-l border-[#F4EFE5]/50"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-4 right-4 h-6 w-6 border-t border-r border-[#F4EFE5]/50"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-4 left-4 h-6 w-6 border-b border-l border-[#F4EFE5]/50"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-4 bottom-4 h-6 w-6 border-r border-b border-[#F4EFE5]/50"
                />

                {/* Shutter Flash */}
                {flashKey > 0 && (
                  <div
                    key={flashKey}
                    aria-hidden="true"
                    className="animate-shutter-flash pointer-events-none absolute inset-0 z-20 bg-[#FAF7F1]"
                  />
                )}

                {/* Countdown Overlay */}
                {isCapturing && countdown !== null && (
                  <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#252321]/20">
                    <div className="flex h-24 w-24 items-center justify-center rounded-full border border-[#F4EFE5]/70 bg-[#252321]/65 backdrop-blur-xs sm:h-28 sm:w-28">
                      <span
                        key={`${capturedPhotos.length}-${countdown}`}
                        className="animate-countdown-step font-serif text-5xl font-medium text-[#F4EFE5] sm:text-6xl"
                      >
                        {countdown > 0 ? countdown : '•'}
                      </span>
                    </div>
                    <span className="mt-3 rounded-full bg-[#252321]/70 px-3.5 py-1 font-mono text-[11px] tracking-[0.2em] text-[#E9DFD0] uppercase">
                      {countdown > 0
                        ? `Pose ${capturedPhotos.length + 1} of ${photoCount}`
                        : 'Captured'}
                    </span>
                  </div>
                )}

                {/* Camera Requesting State */}
                {cameraStatus === 'requesting' && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center text-[#F4EFE5]">
                    <Camera className="h-7 w-7 animate-pulse text-[#D6C2A8]" />
                    <p className="mt-3 font-serif text-2xl">
                      Opening Camera Lens...
                    </p>
                    <p className="mt-1.5 text-xs text-[#D6C2A8]">
                      Please allow camera access when prompted by your browser.
                    </p>
                  </div>
                )}

                {/* Camera Error / Denied State */}
                {cameraStatus === 'error' && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center text-[#F4EFE5]">
                    <p className="font-serif text-2xl">Camera Unavailable</p>
                    <p className="mt-2 max-w-sm text-xs leading-relaxed text-[#D6C2A8] sm:text-sm">
                      {cameraError}
                    </p>
                    <button
                      type="button"
                      onClick={startCamera}
                      className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#D6C2A8] bg-[#F4EFE5] px-5 py-2.5 text-xs font-medium tracking-[0.14em] text-[#252321] uppercase transition-colors hover:bg-[#E9DFD0]"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>Try Camera Again</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Simple Booth Action Bar */}
              <div className="mt-4 flex flex-col items-center justify-between gap-3 sm:flex-row">
                {/* 4 Photos / 8 Photos Selector + Status */}
                <div className="flex flex-wrap items-center justify-center gap-3 sm:justify-start">
                  <div
                    role="group"
                    aria-label="Photo count"
                    className="inline-flex rounded-full border border-[#D6C2A8] bg-[#F4EFE5]/80 p-0.5"
                  >
                    {SUPPORTED_PHOTO_COUNTS.map((count) => {
                      const active = photoCount === count;
                      return (
                        <button
                          key={count}
                          type="button"
                          disabled={isCapturing}
                          onClick={() => handlePhotoCountChange(count)}
                          className={`cursor-pointer rounded-full px-3.5 py-1.5 font-mono text-[10px] tracking-[0.14em] uppercase transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                            active
                              ? 'bg-[#493C32] text-[#F4EFE5]'
                              : 'text-[#493C32] hover:bg-[#E9DFD0]'
                          }`}
                        >
                          {count} Photos
                        </button>
                      );
                    })}
                  </div>

                  <p className="font-mono text-[11px] tracking-[0.14em] text-[#493C32]/80 uppercase">
                    {isCapturing
                      ? capturedPhotos.length >= photoCount
                        ? 'Developing your shots...'
                        : `${photoCount} poses · 3s each`
                      : capturedPhotos.length === photoCount
                        ? `${photoCount} photos saved`
                        : cameraStatus === 'ready'
                          ? 'Ready'
                          : 'Waiting for webcam'}
                  </p>
                </div>

                <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row">
                  {!isCapturing && capturedPhotos.length === photoCount && (
                    <button
                      type="button"
                      onClick={() => {
                        stopCamera();
                        onCaptureComplete(capturedPhotos);
                      }}
                      className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-[#493C32] bg-[#F4EFE5] px-6 py-3.5 text-xs font-medium tracking-[0.14em] text-[#493C32] uppercase transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#E9DFD0] active:scale-[0.985]"
                    >
                      <span>Keep Photos</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={cameraStatus !== 'ready' || isCapturing}
                    onClick={handleStartSequence}
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[#252321] bg-[#252321] px-8 py-3.5 text-xs font-medium tracking-[0.18em] text-[#F4EFE5] uppercase shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#493C32] hover:border-[#493C32] active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 sm:w-auto"
                  >
                    <Camera className="h-4 w-4" />
                    <span>
                      {isCapturing
                        ? `Capturing (${capturedPhotos.length}/${photoCount})`
                        : capturedPhotos.length === photoCount
                          ? 'Retake Photos'
                          : 'Take Photos'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Captured Photo Progress Slots */}
          <div className="lg:col-span-3">
            <div className="rounded-sm border border-[#D6C2A8] bg-[#E9DFD0]/55 p-3.5">
              <div className="mb-3 flex items-center justify-between border-b border-[#D6C2A8] pb-2">
                <span className="font-mono text-[10px] tracking-[0.2em] text-[#493C32] uppercase">
                  Captured Frames
                </span>
                <span className="font-mono text-[10px] text-[#A58B70]">
                  {capturedPhotos.length}/{photoCount}
                </span>
              </div>

              <div
                className={`grid gap-2.5 ${
                  photoCount > 4
                    ? 'grid-cols-4 lg:grid-cols-2'
                    : 'grid-cols-4 lg:grid-cols-1'
                }`}
              >
                {Array.from({ length: photoCount }, (_, index) => {
                  const photoSrc = capturedPhotos[index];
                  const isActiveSlot =
                    isCapturing && index === capturedPhotos.length;

                  return (
                    <div
                      key={index}
                      className={`relative aspect-[4/3] overflow-hidden border transition-all duration-300 ${
                        photoSrc
                          ? 'border-[#493C32] bg-[#252321]'
                          : isActiveSlot
                            ? 'border-[#252321] bg-[#D6C2A8]/60'
                            : 'border-[#D6C2A8] bg-[#F4EFE5]/70'
                      }`}
                    >
                      {photoSrc ? (
                        <img
                          src={photoSrc}
                          alt={`Captured pose ${index + 1}`}
                          className="animate-photo-reveal h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center">
                          <span className="font-serif text-lg italic text-[#A58B70]">
                            0{index + 1}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
