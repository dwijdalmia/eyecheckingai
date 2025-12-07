import React, { useRef, useState } from 'react'


export default function Capture({ onResult }){
    const videoRef = useRef(null)
    const canvasRef = useRef(null)
    const [streaming, setStreaming] = useState(false)
    const [loading, setLoading] = useState(false)


    async function startCamera(){
    try{
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio:false })
    videoRef.current.srcObject = stream
    await videoRef.current.play()
    setStreaming(true)
    }catch(e){
    alert('Camera access denied or not available')
    }
    }

    function stopCamera(){
        const stream = videoRef.current?.srcObject
        if(stream){
            stream.getTracks().forEach(t=>t.stop())
            videoRef.current.srcObject = null
        }
        setStreaming(false)
    }


    async function captureAndSend(){
        setLoading(true)
        const video = videoRef.current
        const canvas = canvasRef.current
        canvas.width = video.videoWidth
        canvas.height = video.videoHeight
        const ctx = canvas.getContext('2d')
        ctx.drawImage(video, 0, 0)
        const blob = await new Promise(res => canvas.toBlob(res, 'image/jpeg', 0.9))
        // send to backend
        const form = new FormData()
        form.append('image', blob, 'capture.jpg')
        form.append('metadata', JSON.stringify({ age: 30, eye: 'OD' }))
        try{
            const resp = await fetch('http://localhost:8000/analyze', { method:'POST', body: form })
            const data = await resp.json()
            onResult(data)
        }catch(e){
            alert('Error contacting backend: '+e.message)
        }
        setLoading(false)
    }

    return (
        <div className="capture">
            <div className="videoBox">
                <video ref={videoRef} playsInline muted />
                <canvas ref={canvasRef} style={{ display:'none' }} />
            </div>
            <div className="controls">
                {!streaming ? (
                    <button onClick={startCamera}>Start Camera</button>
                ) : (
                <>
                    <button onClick={captureAndSend} disabled={loading}>{loading ? 'Analyzing...' : 'Capture & Analyze'}</button>
                    <button onClick={stopCamera}>Stop Camera</button>
                </>
                )}
                </div>
                <div className="tips">
                    <strong>Tips:</strong>
                    <ul>
                        <li>Hold the device steady.</li>
                        <li>Use even daylight or allow flash when prompted.</li>
                        <li>Look at the center fixation dot (if shown).</li>
                    </ul>
                </div>
            </div>
        )
    }