import { useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

interface CameraShakeEffectProps {
  audioData: {
    bassLevel: number;
    midLevel: number;
    trebleLevel: number;
    volume: number;
    beatDetected: boolean;
  };
  enabled?: boolean;
  intensity?: number;
  threshold?: number;
  smoothing?: number;
  cameraDistance?: number;
}

export default function CameraShakeEffect({
  audioData,
  enabled = true,
  intensity = 0.5,
  threshold = 0.3,
  smoothing = 0.1,
  cameraDistance
}: CameraShakeEffectProps) {
  const { camera } = useThree();
  const originalPosition = useRef<THREE.Vector3>(new THREE.Vector3());
  const currentShake = useRef<THREE.Vector3>(new THREE.Vector3());
  const targetShake = useRef<THREE.Vector3>(new THREE.Vector3());
  const isInitialized = useRef(false);

  // Store original camera position
  useEffect(() => {
    if (!isInitialized.current) {
      originalPosition.current.copy(camera.position);
      isInitialized.current = true;
    }
  }, [camera]);

  // Keep original position in sync with external camera distance updates
  useEffect(() => {
    if (cameraDistance === undefined) {
      return;
    }

    if (!isInitialized.current) {
      originalPosition.current.copy(camera.position);
      isInitialized.current = true;
    }

    const hasActiveShake =
      enabled && (currentShake.current.lengthSq() > 1e-6 || targetShake.current.lengthSq() > 1e-6);

    const referencePosition = hasActiveShake ? originalPosition.current : camera.position;
    const baseDirection = referencePosition.clone();

    if (baseDirection.lengthSq() === 0) {
      baseDirection.set(0, 0, 1);
    } else {
      baseDirection.normalize();
    }

    const nextBasePosition = baseDirection.multiplyScalar(cameraDistance);

    if (originalPosition.current.distanceToSquared(nextBasePosition) > 1e-6) {
      originalPosition.current.copy(nextBasePosition);

      if (hasActiveShake) {
        camera.position.copy(nextBasePosition).add(currentShake.current);
      } else {
        camera.position.copy(nextBasePosition);
      }
    }
  }, [cameraDistance, camera, enabled]);

  useFrame(() => {
    if (!enabled) {
      const hasActiveShake =
        currentShake.current.lengthSq() > 1e-6 || targetShake.current.lengthSq() > 1e-6;

      if (hasActiveShake) {
        camera.position.copy(originalPosition.current);
      } else if (camera.position.distanceToSquared(originalPosition.current) > 1e-6) {
        originalPosition.current.copy(camera.position);
      }

      currentShake.current.set(0, 0, 0);
      targetShake.current.set(0, 0, 0);
      return;
    }

    // Calculate shake intensity based on audio
    const totalIntensity = (audioData.bassLevel + audioData.midLevel + audioData.trebleLevel) / 3;
    
    if (totalIntensity > threshold || audioData.beatDetected) {
      const shakeAmount = totalIntensity * intensity;
      
      // Different frequencies affect different axes
      targetShake.current.x = (Math.random() - 0.5) * audioData.trebleLevel * shakeAmount;
      targetShake.current.y = (Math.random() - 0.5) * audioData.midLevel * shakeAmount;
      targetShake.current.z = (Math.random() - 0.5) * audioData.bassLevel * shakeAmount * 0.5;
      
      // Beat detection adds extra shake
      if (audioData.beatDetected) {
        targetShake.current.multiplyScalar(2);
      }
    } else {
      // Gradually reduce shake when audio is quiet
      targetShake.current.multiplyScalar(0.9);
    }

    // Smooth interpolation to target shake
    currentShake.current.lerp(targetShake.current, smoothing);
    
    // Apply shake to camera position
    camera.position.copy(originalPosition.current).add(currentShake.current);
  });

  return null;
}
