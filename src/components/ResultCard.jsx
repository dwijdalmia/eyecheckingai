import React from 'react'


export default function ResultCard({ result, onNew }){
    return (
        <div className="resultCard">
            <h2>Screening result</h2>
            <p><strong>Spherical equivalent (SE):</strong> {result.se.toFixed(2)} D ± {result.confidence.toFixed(2)} D</p>
            {result.cyl !== null && <p><strong>Cylinder:</strong> {result.cyl.toFixed(2)} D @ {result.axis}°</p>}
            <p><strong>Interpretation:</strong> {result.interpretation}</p>
            <div className="actions">
                <button onClick={onNew}>New Capture</button>
                <a href={`data:application/json,${encodeURIComponent(JSON.stringify(result,null,2))}`} download="eyecheck_result.json">Download Report</a>
            </div>
        </div>
    )
}