import React, { useState, useEffect, useRef, useCallback } from 'react';
import { portfolioProjects } from '../mock';

// Load Spline viewer script
if (typeof window !== 'undefined' && !window.splineViewerLoaded) {
  const script = document.createElement('script');
  script.type = 'module';
  script.src = 'https://unpkg.com/@splinetool/viewer@1.12.81/build/spline-viewer.js';
  document.head.appendChild(script);
  window.splineViewerLoaded = true;
}

const ExternalLinkIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <polyline points="15,3 21,3 21,9" />
    <line x1="10" y1="14" x2="21" y2="3" />
  </svg>
);

const Gallery = ({ title = 'Gallery', startIndex = 0, count = 4, onPreviewChange }) => {
  const projects = portfolioProjects.slice(startIndex, startIndex + count);
  const [isVisible, setIsVisible] = useState(false);
  const [activeProject, setActiveProject] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const galleryRef = useRef(null);
  const touchStartY = useRef(null);

  const closePreview = useCallback(() => {
    setActiveProject(null);
    onPreviewChange?.(false);
  }, [onPreviewChange]);

  const openPreview = useCallback((project) => {
    setActiveProject(project);
    setIsLoading(true);
    onPreviewChange?.(true);
  }, [onPreviewChange]);

  useEffect(() => {
    const currentRef = galleryRef.current;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setIsVisible(true); },
      { threshold: 0.1 }
    );
    if (currentRef) observer.observe(currentRef);
    return () => { if (currentRef) observer.unobserve(currentRef); };
  }, []);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') closePreview(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [closePreview]);

  useEffect(() => {
    document.body.style.overflow = activeProject ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [activeProject]);

  useEffect(() => {
    if (!activeProject) return;
    const preventZoom = (e) => {
      if (e.ctrlKey || e.metaKey) e.preventDefault();
    };
    document.addEventListener('wheel', preventZoom, { passive: false });
    return () => document.removeEventListener('wheel', preventZoom);
  }, [activeProject]);

  const handleTouchStart = useCallback((e) => {
    touchStartY.current = e.touches[0].clientY;
  }, []);

  const handleTouchEnd = useCallback((e) => {
    if (touchStartY.current === null) return;
    const deltaY = e.changedTouches[0].clientY - touchStartY.current;
    if (deltaY > 80) closePreview();
    touchStartY.current = null;
  }, [closePreview]);

  useEffect(() => {
    if (!activeProject?.viewerUrl || !isLoading) return;
    const timeout = setTimeout(() => setIsLoading(false), 2500);
    return () => clearTimeout(timeout);
  }, [activeProject, isLoading]);

  return (
    <>
      <section ref={galleryRef} className="gallery-section">
        <header className="gallery-header">
          <h2 className="gallery-title">{title}</h2>
          <p className="gallery-count">{projects.length} projects</p>
        </header>
        <div className={`gallery-grid-two ${isVisible ? 'fade-in' : ''}`}>
          {projects.map((project) => (
            <button
              key={project.id}
              className="work-card"
              onClick={() => openPreview(project)}
            >
              <div className="work-media">
                <span className="work-index">{String(project.id).padStart(2, '0')}</span>
                <img
                  className="work-thumb"
                  src={`/thumbs/${project.id}.jpg`}
                  alt={`${project.title} preview`}
                  loading="lazy"
                  onError={(e) => { e.currentTarget.style.display = 'none'; }}
                />
                <span className="work-open">Open <ExternalLinkIcon /></span>
              </div>
              <div className="work-meta">
                <h3 className="work-title">{project.title}</h3>
                <p className="work-category">{project.category}</p>
                <p className="work-description">{project.description}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {activeProject && (
        <div
          className="spline-modal"
          onClick={closePreview}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <button className="spline-modal-close" onClick={closePreview}>×</button>
          <div className="spline-modal-content" onClick={e => e.stopPropagation()}>
            {isLoading && (
              <div className="spline-modal-loader">
                <div className="spline-spinner" />
              </div>
            )}
            {activeProject.viewerUrl ? (
              <div className="spline-viewer-container">
                <spline-viewer url={activeProject.viewerUrl} onLoad={() => setIsLoading(false)} />
              </div>
            ) : (
              <iframe
                src={activeProject.splineUrl}
                title={activeProject.title}
                className="spline-modal-frame"
                frameBorder="0"
                allowFullScreen
                onLoad={() => setIsLoading(false)}
              />
            )}
            <div className="spline-modal-label">
              <div className="spline-modal-info">
                <span className="spline-modal-title">{activeProject.title}</span>
                <span className="spline-modal-category">{activeProject.category}</span>
              </div>
              <a
                href={activeProject.viewerUrl || activeProject.splineUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="spline-modal-link"
                onClick={e => e.stopPropagation()}
                title="Open project"
              >
                <ExternalLinkIcon />
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Gallery;
