import React, { useState } from 'react';
import { FaGripVertical, FaArrowUp, FaArrowDown, FaEllipsisV } from 'react-icons/fa';

const ItemReorderWrapper = ({ children, index, total, onMove }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragStart = (e) => {
    e.dataTransfer.setData('text/plain', index.toString());
    e.dataTransfer.effectAllowed = 'move';
    setTimeout(() => setIsDragging(true), 0);
  };

  const handleDragEnd = () => {
    setIsDragging(false);
    setIsDragOver(false);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (!isDragOver) setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const sourceIndexStr = e.dataTransfer.getData('text/plain');
    if (!sourceIndexStr) return;
    const sourceIndex = parseInt(sourceIndexStr, 10);
    if (!isNaN(sourceIndex) && sourceIndex !== index) {
      onMove(sourceIndex, index);
    }
  };

  return (
    <div
      className={`relative flex items-start bg-gray-50 rounded-lg p-2 mb-4 border transition-all ${
        isDragging ? 'opacity-50 border-primary-300' : 
        isDragOver ? 'border-primary-500 bg-primary-50 shadow-md' : 'border-gray-200'
      }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div
        className="flex flex-col items-center justify-center p-2 pt-4 cursor-grab text-gray-400 hover:text-gray-600 active:cursor-grabbing mr-2"
        draggable
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        title="Drag to reorder"
      >
        <FaGripVertical />
      </div>

      <div className="flex-1 min-w-0 pr-2 pb-2">
        {children}
      </div>

      <div className="flex flex-col items-center justify-start p-1 gap-1 border-l border-gray-200 pl-2">
        <button
          onClick={() => onMove(index, index - 1)}
          disabled={index === 0}
          className={`p-1.5 rounded ${index === 0 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-500 hover:bg-gray-200 hover:text-gray-800'}`}
          title="Move Up"
          type="button"
        >
          <FaArrowUp size={12} />
        </button>
        <button
          onClick={() => onMove(index, index + 1)}
          disabled={index === total - 1}
          className={`p-1.5 rounded ${index === total - 1 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-500 hover:bg-gray-200 hover:text-gray-800'}`}
          title="Move Down"
          type="button"
        >
          <FaArrowDown size={12} />
        </button>
        <div className="relative">
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            onBlur={() => setTimeout(() => setIsMenuOpen(false), 200)}
            className="p-1.5 rounded text-gray-500 hover:bg-gray-200 mt-1"
            type="button"
          >
            <FaEllipsisV size={12} />
          </button>
          {isMenuOpen && (
            <div className="absolute right-0 top-full mt-1 w-32 bg-white border border-gray-200 rounded shadow-lg z-10 text-sm overflow-hidden">
              <button
                onClick={() => { setIsMenuOpen(false); onMove(index, 0); }}
                disabled={index === 0}
                className={`w-full text-left px-3 py-2 hover:bg-gray-100 ${index === 0 ? 'text-gray-400' : 'text-gray-700'}`}
                type="button"
                onMouseDown={(e) => e.preventDefault()} // prevent onBlur from firing before click
              >
                Move to Top
              </button>
              <button
                onClick={() => { setIsMenuOpen(false); onMove(index, total - 1); }}
                disabled={index === total - 1}
                className={`w-full text-left px-3 py-2 hover:bg-gray-100 ${index === total - 1 ? 'text-gray-400' : 'text-gray-700'}`}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
              >
                Move to Bottom
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ItemReorderWrapper;
