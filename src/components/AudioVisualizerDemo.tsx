import { useAudioVisualizer } from '../contexts/AudioVisualizerContext';
import { Scene3D } from './r3f/Scene3D';
import { ControlPanel } from './ControlPanel';
import { DebugPanel } from './DebugPanel';
import { AudioDebugOverlay } from './AudioDebugOverlay';
import './AudioVisualizerDemo.css';

const AudioVisualizerDemo = () => {
  // Get all state and controls from context
  const {
    audioData,
    audioContext,
    sourceState,
    currentSettings,
    sceneVisibility,
    effectSettings,
    setEffectSettings
  } = useAudioVisualizer();

  return (
    <div className="visualizer-container">
      {/* R3F Scene with all effects */}
      <Scene3D
        audioData={audioData}
        settings={currentSettings}
        sceneVisibility={sceneVisibility}
        effectSettings={effectSettings}
        onEffectSettingsChange={setEffectSettings}
      />

      {/* Title overlay */}
      <div className="title-overlay">
        <h1>Audio-Reactive Visualization</h1>
        <p>Experience your music through dynamic 3D visuals</p>
      </div>

      {/* Control panel - now gets everything from context */}
      <ControlPanel />

      {/* Debug Panel */}
      <DebugPanel audioContext={audioContext} />
      
      {/* Audio Debug Overlay */}
      <AudioDebugOverlay audioData={audioData} sourceState={sourceState} />
    </div>
  );
};

export default AudioVisualizerDemo;
