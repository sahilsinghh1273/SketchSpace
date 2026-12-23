import React, { useState, useEffect, useRef, forwardRef, useImperativeHandle } from "react";
import { Stage, Layer, Line, Rect, Circle, Image as KonvaImage, Text, Transformer, Arrow } from "react-konva";

// Helper component to load image for Konva
const URLImage = ({ src, ...props }) => {
  const [image, setImage] = useState(null);
  useEffect(() => {
    const img = new window.Image();
    img.crossOrigin = "Anonymous";
    img.src = src;
    img.onload = () => setImage(img);
  }, [src]);
  return <KonvaImage image={image} {...props} />;
};

const Whiteboard = forwardRef(({ color, brushSize, onDraw, socket, boardId, tool }, ref) => {
  const stageRef = useRef(null);
  const [shapes, setShapes] = useState([]);
  
  // History for undo/redo (storing snapshots of shapes array)
  const historyRef = useRef([[]]); 
  const historyIndexRef = useRef(0);

  // Live drawing state (not in state to avoid lag)
  const [liveShape, setLiveShape] = useState(null);
  const isDrawing = useRef(false);
  const startPos = useRef({ x: 0, y: 0 });

  // Selection
  const [selectedId, setSelectedId] = useState(null);
  const transformerRef = useRef(null);

  // Expose imperative methods to parent (WhiteboardPage)
  useImperativeHandle(ref, () => ({
    clearCanvas: () => {
      setShapes([]);
      pushHistory([]);
      if (socket) socket.emit('clear', boardId);
      if (onDraw) onDraw([]);
    },
    loadBoardData: (data) => {
      const loaded = data || [];
      setShapes(loaded);
      historyRef.current = [loaded];
      historyIndexRef.current = 0;
    },
    renderDiagram: (elements) => {
      if (!elements) return;
      const newShapes = elements.map(el => {
        // Map old AI JSON to our unified shape format
        if (el.type === 'rectangle') {
          return { type: 'ai-rect', id: crypto.randomUUID(), x: el.x, y: el.y, width: el.width, height: el.height, color: el.color, fillColor: el.fillColor, label: el.label };
        } else if (el.type === 'arrow') {
          return { type: 'ai-arrow', id: crypto.randomUUID(), points: [el.x1, el.y1, el.x2, el.y2], color: el.color };
        } else if (el.type === 'label') {
          return { type: 'ai-label', id: crypto.randomUUID(), x: el.x, y: el.y, text: el.text, fontSize: el.fontSize, color: el.color };
        }
        return el;
      });
      
      const updated = [...shapes, ...newShapes];
      setShapes(updated);
      pushHistory(updated);
      
      newShapes.forEach(shape => {
        if (socket) socket.emit('shape-add', { boardId, shape });
      });
      if (onDraw) onDraw(updated);
    },
    addImageShape: (url) => {
      const img = new window.Image();
      img.src = url;
      img.onload = () => {
        const shape = {
          type: 'image',
          id: crypto.randomUUID(),
          src: url,
          x: 50,
          y: 50,
          width: img.width > 500 ? 500 : img.width, // scale down if too big
          height: img.width > 500 ? (img.height * (500/img.width)) : img.height,
          rotation: 0
        };
        const updated = [...shapes, shape];
        setShapes(updated);
        pushHistory(updated);
        if (socket) socket.emit('shape-add', { boardId, shape });
        if (onDraw) onDraw(updated);
      };
    },
    exportImage: () => {
      if (stageRef.current) {
        // High quality export (pixelRatio 2)
        const uri = stageRef.current.toDataURL({ pixelRatio: 2, bg: 'white' });
        const link = document.createElement("a");
        link.download = `sketchspace-board-${Date.now()}.png`;
        link.href = uri;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    },
    undo: () => handleUndo(),
    redo: () => handleRedo()
  }));

  const pushHistory = (newShapes) => {
    const trimmed = historyRef.current.slice(0, historyIndexRef.current + 1);
    trimmed.push(newShapes);
    historyRef.current = trimmed;
    historyIndexRef.current = trimmed.length - 1;
  };

  const handleUndo = () => {
    if (historyIndexRef.current > 0) {
      historyIndexRef.current -= 1;
      const prev = historyRef.current[historyIndexRef.current];
      setShapes(prev);
      if (socket) socket.emit('undo', { boardId, shapes: prev });
      if (onDraw) onDraw(prev);
    }
  };

  const handleRedo = () => {
    if (historyIndexRef.current < historyRef.current.length - 1) {
      historyIndexRef.current += 1;
      const next = historyRef.current[historyIndexRef.current];
      setShapes(next);
      if (socket) socket.emit('redo', { boardId, shapes: next });
      if (onDraw) onDraw(next);
    }
  };

  // Socket Listeners
  useEffect(() => {
    if (!socket) return;

    const onShapeAdd = (data) => setShapes(prev => [...prev, data.shape]);
    const onShapeRemove = (data) => setShapes(prev => prev.filter(s => s.id !== data.shapeId));
    const onShapeUpdate = (data) => setShapes(prev => prev.map(s => s.id === data.shape.id ? { ...s, ...data.shape } : s));
    const onUndoRedo = (data) => {
      setShapes(data.shapes);
      historyRef.current = [data.shapes]; // Sync history loosely
      historyIndexRef.current = 0;
    };
    const onClear = () => {
      setShapes([]);
      historyRef.current = [[]];
      historyIndexRef.current = 0;
    };

    socket.on('shape-add', onShapeAdd);
    socket.on('shape-remove', onShapeRemove);
    socket.on('shape-update', onShapeUpdate);
    socket.on('undo', onUndoRedo);
    socket.on('redo', onUndoRedo);
    socket.on('clear', onClear);

    return () => {
      socket.off('shape-add', onShapeAdd);
      socket.off('shape-remove', onShapeRemove);
      socket.off('shape-update', onShapeUpdate);
      socket.off('undo', onUndoRedo);
      socket.off('redo', onUndoRedo);
      socket.off('clear', onClear);
    };
  }, [socket]);
  
  // Connect transformer when selection changes
  useEffect(() => {
    if (tool === 'select' && selectedId && transformerRef.current) {
      const node = stageRef.current.findOne(`#${selectedId}`);
      if (node) {
        transformerRef.current.nodes([node]);
        transformerRef.current.getLayer().batchDraw();
      }
    } else if (transformerRef.current) {
      transformerRef.current.nodes([]);
    }
  }, [selectedId, tool, shapes]);

  // Handle stage clicks (deselect)
  const handleStageClick = (e) => {
    if (e.target === e.target.getStage()) {
      setSelectedId(null);
    }
  };

  // Shape clicks (select mode or eraser mode)
  const handleShapeClick = (e, shape) => {
    if (tool === 'select') {
      setSelectedId(shape.id);
    } else if (tool === 'eraser') {
      removeShape(shape.id);
    }
  };

  const removeShape = (shapeId) => {
    const updated = shapes.filter(s => s.id !== shapeId);
    setShapes(updated);
    pushHistory(updated);
    if (socket) socket.emit('shape-remove', { boardId, shapeId });
    if (onDraw) onDraw(updated);
  };

  const getPointerPos = () => {
    const stage = stageRef.current;
    if (!stage) return { x: 0, y: 0 };
    return stage.getPointerPosition();
  };

  const handleMouseDown = (e) => {
    if (tool === 'select') return;
    
    // Eraser hit-test on mouse down
    if (tool === 'eraser') {
      const pos = getPointerPos();
      const shapeNode = stageRef.current.getIntersection(pos);
      if (shapeNode && shapeNode.id()) {
         removeShape(shapeNode.id());
      }
      isDrawing.current = true; // allow drag-erasing
      return;
    }

    isDrawing.current = true;
    const pos = getPointerPos();
    startPos.current = pos;
    setSelectedId(null); // deselect when starting a new shape

    setLiveShape({
      type: tool === 'pencil' ? 'line' : tool,
      id: 'live',
      points: tool === 'pencil' || tool === 'line' ? [pos.x, pos.y] : undefined,
      x: tool !== 'pencil' && tool !== 'line' ? pos.x : undefined,
      y: tool !== 'pencil' && tool !== 'line' ? pos.y : undefined,
      width: 0,
      height: 0,
      radius: 0,
      color,
      brushSize: Number(brushSize)
    });
  };

  const handleMouseMove = (e) => {
    if (!isDrawing.current) return;
    const pos = getPointerPos();

    if (tool === 'eraser') {
      const shapeNode = stageRef.current.getIntersection(pos);
      if (shapeNode && shapeNode.id() && shapeNode.id() !== 'live') {
         removeShape(shapeNode.id());
      }
      return;
    }

    if (!liveShape) return;

    if (tool === 'pencil') {
      setLiveShape(prev => ({
        ...prev,
        points: prev.points.concat([pos.x, pos.y])
      }));
    } else if (tool === 'line') {
      setLiveShape(prev => ({
        ...prev,
        points: [startPos.current.x, startPos.current.y, pos.x, pos.y]
      }));
    } else if (tool === 'rectangle') {
      setLiveShape(prev => ({
        ...prev,
        x: Math.min(startPos.current.x, pos.x),
        y: Math.min(startPos.current.y, pos.y),
        width: Math.abs(pos.x - startPos.current.x),
        height: Math.abs(pos.y - startPos.current.y)
      }));
    } else if (tool === 'circle') {
      const radius = Math.sqrt(
        Math.pow(pos.x - startPos.current.x, 2) + Math.pow(pos.y - startPos.current.y, 2)
      );
      setLiveShape(prev => ({
        ...prev,
        x: startPos.current.x,
        y: startPos.current.y,
        radius
      }));
    }
  };

  const handleMouseUp = () => {
    if (!isDrawing.current) return;
    isDrawing.current = false;

    if (tool === 'eraser') return;
    if (!liveShape) return;

    // finalize shape
    const finalShape = { ...liveShape, id: crypto.randomUUID() };
    
    // Don't add tiny accidental clicks unless it's a pencil dot
    if (tool !== 'pencil' && finalShape.width === 0 && finalShape.height === 0 && finalShape.radius === 0 && (!finalShape.points || finalShape.points.length <= 2)) {
      setLiveShape(null);
      return;
    }

    const updated = [...shapes, finalShape];
    setShapes(updated);
    pushHistory(updated);
    setLiveShape(null);

    if (socket) socket.emit('shape-add', { boardId, shape: finalShape });
    if (onDraw) onDraw(updated);
  };

  const handleTransformEnd = (e, shapeId) => {
    const node = e.target;
    const updated = shapes.map(s => {
      if (s.id === shapeId) {
        return {
          ...s,
          x: node.x(),
          y: node.y(),
          scaleX: node.scaleX(),
          scaleY: node.scaleY(),
          rotation: node.rotation()
        };
      }
      return s;
    });
    setShapes(updated);
    pushHistory(updated);
    
    const shape = updated.find(s => s.id === shapeId);
    if (socket) socket.emit('shape-update', { boardId, shape });
    if (onDraw) onDraw(updated);
  };

  // Dynamic eraser cursor scaling
  const eraserSize = Math.max(8, Number(brushSize) * 2);
  const eraserRadius = eraserSize / 2;
  const eraserCursor = `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="${eraserSize}" height="${eraserSize}" viewBox="0 0 ${eraserSize} ${eraserSize}"><circle cx="${eraserSize/2}" cy="${eraserSize/2}" r="${eraserRadius}" fill="white" stroke="black" stroke-width="1.5"/></svg>') ${eraserSize/2} ${eraserSize/2}, auto`;

  let cursor = 'crosshair';
  if (tool === 'select') cursor = 'default';
  if (tool === 'eraser') cursor = eraserCursor;

  // Ensure canvas fits screen but doesn't resize infinitely
  const [stageSize, setStageSize] = useState({ width: window.innerWidth, height: window.innerHeight });
  useEffect(() => {
    const handleResize = () => setStageSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Render a shape object
  const renderShape = (shape) => {
    const commonProps = {
      id: shape.id,
      key: shape.id,
      draggable: tool === 'select',
      onClick: (e) => handleShapeClick(e, shape),
      onTap: (e) => handleShapeClick(e, shape),
      onDragEnd: (e) => handleTransformEnd(e, shape.id),
      onTransformEnd: (e) => handleTransformEnd(e, shape.id),
      x: shape.x || 0,
      y: shape.y || 0,
      scaleX: shape.scaleX || 1,
      scaleY: shape.scaleY || 1,
      rotation: shape.rotation || 0,
    };

    switch (shape.type) {
      case 'line':
        return <Line {...commonProps} points={shape.points} stroke={shape.color} strokeWidth={shape.brushSize} tension={0.5} lineCap="round" lineJoin="round" />;
      case 'rectangle':
      case 'rect':
        return <Rect {...commonProps} width={shape.width} height={shape.height} stroke={shape.color} strokeWidth={shape.brushSize} />;
      case 'circle':
        return <Circle {...commonProps} radius={shape.radius} stroke={shape.color} strokeWidth={shape.brushSize} />;
      case 'image':
        return <URLImage {...commonProps} src={shape.src} width={shape.width} height={shape.height} />;
      case 'ai-rect':
        return (
          <React.Fragment key={shape.id}>
            <Rect {...commonProps} width={shape.width} height={shape.height} fill={shape.fillColor} stroke={shape.color} strokeWidth={2} />
            {shape.label && (
               <Text x={shape.x} y={shape.y} width={shape.width} height={shape.height} text={shape.label} fill={shape.color} fontSize={13} fontFamily="Inter" fontStyle="bold" align="center" verticalAlign="middle" listening={false} />
            )}
          </React.Fragment>
        );
      case 'ai-arrow':
        return <Arrow {...commonProps} points={shape.points} stroke={shape.color} fill={shape.color} strokeWidth={1.5} pointerLength={10} pointerWidth={10} />;
      case 'ai-label':
        return <Text {...commonProps} text={shape.text} fill={shape.color} fontSize={shape.fontSize || 14} fontFamily="Inter" fontStyle="bold" align="center" verticalAlign="middle" offsetX={shape.width/2} offsetY={shape.height/2} />;
      default:
        return null;
    }
  };

  return (
    <div className="absolute top-0 left-0 w-full h-full bg-white bg-dotted-pattern bg-dotted-size overflow-hidden">
      <Stage
        width={stageSize.width}
        height={stageSize.height}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onClick={handleStageClick}
        onTap={handleStageClick}
        style={{ cursor }}
        ref={stageRef}
      >
        <Layer>
          {shapes.map(renderShape)}
          {liveShape && renderShape(liveShape)}
          {tool === 'select' && (
            <Transformer 
              ref={transformerRef}
              boundBoxFunc={(oldBox, newBox) => newBox}
            />
          )}
        </Layer>
      </Stage>
    </div>
  );
});

export default Whiteboard;