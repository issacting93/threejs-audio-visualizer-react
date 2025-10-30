import { useState } from 'react';
import { ChevronDown, ChevronRight, RotateCcw, Settings } from 'lucide-react';
import { useAudioVisualizer } from '../contexts/AudioVisualizerContext';
import { AudioSourceSelector } from './AudioSourceSelector';
import { StatusIndicator } from './StatusIndicator';
import type { EffectSettings } from './effects/EffectsManager';
import './ControlPanel.css';

export function ControlPanel() {
  // Get all state and controls from context
  const {
    sourceState,
    capabilities,
    audioData,
    audioContext,
    connectAudioFile,
    connectMicrophone,
    connectBrowserTab,
    connectSystemAudio,
    disconnect,
    currentSettings,
    setCurrentSettings,
    sceneVisibility,
    setSceneVisibility,
    effectSettings,
    setEffectSettings,
    cameraState,
    setCameraState,
    resetToDefaults
  } = useAudioVisualizer();

  // Wrapper handlers for audio source selection
  const handleAudioFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      await connectAudioFile(file);
    } catch (error) {
      console.error('Error loading audio file:', error);
    }
  };

  const handleMicrophone = async () => {
    try {
      await connectMicrophone();
    } catch (error) {
      console.error('Error connecting microphone:', error);
    }
  };

  const handleBrowserTab = async () => {
    try {
      await connectBrowserTab();
    } catch (error) {
      console.error('Error connecting browser tab:', error);
    }
  };

  const handleSystemAudio = async () => {
    try {
      await connectSystemAudio();
    } catch (error) {
      console.error('Error connecting system audio:', error);
    }
  };

  // Audio levels for display
  const audioLevels = {
    bass: audioData.bassLevel,
    mid: audioData.midLevel,
    treble: audioData.trebleLevel,
    beatDetected: audioData.beatDetected
  };
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    audio: true,
    scene: true,
    effects: true,
    advanced: false
  });

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  // Use the context's reset function
  const resetAll = resetToDefaults;

  const updateEffectSetting = (category: keyof EffectSettings, key: string, value: any) => {
    setEffectSettings({
      ...effectSettings,
      [category]: {
        ...effectSettings[category],
        [key]: value
      }
    });
  };

  return (
    <div className="control-panel">
      <div className="panel-header">
        <Settings className="panel-icon" />
        <h2>Controls</h2>
        <button onClick={resetAll} className="reset-btn" title="Reset All">
          <RotateCcw size={16} />
        </button>
      </div>

      {/* Enhanced Audio Sources */}
      <Section
        title="Audio Source"
        expanded={expandedSections.audio}
        onToggle={() => toggleSection('audio')}
      >
        {/* Multi-Source Audio Selector */}
        <AudioSourceSelector
          currentSource={sourceState.type}
          status={sourceState.status}
          capabilities={capabilities}
          onSelectMicrophone={handleMicrophone}
          onSelectFile={handleAudioFile}
          onSelectBrowserTab={handleBrowserTab}
          onSelectSystemAudio={handleSystemAudio}
          onDisconnect={disconnect}
        />

        {/* Status Indicator */}
        <StatusIndicator
          sourceType={sourceState.type}
          status={sourceState.status}
          error={sourceState.error}
          volume={sourceState.volume}
          capabilities={capabilities}
          audioContextState={audioContext?.state ?? null}
          sampleRate={audioContext?.sampleRate ?? null}
          hasAudioTrack={Boolean(sourceState.stream && sourceState.stream.getAudioTracks && sourceState.stream.getAudioTracks().length > 0)}
        />

        {/* Audio Levels */}
        <div className="audio-levels">
          <LevelMeter label="Bass" level={audioLevels.bass} color="#DA4167" />
          <LevelMeter label="Mid" level={audioLevels.mid} color="#6324F8" />
          <LevelMeter label="Treble" level={audioLevels.treble} color="#00D9FF" />
          {audioLevels.beatDetected && (
            <div className="beat-indicator">🎵 BEAT</div>
          )}
        </div>
      </Section>

      {/* Scene Configuration */}
      <Section
        title="Scene Configuration"
        expanded={expandedSections.scene}
        onToggle={() => toggleSection('scene')}
      >
        {/* Camera Presets */}
        <div className="control-subsection">
          <label className="control-label">Camera Distance</label>
          <div className="button-row">
            <button
              className={`preset-btn ${cameraState === 0 ? 'active' : ''}`}
                onClick={() => setCameraState(0)}
            >
              Far (200u)
            </button>
            <button
              className={`preset-btn ${cameraState === 1 ? 'active' : ''}`}
                onClick={() => setCameraState(1)}
            >
              Mid (80u)
            </button>
            <button
              className={`preset-btn ${cameraState === 2 ? 'active' : ''}`}
                onClick={() => setCameraState(2)}
            >
              Close (50u)
            </button>
          </div>
        </div>

        {/* Scene Parameters */}
        <div className="control-subsection">
          <Slider
            label="Particle Count"
            value={currentSettings.particleCount}
            min={10}
            max={500}
            step={10}
            onChange={(value) => setCurrentSettings({ ...currentSettings, particleCount: value })}
          />
          <Slider
            label="Particle Radius"
            value={currentSettings.particleRadius}
            min={3}
            max={15}
            step={0.5}
            onChange={(value) => setCurrentSettings({ ...currentSettings, particleRadius: value })}
          />
          <Slider
            label="Connection Distance"
            value={currentSettings.maxLineDistance}
            min={0.5}
            max={8}
            step={0.5}
            onChange={(value) => setCurrentSettings({ ...currentSettings, maxLineDistance: value })}
          />
        </div>

        {/* Scene Elements Visibility */}
        <div className="control-subsection">
          <label className="control-label">Visible Elements</label>
          <Toggle
            label="Central Sphere"
            checked={sceneVisibility.centralSphere}
            onChange={(checked) => setSceneVisibility({ ...sceneVisibility, centralSphere: checked })}
          />
          <Toggle
            label="Ring of Dots"
            checked={sceneVisibility.ringOfDots}
            onChange={(checked) => setSceneVisibility({ ...sceneVisibility, ringOfDots: checked })}
          />
          <Toggle
            label="Particles"
            checked={sceneVisibility.particles}
            onChange={(checked) => setSceneVisibility({ ...sceneVisibility, particles: checked })}
          />
          <Toggle
            label="Connection Lines"
            checked={sceneVisibility.connectionLines}
            onChange={(checked) => setSceneVisibility({ ...sceneVisibility, connectionLines: checked })}
          />
        </div>
      </Section>

      {/* Audio Effects */}
      <Section
        title="Audio-Reactive Effects"
        expanded={expandedSections.effects}
        onToggle={() => toggleSection('effects')}
      >
        {/* Particle Scale Effect */}
        <EffectControl
          title="Particle Scale"
          description="Bass-driven particle system scaling"
          enabled={effectSettings.particleScale.enabled}
          onToggle={(enabled) => updateEffectSetting('particleScale', 'enabled', enabled)}
        >
          <Slider
            label="Intensity"
            value={effectSettings.particleScale.intensity}
            min={0}
            max={1}
            step={0.1}
            onChange={(value) => updateEffectSetting('particleScale', 'intensity', value)}
          />
          <Slider
            label="Smoothing"
            value={effectSettings.particleScale.smoothing}
            min={0.01}
            max={0.5}
            step={0.01}
            onChange={(value) => updateEffectSetting('particleScale', 'smoothing', value)}
          />
        </EffectControl>

        {/* Particle Rotation Effect */}
        <EffectControl
          title="Particle Rotation"
          description="Audio-reactive particle rotation"
          enabled={effectSettings.particleRotation.enabled}
          onToggle={(enabled) => updateEffectSetting('particleRotation', 'enabled', enabled)}
        >
          <Slider
            label="Y-Axis"
            value={effectSettings.particleRotation.yAxisIntensity}
            min={0}
            max={0.05}
            step={0.001}
            onChange={(value) => updateEffectSetting('particleRotation', 'yAxisIntensity', value)}
          />
          <Slider
            label="Z-Axis"
            value={effectSettings.particleRotation.zAxisIntensity}
            min={0}
            max={0.02}
            step={0.001}
            onChange={(value) => updateEffectSetting('particleRotation', 'zAxisIntensity', value)}
          />
        </EffectControl>

        {/* Particle Movement Effect */}
        <EffectControl
          title="Particle Movement"
          description="Individual particle oscillation (⚠️ performance intensive)"
          enabled={effectSettings.particleMovement.enabled}
          onToggle={(enabled) => updateEffectSetting('particleMovement', 'enabled', enabled)}
        >
          <Slider
            label="Intensity"
            value={effectSettings.particleMovement.intensity}
            min={0}
            max={0.5}
            step={0.01}
            onChange={(value) => updateEffectSetting('particleMovement', 'intensity', value)}
          />
          <Slider
            label="Frequency"
            value={effectSettings.particleMovement.frequency}
            min={0.1}
            max={3}
            step={0.1}
            onChange={(value) => updateEffectSetting('particleMovement', 'frequency', value)}
          />
        </EffectControl>

        {/* Camera Shake Effect */}
        <EffectControl
          title="Camera Shake"
          description="High-frequency camera shake"
          enabled={effectSettings.cameraShake.enabled}
          onToggle={(enabled) => updateEffectSetting('cameraShake', 'enabled', enabled)}
        >
          <Slider
            label="Intensity"
            value={effectSettings.cameraShake.intensity}
            min={0}
            max={2}
            step={0.1}
            onChange={(value) => updateEffectSetting('cameraShake', 'intensity', value)}
          />
          <Slider
            label="Threshold"
            value={effectSettings.cameraShake.threshold}
            min={0}
            max={1}
            step={0.05}
            onChange={(value) => updateEffectSetting('cameraShake', 'threshold', value)}
          />
        </EffectControl>

        {/* Particle Connections Effect */}
        <EffectControl
          title="Particle Connections"
          description="Lines between nearby particles (⚠️ performance intensive)"
          enabled={effectSettings.particleConnections.enabled}
          onToggle={(enabled) => updateEffectSetting('particleConnections', 'enabled', enabled)}
        >
          <Slider
            label="Max Distance"
            value={effectSettings.particleConnections.maxDistance}
            min={1}
            max={5}
            step={0.1}
            onChange={(value) => updateEffectSetting('particleConnections', 'maxDistance', value)}
          />
          <Slider
            label="Max Connections"
            value={effectSettings.particleConnections.maxConnections}
            min={10}
            max={500}
            step={10}
            onChange={(value) => updateEffectSetting('particleConnections', 'maxConnections', value)}
          />
          <Slider
            label="Opacity"
            value={effectSettings.particleConnections.opacity}
            min={0.1}
            max={1}
            step={0.1}
            onChange={(value) => updateEffectSetting('particleConnections', 'opacity', value)}
          />
        </EffectControl>
      </Section>
    </div>
  );
}

