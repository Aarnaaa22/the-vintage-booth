import { useEffect, useState } from 'react';
import FinalPreview from './components/FinalPreview';
import Footer from './components/Footer';
import FrameSelection from './components/FrameSelection';
import Header from './components/Header';
import Hero from './components/Hero';
import PhotoBooth from './components/PhotoBooth';
import { FRAME_DESIGNS } from './data/frames';

export default function App() {
  const [photoCount, setPhotoCount] = useState(4);
  const [colorMode, setColorMode] = useState('color');
  const [selectedFrame, setSelectedFrame] = useState(FRAME_DESIGNS[0]);

  // Booth capture sequence state (Stage 1 visual timer simulation)
  const [sessionState, setSessionState] = useState('idle'); // 'idle' | 'capturing' | 'complete'
  const [countdown, setCountdown] = useState(3);
  const [capturedFrames, setCapturedFrames] = useState(0);
  const [flashKey, setFlashKey] = useState(0);

  useEffect(() => {
    if (sessionState !== 'capturing') return undefined;

    if (countdown > 0) {
      const timer = setTimeout(() => {
        if (countdown === 1) {
          setFlashKey((k) => k + 1);
        }
        setCountdown((c) => c - 1);
      }, 850);
      return () => clearTimeout(timer);
    }

    // Brief pause on shutter click before advancing to next frame
    const nextTimer = setTimeout(() => {
      const nextCount = capturedFrames + 1;
      setCapturedFrames(nextCount);
      if (nextCount >= photoCount) {
        setSessionState('complete');
      } else {
        setCountdown(3);
      }
    }, 450);

    return () => clearTimeout(nextTimer);
  }, [sessionState, countdown, capturedFrames, photoCount]);

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleChangePhotoCount = (count) => {
    setPhotoCount(count);
    setSessionState('idle');
    setCapturedFrames(0);
    setCountdown(3);
  };

  const handleStartSession = () => {
    setCapturedFrames(0);
    setCountdown(3);
    setSessionState('capturing');
  };

  const handleResetSession = () => {
    setSessionState('idle');
    setCapturedFrames(0);
    setCountdown(3);
  };

  const handleRetake = () => {
    handleResetSession();
    scrollToSection('booth');
  };

  return (
    <div className="paper-vignette relative min-h-screen bg-[#F4EFE5] text-[#252321]">
      {/* Subtle full-page film grain texture */}
      <div aria-hidden="true" className="film-grain" />

      <Header onStartBooth={() => scrollToSection('booth')} />

      <main>
        <Hero onStartBooth={() => scrollToSection('booth')} />

        <PhotoBooth
          photoCount={photoCount}
          onChangePhotoCount={handleChangePhotoCount}
          colorMode={colorMode}
          onChangeColorMode={setColorMode}
          selectedFrame={selectedFrame}
          onSelectFrame={setSelectedFrame}
          sessionState={sessionState}
          countdown={countdown}
          capturedFrames={capturedFrames}
          flashKey={flashKey}
          onStartSession={handleStartSession}
          onResetSession={handleResetSession}
          onJumpToPreview={() => scrollToSection('preview')}
        />

        <FrameSelection
          selectedFrame={selectedFrame}
          onSelectFrame={setSelectedFrame}
          colorMode={colorMode}
        />

        <FinalPreview
          selectedFrame={selectedFrame}
          photoCount={photoCount}
          colorMode={colorMode}
          capturedFrames={capturedFrames}
          onRetake={handleRetake}
        />
      </main>

      <Footer />
    </div>
  );
}

