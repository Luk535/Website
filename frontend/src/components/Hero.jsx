import React, { useEffect, useState } from 'react';

const Hero = ({ galleries = [], onNavigate }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(t);
  }, []);

  return (
    <section className="hero-section">
      <div className={`hero-content ${isVisible ? 'visible' : ''}`}>
        <h1 className="hero-name">Luka Cianfarani</h1>
        <nav className="hero-links" aria-label="Gallery sections">
          {galleries.map(g => (
            <button key={g.name} className="hero-link" onClick={() => onNavigate(g.name)}>
              {g.name}
              <span className="hero-link-count">{g.count}</span>
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
};

export default Hero;
