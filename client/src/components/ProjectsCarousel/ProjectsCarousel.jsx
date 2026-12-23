import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';

const ProjectsCarousel = () => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);

  const refreshProjects = async () => {
    setLoading(true);
    try {
      const res = await api.get('/boards');
      setProjects(res.data);
    } catch (err) {
      console.error('Error fetching projects:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshProjects();
  }, []);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : 0));
  };

  const handleNext = () => {
    if (projects.length > 3) {
      setCurrentIndex((prev) => (prev < projects.length - 3 ? prev + 1 : prev));
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <p className="text-subtle text-xl">Loading projects...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col justify-center items-center p-4 sm:p-6 md:p-8">
      <button
        onClick={() => navigate('/home')}
        className="absolute top-24 left-8 flex items-center gap-2 text-subtle hover:text-highlight transition-colors group"
      >
        <svg className="w-5 h-5 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
        Back
      </button>
      <header className="text-center mb-12 md:mb-16">
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-highlight font-sans">
          Your <span className="text-accent">Projects</span>
        </h1>
      </header>

      {projects.length === 0 ? (
        <p className="text-subtle text-xl">You haven't created any boards yet.</p>
      ) : (
        <div className="relative w-full max-w-6xl">
          <div className="overflow-hidden">
            <div className="flex gap-8 transition-transform duration-500 ease-in-out" style={{ transform: `translateX(-${currentIndex * (100 / 3)}%)` }}>
              {projects.map((project) => (
                <Card key={project._id} card={project} onRefresh={refreshProjects} />
              ))}
            </div>
          </div>
          <button onClick={handlePrev} className="absolute top-1/2 -translate-y-1/2 left-0 -ml-12 text-5xl text-subtle hover:text-highlight transition-colors">‹</button>
          <button onClick={handleNext} className="absolute top-1/2 -translate-y-1/2 right-0 -mr-12 text-5xl text-subtle hover:text-highlight transition-colors">›</button>
        </div>
      )}
    </div>
  );
};

const Card = ({ card, onRefresh }) => {
  const navigate = useNavigate();
  const canvasRef = useRef(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !card.boardData) return;
    const context = canvas.getContext('2d');
    const { width, height } = canvas;
    const bounds = getBounds(card.boardData);
    const scale = Math.min(width / bounds.width, height / bounds.height) * 0.8;
    const offsetX = (width - bounds.width * scale) / 2 - bounds.minX * scale;
    const offsetY = (height - bounds.height * scale) / 2 - bounds.minY * scale;
    context.clearRect(0, 0, width, height);
    context.save();
    context.translate(offsetX, offsetY);
    context.scale(scale, scale);
    (card.boardData || []).forEach(item => drawItem(context, item));
    context.restore();
  }, [card.boardData]);

  const toggleMenu = (e) => {
    e.stopPropagation();
    setIsMenuOpen(prev => !prev);
  };

  const handleDelete = async (e) => {
    e.stopPropagation();
    setIsMenuOpen(false);
    if (window.confirm(`Delete "${card.boardName || 'this board'}"?`)) {
      try {
        await api.delete(`/boards/${card._id}`);
        onRefresh();
      } catch (err) {
        console.error('Failed to delete board', err);
      }
    }
  };

  return (
    <div 
      onClick={() => navigate(`/whiteboard/${card._id}`)}
      className="group w-1/3 flex-shrink-0 rounded-2xl border border-white/10 shadow-lg transition-all duration-300 hover:border-accent hover:scale-105 hover:shadow-accent/20 cursor-pointer flex flex-col overflow-hidden relative bg-secondary"
    >
      {/* Three-dot menu */}
      <div className="absolute top-3 right-3 z-10">
        <button 
          onClick={toggleMenu} 
          className="w-8 h-8 flex flex-col justify-center items-center gap-1 rounded-full bg-black/40 text-white focus:outline-none"
        >
          <div className="w-1 h-1 bg-white rounded-full"></div>
          <div className="w-1 h-1 bg-white rounded-full"></div>
          <div className="w-1 h-1 bg-white rounded-full"></div>
        </button>
        {isMenuOpen && (
          <div className="absolute top-full right-0 mt-2 w-36 bg-secondary rounded-lg border border-white/10 shadow-xl py-2">
            <button onClick={handleDelete} className="w-full text-left px-4 py-2 text-red-400 hover:bg-red-500/20">Delete</button>
          </div>
        )}
      </div>

      {/* White thumbnail canvas */}
      <div className="bg-white" style={{ paddingTop: '75%', position: 'relative' }}>
        <canvas
          ref={canvasRef}
          width="400"
          height="300"
          className="absolute inset-0 w-full h-full"
        ></canvas>
      </div>

      {/* Board name footer */}
      <div className="px-4 py-3 border-t border-white/10">
        <h3 className="text-base font-semibold text-highlight truncate">{card.boardName}</h3>
      </div>
    </div>
  );
};

// Helper functions (getBounds, drawItem)
const getBounds = (data) => {
  if (!data || data.length === 0) return { minX: 0, minY: 0, maxX: 1, maxY: 1, width: 1, height: 1 };
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  data.forEach(item => {
    let pts = [];
    if (item.points && item.points.length > 0) {
      for (let i = 0; i < item.points.length; i += 2) {
        pts.push({ x: item.points[i], y: item.points[i + 1] });
      }
    } else {
      let x = item.x || 0;
      let y = item.y || 0;
      let w = item.width || 0;
      let h = item.height || 0;
      pts.push({ x, y });
      pts.push({ x: x + w, y: y + h });
      if (item.type === 'circle') {
        pts.push({ x: x - (item.radius||0), y: y - (item.radius||0) });
        pts.push({ x: x + (item.radius||0), y: y + (item.radius||0) });
      }
    }
    pts.forEach(p => {
      minX = Math.min(minX, p.x);
      minY = Math.min(minY, p.y);
      maxX = Math.max(maxX, p.x);
      maxY = Math.max(maxY, p.y);
    });
  });
  return { minX, minY, maxX, maxY, width: maxX - minX || 1, height: maxY - minY || 1 };
};

const drawItem = (context, item) => {
  context.strokeStyle = item.color || '#000';
  context.lineWidth = item.brushSize || 2;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.beginPath();

  if (item.type === 'line' || item.type === 'pencil' || item.type === 'ai-arrow') {
    if (item.points && item.points.length >= 2) {
      context.moveTo(item.points[0], item.points[1]);
      for (let i = 2; i < item.points.length; i += 2) {
        context.lineTo(item.points[i], item.points[i + 1]);
      }
    }
  } else if (item.type === 'rectangle' || item.type === 'rect' || item.type === 'ai-rect') {
    context.rect(item.x || 0, item.y || 0, item.width || 0, item.height || 0);
  } else if (item.type === 'circle') {
    context.arc(item.x || 0, item.y || 0, item.radius || 0, 0, 2 * Math.PI);
  }
  
  if (item.fillColor) {
    context.fillStyle = item.fillColor;
    context.fill();
  }
  context.stroke();

  if (item.label || item.text) {
    context.fillStyle = item.color || '#fff';
    context.font = `${item.fontSize || 12}px sans-serif`;
    context.fillText(item.label || item.text, (item.x || 0) + 5, (item.y || 0) + 15);
  }
};

export default ProjectsCarousel;