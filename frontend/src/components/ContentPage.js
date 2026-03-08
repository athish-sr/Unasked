import React, { useState, useEffect } from 'react';
import { getContent } from '../services/api';
import './ContentPage.css';

function ContentPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [unitContent, setUnitContent] = useState(null);
  const [keyTerms, setKeyTerms] = useState(null);

  useEffect(() => {
    fetchContent();
  }, []);

  const fetchContent = async () => {
    try {
      setLoading(true);
      const response = await getContent();
      setUnitContent(response.data.content);
      setKeyTerms(response.data.terms);
      setError(null);
    } catch (err) {
      setError('Failed to load content: ' + err.message);
      console.error('Error loading content:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <main className="container">
        <div className="card loading-center">
          <div className="loading-spinner"></div>
          <p>Loading content...</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="container">
        <div className="error-message">{error}</div>
      </main>
    );
  }

  return (
    <main className="container">
      <header className="header">
        <h1>{unitContent?.unit}</h1>
        <p className="sub">{unitContent?.chapter}</p>
        <p className="sub">Source: {unitContent?.source_pdf}</p>
      </header>

      <Section title="Chapter Intro">
        {unitContent?.cleaned_content?.chapter_intro}
      </Section>

      <Section title="Section 1.1 - Diversity in the Living World">
        {unitContent?.cleaned_content?.section_1_1_diversity_in_living_world}
      </Section>

      <Section title="Section 1.2 - Taxonomic Categories">
        {unitContent?.cleaned_content?.section_1_2_taxonomic_categories}
      </Section>

      <section className="section">
        <h2>Concepts and Definitions</h2>
        <span className="tag">{keyTerms?.terms?.length} concepts</span>
        <div className="concept-grid">
          {keyTerms?.terms?.map((term, index) => (
            <article key={index} className="concept-card">
              <h3 className="concept-title">{term.term}</h3>
              <p className="concept-def">{term.definition}</p>
            </article>
          ))}
        </div>
      </section>

      <Section title="Summary">
        {unitContent?.cleaned_content?.summary}
      </Section>
    </main>
  );
}

function Section({ title, children }) {
  return (
    <section className="section">
      <h2>{title}</h2>
      <p className="text">{children}</p>
    </section>
  );
}

export default ContentPage;
