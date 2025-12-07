import { FilesetResolver, FaceLandmarker } from '@mediapipe/tasks-vision';

export class EyeAnalyzer {
    constructor() {
        this.faceLandmarker = null;
        this.lastVideoTime = -1;
        this.blinkCount = 0;
        this.pupilSizes = [];
    }

    async initialize() {
        const vision = await FilesetResolver.forVisionTasks(
            "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.11/wasm"
        );
        
        this.faceLandmarker = await FaceLandmarker.createFromOptions(vision, {
            baseOptions: {
                modelAssetPath: "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
                delegate: "GPU"
            },
            runningMode: "VIDEO",
            numFaces: 1,
            outputFaceBlendshapes: true,
            outputFacialTransformationMatrixes: true
        });
    }

    detectLandmarks(videoElement) {
        if (!this.faceLandmarker) return null;
        
        const nowInMs = Date.now();
        if (this.lastVideoTime !== videoElement.currentTime) {
            this.lastVideoTime = videoElement.currentTime;
            
            const detections = this.faceLandmarker.detectForVideo(videoElement, nowInMs);
            
            if (detections.faceLandmarks && detections.faceLandmarks.length > 0) {
                return this.analyzeEyeFeatures(detections.faceLandmarks[0]);
            }
        }
        return null;
    }

    analyzeEyeFeatures(landmarks) {
        // Extract eye landmarks (MediaPipe indexes)
        const leftEyeIndices = [33, 133, 157, 158, 159, 160, 161, 173];
        const rightEyeIndices = [362, 263, 387, 388, 389, 390, 249, 373];
        
        const leftEye = leftEyeIndices.map(i => landmarks[i]);
        const rightEye = rightEyeIndices.map(i => landmarks[i]);
        
        // Calculate eye metrics
        const metrics = {
            leftPupilSize: this.calculatePupilSize(leftEye),
            rightPupilSize: this.calculatePupilSize(rightEye),
            blink: this.detectBlink(leftEye, rightEye),
            eyeAlignment: this.checkAlignment(leftEye, rightEye),
            gazeDirection: this.detectGaze(landmarks)
        };
        
        return metrics;
    }

    calculatePupilSize(eyePoints) {
        // Calculate approximate pupil size from eye landmarks
        const width = Math.abs(eyePoints[0].x - eyePoints[1].x);
        const height = Math.abs(eyePoints[2].y - eyePoints[6].y);
        return (width + height) / 2;
    }

    detectBlink(leftEye, rightEye) {
        // Simple blink detection based on eye aspect ratio
        const leftEAR = this.eyeAspectRatio(leftEye);
        const rightEAR = this.eyeAspectRatio(rightEye);
        
        const ear = (leftEAR + rightEAR) / 2;
        return ear < 0.2; // Threshold for blink detection
    }

    eyeAspectRatio(eye) {
        // Calculate Eye Aspect Ratio
        const vertical1 = this.distance(eye[1], eye[5]);
        const vertical2 = this.distance(eye[2], eye[4]);
        const horizontal = this.distance(eye[0], eye[3]);
        
        return (vertical1 + vertical2) / (2.0 * horizontal);
    }

    distance(point1, point2) {
        return Math.sqrt(
            Math.pow(point1.x - point2.x, 2) + 
            Math.pow(point1.y - point2.y, 2)
        );
    }

    checkAlignment(leftEye, rightEye) {
        // Check for strabismus (crossed eyes)
        const leftCenter = this.centerPoint(leftEye);
        const rightCenter = this.centerPoint(rightEye);
        
        const deviation = Math.abs(leftCenter.x - rightCenter.x);
        return deviation > 0.1 ? 'Possible misalignment' : 'Normal';
    }

    detectGaze(landmarks) {
        // Simple gaze direction detection
        const noseTip = landmarks[1];
        const leftEyeCenter = this.centerPoint(
            landmarks[33], landmarks[133], landmarks[157], landmarks[158], 
            landmarks[159], landmarks[160], landmarks[161], landmarks[173]
        );
        
        const offset = leftEyeCenter.x - noseTip.x;
        if (offset > 0.1) return 'Looking left';
        if (offset < -0.1) return 'Looking right';
        return 'Looking center';
    }

    centerPoint(...points) {
        const sum = points.reduce((acc, point) => ({
            x: acc.x + point.x,
            y: acc.y + point.y
        }), { x: 0, y: 0 });
        
        return {
            x: sum.x / points.length,
            y: sum.y / points.length
        };
    }
}