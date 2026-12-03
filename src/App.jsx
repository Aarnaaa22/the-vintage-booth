import { useState } from 'react';
import CameraScreen from './components/CameraScreen';
import CurtainEntrance from './components/CurtainEntrance';
import FilmAndFrameScreen from './components/FilmAndFrameScreen';
import FinalStripScreen from './components/FinalStripScreen';
import { FILM_STYLES, FRAME_DESIGNS, TOTAL_SHOTS } from './data/frames';

export default function App() {
  // Exact 4-screen flow: 'entrance' -> 'camera' -> 'customize' -> 'result'
  const [stage, setStage] = useState('entrance');
  const [photoCount, setPhotoCount] = useState(TOTAL_SHOTS);
  const [capturedPhotos, setCapturedPhotos] = useState([]);
  const [selectedFilm, setSelectedFilm] = useState(FILM_STYLES[0]);
  const [selectedFrame, setSelectedFrame] = useState(FRAME_DESIGNS[0]);
  const [sessionKey, setSessionKey] = useState(0);

  const handleCurtainsEntered = () => {
    setStage('camera');
  };

  const handleCaptureComplete = (photos) => {
    if (!Array.isArray(photos) || photos.length === 0) return;
    setCapturedPhotos(photos);
    setStage('customize');
  };

  const handleConfirmSelection = () => {
    if (capturedPhotos.length === 0) {
      setStage('camera');
      return;
    }
    setStage('result');
  };

  const handleRetake = () => {
    setCapturedPhotos([]);
    setSessionKey((k) => k + 1);
    setStage('camera');
  };

  return (
    <div className="paper-vignette relative min-h-screen bg-[#F4EFE5] text-[#252321]">
      {/* Subtle analog film grain texture */}
      <div aria-hidden="true" className="film-grain" />

      {stage === 'entrance' && (
        <CurtainEntrance onEntered={handleCurtainsEntered} />
      )}

      {stage === 'camera' && (
        <CameraScreen
          key={sessionKey}
          photoCount={photoCount}
          onChangePhotoCount={setPhotoCount}
          initialPhotos={capturedPhotos}
          onCaptureComplete={handleCaptureComplete}
        />
      )}

      {stage === 'customize' && capturedPhotos.length > 0 && (
        <FilmAndFrameScreen
          photos={capturedPhotos}
          selectedFilm={selectedFilm}
          onSelectFilm={setSelectedFilm}
          selectedFrame={selectedFrame}
          onSelectFrame={setSelectedFrame}
          onConfirm={handleConfirmSelection}
          onBack={() => setStage('camera')}
        />
      )}

      {stage === 'result' && capturedPhotos.length > 0 && (
        <FinalStripScreen
          photos={capturedPhotos}
          selectedFrame={selectedFrame}
          selectedFilm={selectedFilm}
          onRetake={handleRetake}
        />
      )}
    </div>
  );
}
