import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Capture from '../components/Capture';
import ResultCard from '../components/ResultCard';
import { eyeCheckAPI } from '../utils/api';
import { useAnalysisHistory } from '../hooks/useLocalStorage';

const HomePage = () => {
  const navigate = useNavigate();
  const [analysisResult, setAnalysisResult] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const { addToHistory } = useAnalysisHistory();

  const handleCapture = async (imageData, metadata) => {
    setIsAnalyzing(true);
    try {
      const result = await eyeCheckAPI.analyzeImage(imageData.blob, metadata);
      setAnalysisResult(result);
      addToHistory(result);
    } catch (error) {
      console.error('Analysis failed:', error);
      alert(`Analysis failed: ${error.message}`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleNewCapture = () => {
    setAnalysisResult(null);
  };

  const handleViewDetails = () => {
    navigate('/analysis', { state: { result: analysisResult } });
  };

  return (
    <div className="home-page">
      <div className="hero-section">
        <h2>Welcome to EyeCheck AI</h2>
        <p className="subtitle">
          Get instant screening for common eye conditions using your camera.
        </p>
      </div>

      <div className="main-content">
        {isAnalyzing ? (
          <div className="analyzing-overlay">
            <div className="spinner"></div>
            <p>Analyzing your eyes...</p>
            <p className="analyzing-note">Please keep your device steady</p>
          </div>
        ) : analysisResult ? (
          <div className="result-section">
            <ResultCard result={analysisResult} onNew={handleNewCapture} />
            <div className="result-actions">
              <button onClick={handleViewDetails} className="btn-primary">
                View Detailed Analysis
              </button>
              <button onClick={handleNewCapture} className="btn-secondary">
                New Analysis
              </button>
            </div>
          </div>
        ) : (
          <div className="capture-section">
            <Capture onResult={handleCapture} />
            
            <div className="instructions">
              <h3>How to get the best results:</h3>
              <ol>
                <li>Ensure good, even lighting</li>
                <li>Hold device about 30cm from your face</li>
                <li>Look directly at the camera</li>
                <li>Keep both eyes open and relaxed</li>
                <li>Hold steady while capturing</li>
              </ol>
              
              <div className="tips">
                <h4>💡 Tips:</h4>
                <ul>
                  <li>Natural daylight works best</li>
                  <li>Remove glasses if possible</li>
                  <li>Look at a fixed point during capture</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="info-cards">
        <div className="info-card">
          <div className="card-icon">🔍</div>
          <h3>Quick Screening</h3>
          <p>Get instant assessment for common eye conditions</p>
        </div>
        
        <div className="info-card">
          <div className="card-icon">📊</div>
          <h3>Track Progress</h3>
          <p>Monitor changes in your vision over time</p>
        </div>
        
        <div className="info-card">
          <div className="card-icon">💡</div>
          <h3>Personalized Advice</h3>
          <p>Receive tailored recommendations for eye health</p>
        </div>
        
        <div className="info-card">
          <div className="card-icon">⚠️</div>
          <h3>Important Note</h3>
          <p>This is not a medical diagnosis. Always consult a professional.</p>
        </div>
      </div>
    </div>
  );
};

export default HomePage;