import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Capture from './components/Capture';
import ResultCard from './components/ResultCard';
import AdvancedAnalysis from './components/AdvancedAnalysis';
import ProgressTracker from './components/ProgressTracker';
import './styles.css';

export default function App() {
    const [result, setResult] = useState(null);
    const [history, setHistory] = useState([]);

    useEffect(() => {
        // Load history from localStorage
        const storedHistory = localStorage.getItem('eyecheck_history');
        if (storedHistory) {
            setHistory(JSON.parse(storedHistory));
        }
    }, []);

    const handleResult = (newResult) => {
        setResult(newResult);
        
        // Add to history
        const updatedHistory = [
            ...history,
            {
                ...newResult,
                date: new Date().toISOString(),
                id: Date.now()
            }
        ].slice(-10); // Keep last 10 entries
        
        setHistory(updatedHistory);
        localStorage.setItem('eyecheck_history', JSON.stringify(updatedHistory));
    };

    return (
        <Router>
            <div className="app">
                <header>
                    <h1>EyeCheck AI — Advanced Vision Analysis</h1>
                    <p>Comprehensive eye defect detection with AI-powered analysis</p>
                    
                    <nav className="main-nav">
                        <Link to="/">Home</Link>
                        <Link to="/analysis">Advanced Analysis</Link>
                        <Link to="/progress">Progress Tracking</Link>
                        <Link to="/guide">Remedy Guide</Link>
                    </nav>
                </header>
                
                <main>
                    <Routes>
                        <Route path="/" element={
                            !result ? (
                                <Capture onResult={handleResult} />
                            ) : (
                                <div className="result-container">
                                    <ResultCard result={result} onNew={() => setResult(null)} />
                                    <Link to="/analysis" className="advanced-link">
                                        View Detailed Analysis & Remedies →
                                    </Link>
                                </div>
                            )
                        } />
                        
                        <Route path="/analysis" element={
                            result ? (
                                <AdvancedAnalysis result={result} />
                            ) : (
                                <div className="no-result">
                                    <p>No analysis available. Please capture an image first.</p>
                                    <Link to="/">Go to Capture</Link>
                                </div>
                            )
                        } />
                        
                        <Route path="/progress" element={
                            <ProgressTracker history={history} />
                        } />
                        
                        <Route path="/guide" element={
                            <div className="guide-container">
                                <h2>Eye Health Guide</h2>
                                {/* Add remedy guide content */}
                            </div>
                        } />
                    </Routes>
                </main>
                
                <footer>
                    <p>⚠️ For screening purposes only. Consult an ophthalmologist for medical diagnosis.</p>
                    <p className="version">Version 2.0 • AI-Powered Eye Analysis</p>
                </footer>
            </div>
        </Router>
    );
}