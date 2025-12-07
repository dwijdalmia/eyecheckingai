import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import AdvancedAnalysis from '../components/AdvancedAnalysis';
import FeedbackForm from '../components/FeedbackForm';

const AnalysisPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const analysisResult = location.state?.result;

  if (!analysisResult) {
    return (
      <div className="no-analysis">
        <h2>No Analysis Data</h2>
        <p>Please complete an eye analysis first.</p>
        <button onClick={() => navigate('/')} className="btn-primary">
          Go to Home
        </button>
      </div>
    );
  }

  return (
    <div className="analysis-page">
      <div className="page-header">
        <h2>Detailed Analysis</h2>
        <p>Comprehensive breakdown of your eye screening results</p>
      </div>

      <div className="analysis-grid">
        <div className="main-analysis">
          <AdvancedAnalysis result={analysisResult} />
        </div>

        <div className="sidebar">
          <div className="sidebar-card">
            <h3>Analysis Summary</h3>
            <div className="summary-item">
              <span className="label">Confidence:</span>
              <span className={`value confidence-${analysisResult.confidence > 0.7 ? 'high' : analysisResult.confidence > 0.5 ? 'medium' : 'low'}`}>
                {Math.round(analysisResult.confidence * 100)}%
              </span>
            </div>
            
            <div className="summary-item">
              <span className="label">Defects Found:</span>
              <span className="value">
                {analysisResult.defects?.length || 0}
              </span>
            </div>
            
            <div className="summary-item">
              <span className="label">Analysis Time:</span>
              <span className="value">
                {new Date(analysisResult.timestamp).toLocaleTimeString()}
              </span>
            </div>
          </div>

          <div className="sidebar-card">
            <h3>Quick Actions</h3>
            <button 
              onClick={() => window.print()} 
              className="btn-secondary full-width"
            >
              📄 Print Report
            </button>
            <button 
              onClick={() => {
                const dataStr = JSON.stringify(analysisResult, null, 2);
                const dataBlob = new Blob([dataStr], { type: 'application/json' });
                const url = URL.createObjectURL(dataBlob);
                const link = document.createElement('a');
                link.href = url;
                link.download = `eyecheck_analysis_${new Date().toISOString().split('T')[0]}.json`;
                link.click();
              }}
              className="btn-secondary full-width"
            >
              💾 Export Data
            </button>
            <button 
              onClick={() => navigate('/history')}
              className="btn-secondary full-width"
            >
              📊 View History
            </button>
          </div>

          <div className="sidebar-card">
            <h3>Need Help?</h3>
            <p>If you have concerns about your results:</p>
            <ul className="help-list">
              <li>📞 Contact an ophthalmologist</li>
              <li>📅 Schedule a comprehensive eye exam</li>
              <li>📚 Learn more about eye health</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="feedback-section">
        <FeedbackForm 
          analysisId={analysisResult.id || `analysis_${Date.now()}`}
          initialResult={analysisResult}
        />
      </div>
    </div>
  );
};

export default AnalysisPage;