import { createContext, useContext, ReactNode } from 'react';
import { useAudioAnalysis } from '../hooks/useAudioAnalysis';
import { useState } from 'react';
import type { SceneSettings, SceneElementsVisibility } from '../components/r3f/Scene3D';
import type { EffectSettings } from '../components/effects/EffectsManager';
import { defaultEffectSettings } from '../components/effects/EffectsManager';

/**
 * Audio Visualizer Context
 * 
 * Provides centralized state management for the audio visualizer.
 * This eliminates prop drilling and simplifies component interfaces.
 */

// Scene settings presets
const settings: SceneSettings[] = [
  { maxLineDistance: 2.5, particleCount: 170, particleRadius: 6.5, cameraDistance: 200, label: "Default" },
  { maxLineDistance: 5.0, particleCount: 100, particleRadius: 8.0, cameraDistance: 80, label: "State 1" },
  { maxLineDistance: 2.0, particleCount: 200, particleRadius: 5.0, cameraDistance: 50, label: "State 2" }
];

interface AudioVisualizerContextValue {
  // Audio state from useAudioAnalysis
  sourceState: ReturnType<typeof useAudioAnalysis>['sourceState'];
  capabilities: ReturnType<typeof useAudioAnalysis>['capabilities'];
  audioContext: ReturnType<typeof useAudioAnalysis>['audioContext'];
  audioData: ReturnType<typeof useAudioAnalysis>['audioData'];
  
  // Audio controls
  connectAudioFile: (file: File) => Promise<void>;
  connectMicrophone: () => Promise<void>;
  connectBrowserTab: () => Promise<void>;
  connectSystemAudio: () => Promise<void>;
  disconnect: () => void;
  
  // Scene settings
  currentSettings: SceneSettings;
  setCurrentSettings: (settings: SceneSettings) => void;
  cameraState: number;
  setCameraState: (state: number) => void;
  
  // Scene visibility
  sceneVisibility: SceneElementsVisibility;
  setSceneVisibility: (visibility: SceneElementsVisibility) => void;
  
  // Effect settings
  effectSettings: EffectSettings;
  setEffectSettings: (settings: EffectSettings) => void;
  
  // Helper methods
  resetToDefaults: () => void;
}

const AudioVisualizerContext = createContext<AudioVisualizerContextValue | undefined>(undefined);

interface AudioVisualizerProviderProps {
  children: ReactNode;
}

/**
 * Audio Visualizer Provider
 * 
 * Wraps the application and provides all state and controls
 */
export function AudioVisualizerProvider({ children }: AudioVisualizerProviderProps) {
  // Audio analysis hook (handles all audio logic)
  const {
    sourceState,
    capabilities,
    audioContext,
    audioData,
    connectAudioFile,
    connectMicrophone,
    connectBrowserTab,
    connectSystemAudio,
    disconnect
  } = useAudioAnalysis();

  // Scene state
  const [cameraState, setCameraStateValue] = useState(0);
  const [currentSettings, setCurrentSettings] = useState<SceneSettings>(settings[0]);
  const [sceneVisibility, setSceneVisibility] = useState<SceneElementsVisibility>({
    centralSphere: true,
    ringOfDots: true,
    particles: true,
    connectionLines: true
  });
  const [effectSettings, setEffectSettings] = useState<EffectSettings>(defaultEffectSettings);

  // Camera state handler with settings sync
  const setCameraState = (state: number) => {
    if (state === cameraState) return;
    setCameraStateValue(state);
    const selectedSetting = settings[state] || settings[0];
    setCurrentSettings(selectedSetting);
  };

  // Reset all settings to defaults
  const resetToDefaults = () => {
    setEffectSettings(defaultEffectSettings);
    setSceneVisibility({
      centralSphere: true,
      ringOfDots: true,
      particles: true,
      connectionLines: true
    });
    setCameraState(0);
  };

  const value: AudioVisualizerContextValue = {
    // Audio state
    sourceState,
    capabilities,
    audioContext,
    audioData,
    
    // Audio controls
    connectAudioFile,
    connectMicrophone,
    connectBrowserTab,
    connectSystemAudio,
    disconnect,
    
    // Scene settings
    currentSettings,
    setCurrentSettings,
    cameraState,
    setCameraState,
    
    // Scene visibility
    sceneVisibility,
    setSceneVisibility,
    
    // Effect settings
    effectSettings,
    setEffectSettings,
    
    // Helper methods
    resetToDefaults
  };

  return (
    <AudioVisualizerContext.Provider value={value}>
      {children}
    </AudioVisualizerContext.Provider>
  );
}

/**
 * Hook to access audio visualizer context
 * 
 * Usage:
 * ```tsx
 * const { audioData, connectMicrophone, disconnect } = useAudioVisualizer();
 * ```
 * 
 * @throws Error if used outside of AudioVisualizerProvider
 */
export function useAudioVisualizer(): AudioVisualizerContextValue {
  const context = useContext(AudioVisualizerContext);
  
  if (context === undefined) {
    throw new Error('useAudioVisualizer must be used within an AudioVisualizerProvider');
  }
  
  return context;
}

