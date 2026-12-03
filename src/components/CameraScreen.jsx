import { ArrowRight, Camera, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { TOTAL_SHOTS } from '../data/frames';

export default function CameraScreen({ initialPhotos = [], onCaptureComplete }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const captureCanvasRef = useRef(null);

  const [cameraStatus, setCameraStatus] = useState('requesting'); // 'requesting' | 'ready' | 'error'
  const [cameraError, setCameraError] = useState('');
  const [isCapturing, setIsCapturing] = useState(false);
  const [countdown, setCountdown] = useState(null);
  const [flashKey, setFlashKey] = useState(0);
  const [capturedPhotos, setCapturedPhotos] = useState(initialPhotos);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  const startCamera = useCallback(async () => {
    stopCamera();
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

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraStatus('ready');
    } catch (err) {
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
      videoRef.current.srcObject = streamRef.current;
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

  // Countdown and 4-shot capture sequence
  useEffect(() => {
    if (!isCapturing) return undefined;

    if (capturedPhotos.length >= TOTAL_SHOTS) {
      const doneTimer = setTimeout(() => {
        stopCamera();
        onCaptureComplete(capturedPhotos);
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

    // countdown === 0: fire shutter and capture photo
    setFlashKey((k) => k + 1);
    const shot = snapPhoto();

    const settleTimer = setTimeout(() => {
      if (shot) {
        setCapturedPhotos((prev) => [...prev, shot]);
      }
      setCountdown(capturedPhotos.length + 1 < TOTAL_SHOTS ? 3 : null);
    }, 450);

    return () => clearTimeout(settleTimer);
  }, [
    isCapturing,
    countdown,
    capturedPhotos,
    snapPhoto,
    stopCamera,
    onCaptureComplete,
  ]);

  const handleStartSequence = () => {
    if (cameraStatus !== 'ready' || isCapturing) return;
    setCapturedPhotos([]);
    setCountdown(3);
    setIsCapturing(true);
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
            Pose {Math.min(capturedPhotos.length, TOTAL_SHOTS)} / {TOTAL_SHOTS}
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
                    className="animate-shutter-flash pointer-events-none absolute inset-0 z-20 bg-[#F4EFE5]"
                  />
                )}

                {/* Countdown Overlay */}
                {isCapturing && countdown !== null && (
                  <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#252321]/20">
                    <div className="flex h-24 w-24 items-center justify-center rounded-full border border-[#F4EFE5]/70 bg-[#252321]/65 backdrop-blur-xs sm:h-28 sm:w-28">
                      <span className="font-serif text-5xl font-medium text-[#F4EFE5] sm:text-6xl">
                        {countdown > 0 ? countdown : '•'}
                      </span>
                    </div>
                    <span className="mt-3 rounded-full bg-[#252321]/70 px-3.5 py-1 font-mono text-[11px] tracking-[0.2em] text-[#E9DFD0] uppercase">
                      {countdown > 0
                        ? `Pose ${capturedPhotos.length + 1} of ${TOTAL_SHOTS}`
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
                <p className="font-mono text-[11px] tracking-[0.14em] text-[#493C32]/80 uppercase">
                  {isCapturing
                    ? capturedPhotos.length >= TOTAL_SHOTS
                      ? 'Developing your shots...'
                      : '4 poses · 3-second countdown each'
                    : capturedPhotos.length === TOTAL_SHOTS
                      ? '4 photos saved · Keep or retake'
                      : cameraStatus === 'ready'
                        ? 'Ready when you are'
                        : 'Waiting for webcam'}
                </p>

                <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row">
                  {!isCapturing && capturedPhotos.length === TOTAL_SHOTS && (
                    <button
                      type="button"
                      onClick={() => {
                        stopCamera();
                        onCaptureComplete(capturedPhotos);
                      }}
                      className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-[#493C32] bg-[#F4EFE5] px-6 py-3.5 text-xs font-medium tracking-[0.14em] text-[#493C32] uppercase transition-colors hover:bg-[#E9DFD0]"
                    >
                      <span>Keep Photos</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={cameraStatus !== 'ready' || isCapturing}
                    onClick={handleStartSequence}
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[#252321] bg-[#252321] px-8 py-3.5 text-xs font-medium tracking-[0.18em] text-[#F4EFE5] uppercase shadow-sm transition-all hover:bg-[#493C32] hover:border-[#493C32] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                  >
                    <Camera className="h-4 w-4" />
                    <span>
                      {isCapturing
                        ? `Capturing (${capturedPhotos.length}/${TOTAL_SHOTS})`
                        : capturedPhotos.length === TOTAL_SHOTS
                          ? 'Retake Photos'
                          : 'Take Photos'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: 4 Captured Photo Progress Slots */}
          <div className="lg:col-span-3">
            <div className="rounded-sm border border-[#D6C2A8] bg-[#E9DFD0]/55 p-3.5">
              <div className="mb-3 flex items-center justify-between border-b border-[#D6C2A8] pb-2">
                <span className="font-mono text-[10px] tracking-[0.2em] text-[#493C32] uppercase">
                  Captured Frames
                </span>
                <span className="font-mono text-[10px] text-[#A58B70]">
                  {capturedPhotos.length}/{TOTAL_SHOTS}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2.5 lg:grid-cols-1">
                {Array.from({ length: TOTAL_SHOTS }, (_, index) => {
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
                          className="h-full w-full object-cover"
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

