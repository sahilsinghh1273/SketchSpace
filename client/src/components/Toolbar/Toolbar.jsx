import React from 'react';

const Toolbar = ({ setColor, setBrushSize, setTool, activeTool, onClear, onAiClick, onUndo, onRedo, onAddImage, onDownload }) => {
  const tools = ['select', 'pencil', 'line', 'rectangle', 'circle', 'eraser'];

  const handleAddImageClick = () => {
    const url = prompt("Enter image URL to add to canvas:");
    if (url && url.trim() !== "" && onAddImage) {
      onAddImage(url.trim());
    }
  };

  return (
    <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-50 p-2 flex items-center gap-2 bg-white/80 backdrop-blur-md rounded-xl border border-gray-200 shadow-lg">
      
      {/* Tool Selection */}
      <div className="flex items-center gap-1 p-1 bg-gray-100 rounded-lg">
        {tools.map(tool => (
          <button 
            key={tool}
            className={`w-10 h-10 rounded-md flex justify-center items-center text-xl transition-colors
                        ${activeTool === tool ? 'bg-accent text-white' : 'text-gray-600 hover:bg-gray-200'}`}
            onClick={() => setTool(tool)}
            title={tool.charAt(0).toUpperCase() + tool.slice(1)}
          >
            {tool.charAt(0).toUpperCase()}
          </button>
        ))}
      </div>

      {/* Divider */}
      <div className="w-px h-8 bg-gray-300"></div>

      {/* Color and Brush Size */}
      <div className="flex items-center gap-3 p-1">
        <div className="flex items-center gap-2">
          <label htmlFor="color" className="text-sm text-gray-600 font-medium">Color</label>
          <input 
            type="color" 
            id="color"
            className="w-8 h-8 bg-transparent border-none cursor-pointer"
            defaultValue="#000000"
            onChange={(e) => setColor(e.target.value)} 
          />
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="brushSize" className="text-sm text-gray-600 font-medium">Size</label>
          <input 
            type="range" 
            id="brushSize" 
            min="1" 
            max="100" 
            defaultValue="5"
            className="w-24"
            onChange={(e) => setBrushSize(e.target.value)} 
          />
        </div>
      </div>
      
      {/* Divider */}
      <div className="w-px h-8 bg-gray-300"></div>

      {/* Actions */}
      <div className="flex items-center gap-2 p-1">
        <button 
          onClick={onUndo}
          title="Undo (Ctrl+Z)"
          className="w-10 h-10 rounded-md flex justify-center items-center text-xl text-gray-600 hover:bg-gray-200 hover:text-black transition-colors"
        >
          ↩
        </button>
        <button 
          onClick={onRedo}
          title="Redo (Ctrl+Y)"
          className="w-10 h-10 rounded-md flex justify-center items-center text-xl text-gray-600 hover:bg-gray-200 hover:text-black transition-colors"
        >
          ↪
        </button>

        {/* Divider */}
        <div className="w-px h-8 bg-gray-300 mx-1"></div>

        <button 
          onClick={onClear}
          className="px-3 h-10 rounded-md flex justify-center items-center text-gray-600 font-medium hover:bg-gray-200 hover:text-black transition-colors"
        >
          Clear
        </button>

        <button
          onClick={handleAddImageClick}
          title="Add Image from URL"
          className="px-3 h-10 rounded-md flex justify-center items-center text-gray-600 font-medium hover:bg-gray-200 hover:text-black transition-colors gap-2"
        >
          🖼️ Image
        </button>

        {/* Divider */}
        <div className="w-px h-8 bg-gray-300"></div>

        <button
          onClick={onDownload}
          title="Download Board as PNG"
          className="px-3 h-10 rounded-md flex justify-center items-center text-gray-600 font-medium hover:bg-gray-200 hover:text-black transition-colors"
        >
          ⬇️ Save
        </button>

        {/* Divider */}
        <div className="w-px h-8 bg-gray-300"></div>

        {/* AI Generate Button */}
        <button
          onClick={onAiClick}
          title="Generate diagram with AI"
          className="px-3 h-10 rounded-md flex items-center gap-1.5 text-sm font-semibold text-white bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 transition-all shadow-md shadow-purple-400/30"
        >
          ✨ AI
        </button>
      </div>

    </div>
  );
};

export default Toolbar;