// Helper Components

function Section({
  title,
  expanded,
  onToggle,
  children
}: {
  title: string;
  expanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="panel-section">
      <button className="section-header" onClick={onToggle}>
        {expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
        <span>{title}</span>
      </button>
      {expanded && <div className="section-content">{children}</div>}
    </div>
  );
}

function EffectControl({
  title,
  description,
  enabled,
  onToggle,
  children
}: {
  title: string;
  description: string;
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
  children: React.ReactNode;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className={`effect-control ${enabled ? 'enabled' : 'disabled'}`}>
      <div className="effect-header">
        <Toggle label={title} checked={enabled} onChange={onToggle} />
        <button
          className="expand-btn"
          onClick={() => setExpanded(!expanded)}
          disabled={!enabled}
        >
          {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        </button>
      </div>
      <p className="effect-description">{description}</p>
      {expanded && enabled && <div className="effect-controls">{children}</div>}
    </div>
  );
}

function Toggle({
  label,
  checked,
  onChange
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="toggle">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="toggle-label">{label}</span>
    </label>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="slider-control">
      <div className="slider-header">
        <label>{label}</label>
        <span className="slider-value">{value.toFixed(step < 1 ? 2 : 0)}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="slider"
      />
    </div>
  );
}

function LevelMeter({
  label,
  level,
  color
}: {
  label: string;
  level: number;
  color: string;
}) {
  return (
    <div className="level-meter">
      <span className="level-label">{label}</span>
      <div className="level-bar">
        <div
          className="level-fill"
          style={{
            width: `${level * 100}%`,
            background: color
          }}
        />
      </div>
      <span className="level-value">{Math.round(level * 100)}%</span>
    </div>
  );
}
