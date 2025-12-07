import React, { useState, useEffect } from 'react';
import { Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend
} from 'chart.js';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend
);

export default function AdvancedAnalysis({ result }) {
    const [remedies, setRemedies] = useState([]);
    const [progressData, setProgressData] = useState(null);

    useEffect(() => {
        // Fetch remedies based on detected defects
        fetchRemedies(result.defects);
        
        // Load historical data for progress tracking
        const storedData = localStorage.getItem('eyecheck_history');
        if (storedData) {
            setProgressData(JSON.parse(storedData));
        }
    }, [result]);

    const fetchRemedies = async (defects) => {
        const remediesData = {
            myopia: {
                title: "Myopia (Nearsightedness)",
                immediate: [
                    "Get prescription glasses with concave lenses",
                    "Use appropriate contact lenses if preferred",
                    "Ensure proper lighting when reading"
                ],
                lifestyle: [
                    "Practice 20-20-20 rule: Every 20 minutes, look at something 20 feet away for 20 seconds",
                    "Increase outdoor activities (at least 2 hours daily)",
                    "Maintain proper reading distance (16-18 inches)",
                    "Ensure adequate vitamin A and lutein in diet"
                ],
                exercises: [
                    "Pencil push-ups: Focus on pencil tip moving toward nose",
                    "Figure-eight eye tracking",
                    "Near-far focusing: Alternate focus between near and far objects"
                ],
                medical: [
                    "Regular eye checkups every 6-12 months",
                    "Consider orthokeratology (overnight lenses)",
                    "LASIK evaluation if stable prescription"
                ]
            },
            astigmatism: {
                title: "Astigmatism",
                immediate: [
                    "Cylindrical lens prescription",
                    "Toric contact lenses",
                    "Proper axis alignment in glasses"
                ],
                lifestyle: [
                    "Avoid squinting",
                    "Use adequate lighting",
                    "Take frequent breaks during screen time"
                ],
                remedies: [
                    "Regular eye massages",
                    "Warm compresses",
                    "Proper sleep position"
                ]
            },
            dry_eyes: {
                title: "Dry Eye Syndrome",
                immediate: [
                    "Artificial tears (preservative-free recommended)",
                    "Warm compress for 10 minutes, 2x daily",
                    "Lid hygiene with baby shampoo"
                ],
                lifestyle: [
                    "Use humidifier (maintain 40-60% humidity)",
                    "Omega-3 supplements (1000-2000mg daily)",
                    "Blink consciously during screen use",
                    "Stay hydrated (2-3 liters water daily)"
                ],
                environmental: [
                    "Reduce screen brightness",
                    "Avoid direct air conditioning flow",
                    "Wear wraparound sunglasses outdoors"
                ]
            },
            cataract_early: {
                title: "Early Cataract Signs",
                immediate: [
                    "Comprehensive eye examination",
                    "UV-protection sunglasses (100% UV blocking)",
                    "Increase antioxidant intake"
                ],
                prevention: [
                    "Quit smoking if applicable",
                    "Manage blood sugar if diabetic",
                    "Wear hat with brim outdoors",
                    "Increase lutein and zeaxanthin foods (leafy greens)"
                ],
                monitoring: [
                    "Annual eye checkups",
                    "Monitor vision changes",
                    "Consider cataract surgery when vision affects daily activities"
                ]
            }
        };

        const detectedRemedies = defects.map(defect => remediesData[defect] || {
            title: defect,
            immediate: ["Consult with ophthalmologist"],
            lifestyle: ["Maintain regular eye checkups"]
        });

        setRemedies(detectedRemedies);
    };

    const generateProgressChart = () => {
        if (!progressData) return null;

        const chartData = {
            labels: progressData.map(item => new Date(item.date).toLocaleDateString()),
            datasets: [
                {
                    label: 'Spherical Equivalent (D)',
                    data: progressData.map(item => item.se),
                    borderColor: 'rgb(75, 192, 192)',
                    tension: 0.1
                },
                {
                    label: 'Confidence',
                    data: progressData.map(item => item.confidence),
                    borderColor: 'rgb(255, 99, 132)',
                    tension: 0.1
                }
            ]
        };

        const options = {
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: 'Vision Progress Over Time'
                }
            },
            scales: {
                y: {
                    beginAtZero: false
                }
            }
        };

        return <Line data={chartData} options={options} />;
    };

    return (
        <div className="advanced-analysis">
            <h2>Detailed Analysis & Remedies</h2>
            
            <div className="defects-section">
                <h3>Detected Conditions</h3>
                <div className="defects-grid">
                    {result.defects?.map((defect, index) => (
                        <div key={index} className="defect-card">
                            <h4>{defect.name}</h4>
                            <p>Severity: <span className={`severity-${defect.severity}`}>
                                {defect.severity}
                            </span></p>
                            <p>Confidence: {(defect.confidence * 100).toFixed(1)}%</p>
                        </div>
                    ))}
                </div>
            </div>

            <div className="remedies-section">
                <h3>Recommended Remedies</h3>
                {remedies.map((remedy, index) => (
                    <div key={index} className="remedy-card">
                        <h4>{remedy.title}</h4>
                        
                        <div className="remedy-category">
                            <h5>Immediate Actions</h5>
                            <ul>
                                {remedy.immediate?.map((action, i) => (
                                    <li key={i}>{action}</li>
                                ))}
                            </ul>
                        </div>

                        <div className="remedy-category">
                            <h5>Lifestyle Changes</h5>
                            <ul>
                                {remedy.lifestyle?.map((change, i) => (
                                    <li key={i}>{change}</li>
                                ))}
                            </ul>
                        </div>

                        {remedy.exercises && (
                            <div className="remedy-category">
                                <h5>Eye Exercises</h5>
                                <ul>
                                    {remedy.exercises.map((exercise, i) => (
                                        <li key={i}>{exercise}</li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {remedy.medical && (
                            <div className="remedy-category">
                                <h5>Medical Recommendations</h5>
                                <ul>
                                    {remedy.medical.map((rec, i) => (
                                        <li key={i}>{rec}</li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            <div className="glasses-recommendation">
                <h3>Glasses Prescription</h3>
                <div className="prescription-card">
                    <div className="prescription-item">
                        <strong>Right Eye (OD):</strong>
                        <p>SPH: {result.od_sph?.toFixed(2)} D</p>
                        <p>CYL: {result.od_cyl?.toFixed(2)} D</p>
                        <p>Axis: {result.od_axis}°</p>
                    </div>
                    <div className="prescription-item">
                        <strong>Left Eye (OS):</strong>
                        <p>SPH: {result.os_sph?.toFixed(2)} D</p>
                        <p>CYL: {result.os_cyl?.toFixed(2)} D</p>
                        <p>Axis: {result.os_axis}°</p>
                    </div>
                    <div className="lens-recommendations">
                        <h4>Recommended Lens Type:</h4>
                        <ul>
                            <li>High-index lenses (for higher prescriptions)</li>
                            <li>Anti-reflective coating</li>
                            <li>Blue light filter (if screen time  4 hours/day)</li>
                            <li>Photochromatic lenses (if frequently outdoors)</li>
                        </ul>
                    </div>
                </div>
            </div>

            <div className="progress-section">
                <h3>Progress Tracking</h3>
                {progressData ? (
                    generateProgressChart()
                ) : (
                    <p>No historical data available. Future scans will be tracked here.</p>
                )}
                
                <div className="progress-actions">
                    <button onClick={() => localStorage.setItem('eyecheck_history', JSON.stringify([]))}>
                        Clear History
                    </button>
                    <button onClick={() => {
                        const dataStr = JSON.stringify(progressData || [], null, 2);
                        const dataBlob = new Blob([dataStr], {type: 'application/json'});
                        const url = URL.createObjectURL(dataBlob);
                        const link = document.createElement('a');
                        link.href = url;
                        link.download = 'eyecheck_progress.json';
                        link.click();
                    }}>
                        Export Progress Data
                    </button>
                </div>
            </div>

            <div className="medical-disclaimer">
                <p><strong>Important:</strong> This is a screening tool only. Always consult with a qualified 
                ophthalmologist for proper diagnosis and treatment.</p>
            </div>
        </div>
    );
}