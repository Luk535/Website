import React, { useState, useEffect, useCallback } from 'react';
import './App.css';
import Hero from './components/Hero';
import Gallery from './components/Gallery';
import ContactButton from './components/ContactButton';
import Nav from './components/Nav';
import ParticleBackground from './components/ParticleBackground';

const GALLERIES = [
  { name: '3D Models', startIndex: 0, count: 4 },
  { name: 'Interactive', startIndex: 4, count: 4 },
  { name: 'Materials', startIndex: 8, count: 2 },
];

function App() {
  const [page, setPage] = useState('Home');
  const [darkMode, setDarkMode] = useState(true);
  const [overlay, setOverlay] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    document.body.classList.toggle('light', !darkMode);
  }, [darkMode]);

  const handleThemeToggle = useCallback((originX, originY) => {
    const newDark = !darkMode;
    const color = newDark ? '#0C1018' : '#F4F6FA';
    setOverlay({ x: originX, y: originY, color, active: false });
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setOverlay(prev => prev ? { ...prev, active: true } : null);
      });
    });
    setTimeout(() => {
      setDarkMode(newDark);
      setOverlay(null);
    }, 680);
  }, [darkMode]);

  return (
    <div className="App">
      {overlay && (
        <div
          className={`theme-overlay${overlay.active ? ' theme-overlay--active' : ''}`}
          style={{ '--ox': `${overlay.x}px`, '--oy': `${overlay.y}px`, background: overlay.color }}
        />
      )}
      <ParticleBackground />
      {!previewOpen && <Nav activePage={page} onPageChange={setPage} darkMode={darkMode} onThemeToggle={handleThemeToggle} />}
      {page === 'Home' && <Hero galleries={GALLERIES} onNavigate={setPage} />}
      {GALLERIES.filter(g => g.name === page).map(g => (
        <Gallery key={g.name} title={g.name} startIndex={g.startIndex} count={g.count} onPreviewChange={setPreviewOpen} />
      ))}
      {page === 'Contact' && <ContactButton />}
    </div>
  );
}

export default App;
