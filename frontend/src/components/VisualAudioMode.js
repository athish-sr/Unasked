import React, { useState, useEffect, useRef } from 'react';
import { Hands } from '@mediapipe/hands';
import { Camera } from '@mediapipe/camera_utils';
import { generateOllamaQuestions } from '../services/api';
import './VisualAudioMode.css';

const CONCEPTS = [
  "Biodiversity", "Nomenclature", "Identification", "Binomial Nomenclature",
  "Classification", "Taxon/Taxa", "Taxonomy", "Systematics", "Species",
  "Genus", "Family", "Order", "Class", "Phylum", "Division", "Kingdom",
  "Taxonomic Hierarchy"
];

function VisualAudioMode() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const cameraRef = useRef(null);
  const handsRef = useRef(null);

  const [gestureStatus, setGestureStatus] = useState('Loading Camera...');
  const [currentGesture, setCurrentGesture] = useState(null);
  const [contentDisplay, setContentDisplay] = useState({
    title: 'Welcome to Hand Gesture Learning!',
    content: 'Show a gesture to start learning. Make sure your hand is clearly visible in the camera.',
    isLoading: false
  });
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [currentConceptIndex, setCurrentConceptIndex] = useState(0);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [lastGestureTime, setLastGestureTime] = useState(0);

  useEffect(() => {
    initializeCamera();
    return () => {
      // Cleanup
      if (cameraRef.current) {
        cameraRef.current.stop();
      }
      if (handsRef.current) {
        handsRef.current.close();
      }
    };
  }, []);

  const initializeCamera = async () => {
    try {
      const hands = new Hands({
        locateFile: (file) => {
          return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
        }
      });

      hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 0,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5
      });

      hands.onResults(onHandsResults);
      handsRef.current = hands;

      if (videoRef.current) {
        const camera = new Camera(videoRef.current, {
          onFrame: async () => {
            if (videoRef.current) {
              await hands.send({ image: videoRef.current });
            }
          },
          width: 320,
          height: 240
        });

        await camera.start();
        cameraRef.current = camera;
        setCameraReady(true);
        setGestureStatus('Camera ready. Show a gesture!');
      }
    } catch (error) {
      console.error('Camera initialization error:', error);
      setCameraError('Failed to access camera. Please allow camera permissions.');
      setGestureStatus('Camera access denied');
    }
  };

  const onHandsResults = (results) => {
    if (!results.multiHandLandmarks || results.multiHandLandmarks.length === 0) {
      setGestureStatus('No hand detected');
      setCurrentGesture(null);
      return;
    }

    const landmarks = results.multiHandLandmarks[0];
    const gesture = detectGesture(landmarks);
    
    if (gesture) {
      setCurrentGesture(gesture);
      setGestureStatus(`Detected: ${gesture.name}`);
      handleGesture(gesture);
    } else {
      setGestureStatus('Hand detected - Make a gesture');
      setCurrentGesture(null);
    }
  };

  const detectGesture = (landmarks) => {

  const fingerTips = [8, 12, 16, 20];
  const fingerBases = [5, 9, 13, 17];

  let extendedFingers = 0;

  fingerTips.forEach((tip, i) => {
    if (landmarks[tip].y < landmarks[fingerBases[i]].y) {
      extendedFingers++;
    }
  });

  const thumbExtended = landmarks[4].x > landmarks[3].x;

  // STOP gesture (fist)
  if (extendedFingers === 0 && !thumbExtended) {
    return { name: '✊ Stop', action: 'stop' };
  }

  if (extendedFingers === 1 && !thumbExtended) {
    return { name: '☝️ One Finger', action: 'start' };
  }

  if (thumbExtended && extendedFingers === 0) {
    return { name: '👍 Thumbs Up', action: 'explain' };
  }

  if (extendedFingers === 2) {
    return { name: '✌️ Two Fingers', action: 'example' };
  }

  if (extendedFingers === 3) {
    return { name: '🤟 Three Fingers', action: 'next' };
  }

  if (extendedFingers === 4 && thumbExtended) {
    return { name: '🖐️ Open Palm', action: 'repeat' };
  }

  return null;
};

  const handleGesture = (gesture) => {

  const now = Date.now();

  if (now - lastGestureTime < 1500) return;

  setLastGestureTime(now);

  switch (gesture.action) {

    case 'start':
      generateExplanation('introduction');
      break;

    case 'explain':
      generateExplanation('detailed');
      break;

    case 'example':
      generateExplanation('example');
      break;

    case 'next':
      moveToNextConcept();
      break;

    case 'repeat':
      speakText(contentDisplay.content);
      setGestureStatus('🔊 Repeating last content...');
      break;

    case 'stop':
      stopSpeech();
      break;

    default:
      break;
  }
};

  const generateExplanation = async (type) => {
    const concept = CONCEPTS[currentConceptIndex];
    
    setContentDisplay({
      title: `Loading: ${concept}...`,
      content: '⏳ Generating explanation...',
      isLoading: true
    });
    
    setGestureStatus(`⏳ Generating ${type} explanation...`);

    const prompts = {
      introduction: `Explain "${concept}" from biology Chapter 1 in simple words (80-100 words). Use everyday language, short sentences. Return only the explanation.`,

      detailed: `Explain "${concept}" from biology Chapter 1 in detail but clearly (60-80 words). Use simple examples, explain why it matters. Return only the explanation.`,

      example: `Give 2-3 real-world examples of "${concept}" from biology (80-100 words). Make examples clear and relatable. Return only the examples.`
    };

    try {
      const response = await generateOllamaQuestions(prompts[type], 'llama3');
      
      if (response.data?.success && response.data?.data?.response) {
        const explanation = response.data.data.response;
        
        setContentDisplay({
          title: `${concept} - ${type.charAt(0).toUpperCase() + type.slice(1)}`,
          content: explanation,
          isLoading: false
        });

        // Read aloud for audio impaired
        if (audioEnabled) {
          speakText(explanation);
        }
      } else if (response.data?.response) {
        const explanation = response.data.response;
        
        setContentDisplay({
          title: `${concept} - ${type.charAt(0).toUpperCase() + type.slice(1)}`,
          content: explanation,
          isLoading: false
        });

        if (audioEnabled) {
          speakText(explanation);
        }
      } else {
        throw new Error('Failed to generate explanation');
      }
    } catch (error) {
      console.error('Explanation generation error:', error);
      setContentDisplay({
        title: 'Error',
        content: `Failed to generate explanation. Make sure Ollama is running. Error: ${error.message}`,
        isLoading: false
      });
    }
  };

  const moveToNextConcept = () => {
    const nextIndex = (currentConceptIndex + 1) % CONCEPTS.length;
    setCurrentConceptIndex(nextIndex);
    
    const message = `Moving to next concept: ${CONCEPTS[nextIndex]}. Show a gesture to learn about it.`;
    setContentDisplay({
      title: `Next: ${CONCEPTS[nextIndex]}`,
      content: message,
      isLoading: false
    });
    
    if (audioEnabled) {
      speakText(message);
    }
  };

  const speakText = (text) => {
    if ('speechSynthesis' in window) {
      // Cancel any ongoing speech
      window.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9; // Slightly slower for clarity
      utterance.pitch = 1;
      utterance.volume = 1;
      
      window.speechSynthesis.speak(utterance);
    }
  };
  const stopSpeech = () => {

  if ('speechSynthesis' in window) {

    window.speechSynthesis.cancel();

    setGestureStatus("🛑 Speech stopped");

  }

};

  const toggleAudio = () => {
    setAudioEnabled(!audioEnabled);
    const message = audioEnabled ? 'Audio disabled' : 'Audio enabled';
    setGestureStatus(message);
    
    if (!audioEnabled) {
      speakText(message);
    }
  };

  return (
    <main className="container">
      <section className="card">
        <h1>🤲 Hand Gesture Learning - Accessible Mode</h1>
      </section>

      {/* Controls */}
      <section className="card">
        <div className="controls-row">
          <div className="concept-label">
            <strong>Current Concept:</strong> {CONCEPTS[currentConceptIndex]} ({currentConceptIndex + 1}/{CONCEPTS.length})
          </div>
          <button 
            className={`audio-btn ${audioEnabled ? 'on' : 'off'}`}
            onClick={toggleAudio}
          >
            {audioEnabled ? '🔊 Audio ON' : '🔇 Audio OFF'}
          </button>
        </div>

      </section>

      {cameraError && (
        <div className="card">
          <div className="camera-not-available">
            {cameraError}
          </div>
        </div>
      )}

      <section className="card">
        <div className="gesture-container">
          <div className="camera-feed">
            <video
              ref={videoRef}
              playsInline
              style={{ transform: 'scaleX(-1)' }}
            />
            <canvas ref={canvasRef} style={{ display: 'none' }} />
          </div>
          
          <div className={`gesture-info ${currentGesture ? 'gesture-detected' : ''}`}>
            <div>
              <div className="gesture-status">
                {gestureStatus}
              </div>
              <div className="gesture-hint">
                {cameraReady 
                  ? 'Make a gesture to interact with the lesson'
                  : 'Camera initializing... Please wait'}
              </div>
              <div className="gesture-list">
                <h3 className="gesture-list-heading">Available Gestures:</h3>
                <div className="gesture-grid">
                  <div><span className="gesture-label">☝️</span> One Finger: Simple Introduction</div>
                  <div><span className="gesture-label">👍</span> Thumbs Up: Detailed Explanation</div>
                  <div><span className="gesture-label">✌️</span> Two Fingers: Real Examples</div>
                  <div><span className="gesture-label">🤟</span> Three Fingers: Next Concept</div>
                  <div><span className="gesture-label">🖐️</span> Open Palm: Repeat (Audio)</div>
                  <div><span className="gesture-label">✊</span> Fist: Stop Audio</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <h2 className="lesson-heading">
          📖 Lesson Content
          {contentDisplay.isLoading && <span className="generating-tag">⏳ Generating...</span>}
        </h2>
        <div className="content-display">
          <h3>
            {contentDisplay.title}
          </h3>
          <p>
            {contentDisplay.content}
          </p>
        </div>
        {audioEnabled && !contentDisplay.isLoading && (
          <div className="audio-repeat-hint">
            🔊 Content will be read aloud automatically. Show 🖐️ Open Palm to repeat.
          </div>
        )}
      </section>
    </main>
  );
}

export default VisualAudioMode;
