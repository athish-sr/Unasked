import React, { useState } from 'react';
import { generateVideo, getVideoUrl } from '../services/api';
import './UnflowLearning.css';

const CONCEPTS = [
  "Biodiversity", "Nomenclature", "Identification", "Binomial Nomenclature",
  "Classification", "Taxon/Taxa", "Taxonomy", "Systematics", "Species",
  "Genus", "Family", "Order", "Class", "Phylum", "Division", "Kingdom",
  "Herbarium"
];

function UnflowLearning() {
  const [selectedConcept, setSelectedConcept] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState({
    dialogue: false,
    images: false,
    audio: false,
    video: false
  });
  const [videoFile, setVideoFile] = useState(null);
  const [error, setError] = useState(null);

  const handleGenerateVideo = async () => {
    if (!selectedConcept) {
      alert('Please select a concept');
      return;
    }

    // No API key needed - using local Ollama
    
    setIsGenerating(true);
    setError(null);
    setVideoFile(null);
    setGenerationProgress({
      dialogue: false,
      images: false,
      audio: false,
      video: false
    });

    try {
      // Simulate progress updates
      const progressSteps = [
        { key: 'dialogue', delay: 1000 },
        { key: 'images', delay: 8000 },
        { key: 'audio', delay: 15000 },
        { key: 'video', delay: 22000 }
      ];

      progressSteps.forEach(step => {
        setTimeout(() => {
          setGenerationProgress(prev => ({ ...prev, [step.key]: true }));
        }, step.delay);
      });

      // Call backend to generate video (uses Ollama locally)
      console.log(`Requesting video generation for: ${selectedConcept}`);
      const response = await generateVideo(selectedConcept, null); // No API key needed

      if (response.data.success) {
        // Mark all steps as complete
        setGenerationProgress({
          dialogue: true,
          images: true,
          audio: true,
          video: true
        });

        // Show video after a short delay
        setTimeout(() => {
          setVideoFile(response.data.videoFile);
        }, 2000);
      } else {
        setError(response.data.error || 'Failed to generate video');
      }
    } catch (err) {
      console.error('Video generation error:', err);
      setError(`Error generating video: ${err.message || 'Unknown error'}. Make sure Ollama is running (ollama serve) on port 11434.`);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <main className="container">
      <section className="card">
        <h1>Unflow Learning Mode</h1>
      </section>

      <section className="card">
        <h2 className="section-title">Chapter 1 - Concepts List</h2>
        <div className="concepts-list">
          {CONCEPTS.map((concept, index) => (
            <div key={index} className="concept-item">
              {index + 1}. {concept}
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <h2 className="section-title-lg">Generate Video Explanation</h2>
        
        <div className="concept-selector">
          <div className="select-wrapper">
            <label htmlFor="videoConceptSelect">Select a Concept</label>
            <select
              id="videoConceptSelect"
              value={selectedConcept}
              onChange={(e) => setSelectedConcept(e.target.value)}
            >
              <option value="">-- Choose a concept --</option>
              {CONCEPTS.map((concept, index) => (
                <option key={index} value={concept}>
                  {index + 1}. {concept}
                </option>
              ))}
            </select>
          </div>
          
          <button
            className="video-generator-btn"
            onClick={handleGenerateVideo}
            disabled={!selectedConcept || isGenerating}
          >
            {isGenerating ? '⏳ Generating...' : '🎬 Generate Video'}
          </button>
        </div>
        


        {error && (
          <div className="error-message error-message-mt">
            {error}
          </div>
        )}

        {(isGenerating || generationProgress.dialogue) && (
          <div className="generation-progress active">
            <div className="progress-title">
              🎥 Video Generation Progress
            </div>
            
            <div className={`progress-item ${generationProgress.dialogue ? 'done' : 'pending'}`}>
              {!generationProgress.dialogue && <span className="progress-spinner"></span>}
              {generationProgress.dialogue && <span className="progress-checkmark">✓</span>}
              <span>Generating dialogue with Ollama (llama3)...</span>
            </div>
            
            <div className={`progress-item ${generationProgress.images ? 'done' : 'pending'}`}>
              {!generationProgress.images && <span className="progress-spinner"></span>}
              {generationProgress.images && <span className="progress-checkmark">✓</span>}
              <span>Generating images with FLUX...</span>
            </div>
            
            <div className={`progress-item ${generationProgress.audio ? 'done' : 'pending'}`}>
              {!generationProgress.audio && <span className="progress-spinner"></span>}
              {generationProgress.audio && <span className="progress-checkmark">✓</span>}
              <span>Creating voice narration...</span>
            </div>
            
            <div className={`progress-item ${generationProgress.video ? 'done' : 'pending'}`}>
              {!generationProgress.video && <span className="progress-spinner"></span>}
              {generationProgress.video && <span className="progress-checkmark">✓</span>}
              <span>Assembling video...</span>
            </div>
          </div>
        )}

        {videoFile && (
          <div className="video-player-container active">
            <video controls className="video-player">
              <source src={getVideoUrl(videoFile)} type="video/mp4" />
              Your browser does not support the video tag.
            </video>
            <div className="video-info">
              ✓ Video generated successfully for <strong>{selectedConcept}</strong>. Click play to watch!
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

export default UnflowLearning;
