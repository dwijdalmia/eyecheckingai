import { useState, useRef, useEffect } from 'react';

export const useCamera = () => {
  const [stream, setStream] = useState(null);
  const [error, setError] = useState(null);
  const [isActive, setIsActive] = useState(false);
  const videoRef = useRef(null);

  const startCamera = async (constraints = {}) => {
    try {
      const defaultConstraints = {
        video: {
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      };

      const mergedConstraints = {
        ...defaultConstraints,
        video: { ...defaultConstraints.video, ...constraints.video }
      };

      const mediaStream = await navigator.mediaDevices.getUserMedia(mergedConstraints);
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        await videoRef.current.play();
      }

      setStream(mediaStream);
      setIsActive(true);
      setError(null);
      
      return mediaStream;

    } catch (err) {
      console.error('Camera error:', err);
      setError(err.message);
      setIsActive(false);
      throw err;
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
      setIsActive(false);
      
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    }
  };

  const capturePhoto = () => {
    if (!videoRef.current || !isActive) {
      throw new Error('Camera is not active');
    }

    const canvas = document.createElement('canvas');
    const video = videoRef.current;
    
    // Set canvas dimensions to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const context = canvas.getContext('2d');
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    // Convert to blob
    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        resolve({
          blob,
          url: canvas.toDataURL('image/jpeg', 0.9),
          width: canvas.width,
          height: canvas.height,
          timestamp: new Date().toISOString()
        });
      }, 'image/jpeg', 0.9);
    });
  };

  const switchCamera = async () => {
    if (!stream) return;

    const currentTrack = stream.getVideoTracks()[0];
    const currentFacingMode = currentTrack.getSettings().facingMode;
    
    const newFacingMode = currentFacingMode === 'user' ? 'environment' : 'user';
    
    stopCamera();
    
    try {
      await startCamera({ video: { facingMode: newFacingMode } });
    } catch (err) {
      setError('Failed to switch camera: ' + err.message);
    }
  };

  const getCameraDevices = async () => {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      return devices.filter(device => device.kind === 'videoinput');
    } catch (err) {
      console.error('Error getting devices:', err);
      return [];
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream]);

  return {
    videoRef,
    stream,
    isActive,
    error,
    startCamera,
    stopCamera,
    capturePhoto,
    switchCamera,
    getCameraDevices
  };
};