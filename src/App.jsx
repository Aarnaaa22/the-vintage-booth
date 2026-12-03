import { useState } from 'react';
import CameraScreen from './components/CameraScreen';
import CurtainEntrance from './components/CurtainEntrance';
import FilmAndFrameScreen from './components/FilmAndFrameScreen';
import FinalStripScreen from './components/FinalStripScreen';
import { FILM_STYLES, FRAME_DESIGNS } from './data/frames';

export default function App() {
  // Exact 4-screen flow: 'entrance' -> 'camera' -> 'customize' -> 'result'
  const [stage, setStage] = useState('entrance');
  const [capturedPhotos, setCapturedPhotos] = useState([]);
  const [selectedFilm, setSelectedFilm] = useState(FILM_STYLES[0]);
  const [selectedFrame, setSelectedFrame] = useState(FRAME_DESIGNS[0]);

  const handleCurtainsEntered = () => {
    setStage('camera');
  };

  const handleCaptureComplete = (photos) => {
    setCapturedPhotos(photos);
    setStage('customize');
  };

  const handleRetake = () => {
    setCapturedPhotos([]);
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
          initialPhotos={capturedPhotos}
          onCaptureComplete={handleCaptureComplete}
        />
      )}

      {stage === 'customize' && (
        <FilmAndFrameScreen
          photos={capturedPhotos}
          selectedFilm={selectedFilm}
          onSelectFilm={setSelectedFilm}
          selectedFrame={selectedFrame}
          onSelectFrame={setSelectedFrame}
          onConfirm={() => setStage('result')}
          onBack={() => setStage('camera')}
        />
      )}

      {stage === 'result' && (
        <FinalStripScreen
          photos={capturedPhotos}
          selectedFrame={selectedFrame}
          selectedFilm={selectedFilm}
          onRetake={handleRetake}
          onBackToFrames={() => setStage('customize')}
        />
      )}
    </div>
  );
}
