import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './styles/main.css';
import './styles/components.css';
import './styles/responsive.css';

// Check for required browser features
const checkBrowserSupport = () => {
  const requiredFeatures = {
    'Media Devices API': 'mediaDevices' in navigator,
    'GetUserMedia': 'getUserMedia' in navigator.mediaDevices || 
                   'webkitGetUserMedia' in navigator.mediaDevices ||
                   'mozGetUserMedia' in navigator.mediaDevices,
    'Canvas': 'HTMLCanvasElement' in window,
    'LocalStorage': 'localStorage' in window,
    'JSON': 'JSON' in window
  };

  const missingFeatures = Object.entries(requiredFeatures)
    .filter(([_, supported]) => !supported)
    .map(([name]) => name);

  if (missingFeatures.length > 0) {
    console.warn('Missing browser features:', missingFeatures);
    
    // Show warning for critical features
    if (!requiredFeatures['GetUserMedia']) {
      alert('Your browser does not support camera access. Please use Chrome, Firefox, or Safari.');
    }
  }
};

// Initialize app
const initializeApp = () => {
  checkBrowserSupport();
  
  const container = document.getElementById('root');
  const root = createRoot(container);
  
  root.render(
    <React.StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </React.StrictMode>
  );
};

// Load MediaPipe and TensorFlow dynamically
const loadDependencies = async () => {
  try {
    // You can add dynamic imports here if needed
    initializeApp();
  } catch (error) {
    console.error('Failed to load dependencies:', error);
    initializeApp(); // Still try to initialize
  }
};

// Start the app
loadDependencies();