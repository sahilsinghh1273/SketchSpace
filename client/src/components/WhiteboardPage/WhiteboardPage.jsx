import React, { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Whiteboard from '../Whiteboard/Whiteboard';
import Toolbar from '../Toolbar/Toolbar';
import Cursor from '../Cursor/Cursor';
import AiGenerateModal from '../AiGenerateModal/AiGenerateModal';
import api from '../../utils/api';
import useDebounce from '../../utils/useDebounce';
import io from 'socket.io-client';

const WhiteboardPage = () => {
  const { boardId: boardIdFromUrl } = useParams();
  const [color, setColor] = useState("black");
  const [brushSize, setBrushSize] = useState(5);
  const [activeTool, setTool] = useState('pencil');
  const [boardId, setBoardId] = useState(boardIdFromUrl);
  const [boardName, setBoardName] = useState('Untitled Board');
  const [boardData, setBoardData] = useState([]);
  const [otherCursors, setOtherCursors] = useState({});
  const [user, setUser] = useState(null);
  const [showAiModal, setShowAiModal] = useState(false);
  const whiteboardRef = useRef(null);
  const socketRef = useRef(null);
  const navigate = useNavigate();

  const debouncedBoardData = useDebounce(boardData, 2000);

  // Effect for Socket.IO connection and events
  useEffect(() => {
    const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:4000';
    socketRef.current = io.connect(API_BASE_URL);

    if (boardIdFromUrl) {
      socketRef.current.emit('join-board', boardIdFromUrl);
    }

    socketRef.current.on('cursor-update', (data) => {
      if (socketRef.current && data.socketId !== socketRef.current.id) {
        setOtherCursors(prevCursors => ({
          ...prevCursors,
          [data.socketId]: data,
        }));
      }
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [boardIdFromUrl]);

  // Effect to fetch the current user's data
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await api.get('/auth');
        setUser(res.data);
      } catch (err) {
        console.error('Could not fetch user', err);
      }
    };
    fetchUser();
  }, []);

  // Effect to load board data
  useEffect(() => {
    const loadBoard = async () => {
      if (boardIdFromUrl) {
        try {
          const res = await api.get(`/boards/${boardIdFromUrl}`);
          setBoardName(res.data.boardName);
          setBoardData(res.data.boardData);
          if (whiteboardRef.current) {
            whiteboardRef.current.loadBoardData(res.data.boardData);
          }
        } catch (err) {
          console.error("Failed to load board", err);
        }
      }
    };
    loadBoard();
  }, [boardIdFromUrl]);

  const saveBoard = async (dataToSave) => {
    if (dataToSave.length === 0 && !boardId) return;
    try {
      const boardPayload = { boardName, boardData: dataToSave };
      if (boardId) {
        await api.put(`/boards/${boardId}`, boardPayload);
        console.log('Board updated...');
      } else {
        const res = await api.post('/boards', boardPayload);
        setBoardId(res.data._id);
        console.log('Board saved for the first time...');
      }
    } catch (err) {
      console.error('Save failed:', err);
      throw err;
    }
  };

  // Effect for autosaving
  useEffect(() => {
    if (debouncedBoardData.length > 0) {
      saveBoard(debouncedBoardData).catch(err => console.error('Autosave failed:', err));
    }
  }, [debouncedBoardData, boardName, boardId]);

  const handleManualSave = async () => {
    try {
      await saveBoard(boardData);
      alert('Board saved successfully!');
    } catch (err) {
      alert('Failed to save board.');
    }
  };

  const handleDrawingChange = (newDrawingData) => {
    setBoardData(newDrawingData);
  };

  const handleAiGenerate = (diagram) => {
    if (whiteboardRef.current) {
      whiteboardRef.current.renderDiagram(diagram.elements);
    }
  };

  const lastEmitTime = useRef(0);

  const handleMouseMove = (e) => {
    if (boardIdFromUrl && socketRef.current && user) {
      const now = Date.now();
      if (now - lastEmitTime.current > 50) { // Throttle to ~20fps
        socketRef.current.emit('cursor-move', {
          x: e.clientX,
          y: e.clientY,
          boardId: boardIdFromUrl,
          name: user.name,
        });
        lastEmitTime.current = now;
      }
    }
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Don't trigger if user is typing in an input
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          if (whiteboardRef.current) whiteboardRef.current.redo();
        } else {
          if (whiteboardRef.current) whiteboardRef.current.undo();
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        if (whiteboardRef.current) whiteboardRef.current.redo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div onMouseMove={handleMouseMove}>
      <Toolbar 
        setColor={setColor} 
        setBrushSize={setBrushSize}
        setTool={setTool}
        activeTool={activeTool}
        onClear={() => whiteboardRef.current.clearCanvas()}
        onAiClick={() => setShowAiModal(true)}
        onUndo={() => whiteboardRef.current && whiteboardRef.current.undo()}
        onRedo={() => whiteboardRef.current && whiteboardRef.current.redo()}
        onAddImage={(url) => whiteboardRef.current && whiteboardRef.current.addImageShape(url)}
        onDownload={() => whiteboardRef.current && whiteboardRef.current.exportImage()}
      />
      
      {/* Top Header UI */}
      <div className="absolute top-5 left-5 right-5 z-50 flex justify-between items-center pointer-events-none">
        
        {/* Back Button */}
        <button 
          onClick={() => navigate('/home')}
          className="pointer-events-auto px-4 py-2 bg-white/80 backdrop-blur-md text-gray-700 font-semibold rounded-lg shadow hover:bg-gray-100 transition"
        >
          &larr; Back
        </button>

        {/* Board Name Input */}
        <input 
          type="text" 
          value={boardName} 
          onChange={(e) => setBoardName(e.target.value)}
          className="pointer-events-auto w-auto min-w-[256px] p-2 text-center bg-white/80 backdrop-blur-md text-accent font-semibold text-lg rounded-lg border border-gray-200 shadow-md focus:outline-none focus:ring-2 focus:ring-accent placeholder-purple-400"
        />

        {/* Save Button */}
        <button 
          onClick={handleManualSave}
          className="pointer-events-auto px-4 py-2 bg-accent text-white font-semibold rounded-lg shadow hover:bg-purple-600 transition"
        >
          Save
        </button>

      </div>
      <Whiteboard 
        color={color} 
        brushSize={brushSize}
        tool={activeTool}
        ref={whiteboardRef} 
        onDraw={handleDrawingChange}
        socket={socketRef.current}
        boardId={boardIdFromUrl}
      />
      {Object.values(otherCursors).map(cursor => (
        <Cursor key={cursor.socketId} {...cursor} />
      ))}

      {showAiModal && (
        <AiGenerateModal
          onClose={() => setShowAiModal(false)}
          onGenerate={handleAiGenerate}
        />
      )}
    </div>
  );
};

export default WhiteboardPage;